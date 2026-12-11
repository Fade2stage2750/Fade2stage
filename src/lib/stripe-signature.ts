// Verifies that a webhook really came from Stripe (server only).
// Stripe signs each event: header "Stripe-Signature: t=<timestamp>,v1=<signature>", where the signature is
// HMAC-SHA256 of "<timestamp>.<raw body>" with your endpoint's signing secret (whsec_...).
import { createHmac, timingSafeEqual } from 'node:crypto';

export function verifyStripeSignature(rawBody: string, header: string | null, secret: string, toleranceSec = 300, now = Date.now()): boolean {
  if (!header) return false;
  const parts = header.split(',').map(p => p.split('='));
  const t = parts.find(p => p[0] === 't')?.[1];
  const sigs = parts.filter(p => p[0] === 'v1').map(p => p[1]);
  if (!t || !sigs.length) return false;
  if (Math.abs(now / 1000 - Number(t)) > toleranceSec) return false;
  const expected = Buffer.from(createHmac('sha256', secret).update(`${t}.${rawBody}`).digest('hex'));
  return sigs.some(s => { const b = Buffer.from(s); return b.length === expected.length && timingSafeEqual(b, expected); });
}

/** Builds a valid signature header, for tests and local experiments. */
export function signStripePayload(rawBody: string, secret: string, t = Math.floor(Date.now() / 1000)): string {
  return `t=${t},v1=${createHmac('sha256', secret).update(`${t}.${rawBody}`).digest('hex')}`;
}
