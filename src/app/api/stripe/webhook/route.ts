// Stripe Issuing webhook: Stripe sends every card authorization and transaction here.
// Set STRIPE_WEBHOOK_SECRET (the whsec_... value from the Stripe Dashboard or `stripe listen`) to turn it on.
//
// What it does now: checks the signature, reads the purchase and tags it with the Nevada rules.
// Not built yet: saving the tagged purchase to a database, and approving or declining cards in real time
// (Stripe's issuing_authorization.request event; see Stripe's Issuing docs on real-time authorizations).
// The tax tag never declines a purchase: NQ purchases still go through, they just earn no credit.
import { NextResponse } from 'next/server';
import { readStripe } from '@/lib/stripe';
import { verifyStripeSignature } from '@/lib/stripe-signature';
import { check } from '@/lib/rules';
import { ttX } from '@/lib/tester';

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: 'Webhook not configured: set STRIPE_WEBHOOK_SECRET.' }, { status: 501 });

  const raw = await req.text();
  if (!verifyStripeSignature(raw, req.headers.get('stripe-signature'), secret)) {
    return NextResponse.json({ error: 'Invalid Stripe signature.' }, { status: 400 });
  }

  let event: { type?: string };
  try { event = JSON.parse(raw); } catch { return NextResponse.json({ error: 'Body is not JSON.' }, { status: 400 }); }

  const read = readStripe(event);
  if (read.err !== undefined) return NextResponse.json({ received: true, ignored: event.type || 'unknown event' });

  const result = check(ttX(read.form));
  return NextResponse.json({
    received: true,
    id: read.id,
    merchant: read.form.m,
    budgetLine: read.form.acct || null,
    tag: result.tag,
    estimatedCredit: result.credit,
    checks: result.ch,
  });
}
