# Fade2stage

Fade2stage is a prototype of production spend cards that track state film incentives (Nevada first) as money is spent. It uses a sample film, *Desert Bloom*, shooting in Las Vegas.

The prototype covers card purchases only. Payroll and labor are not included yet.

It is built with **Next.js** (React and TypeScript), styled with **Tailwind CSS**, **Shadcn UI** pieces (`src/components/shadcn/`) and **Lucide** icons. The website and the app share one look, Warm Studio Editorial: its colors and shared styles are in `src/app/globals.css`, and the website's own layout is in `src/app/(site)/site.css`. The original one-file version is kept in `prototype/index.html`.

## Run it

You need [Node.js](https://nodejs.org) version 22.13 or newer.

```bash
npm install      # first time only
npm run dev      # then open http://localhost:3000 and create an account
```

Other commands:

| Command | What it does |
|---|---|
| `npm test` | Runs the rules and accounts tests |
| `npm run build` | Makes a production build and checks the TypeScript |
| `npm start` | Runs the production build |

## What it does

- **Accounts:** sign up, log in, log out and reset a forgotten password. Every page of the app needs a login or the demo.
- **Website:** the public pages (home, how it works, incentives, referrals, blog, about) live in `src/app/(site)/`; the menu is in `src/lib/site.ts` and blog posts are in `src/lib/posts.ts`.
- **Start here:** a five-step guide through the main job, for people new to production. Words with a dotted underline explain themselves when tapped (`src/lib/glossary.ts`). The demo and new accounts open here.
- **Incentives map:** which states have a program is listed in `src/lib/incentives.ts`; check it about twice a year. The waitlist needs `supabase/state_waitlist.sql` run once in Supabase.
- **Blog pictures:** drawn in `src/components/PostCover.tsx`. To use a real photo, save it as `public/site/blog/<post address>.jpg` and rebuild.
- **Hero photo:** the desert set is drawn in `src/components/HeroScene.tsx`. To use a real photo, save it as `public/site/hero.jpg` and rebuild.
- **Demo:** `/demo`, or "View the demo" on the log in page, opens the sample production without an account or a database.
- **Overview:** a one-line summary, four key numbers, the featured card (freeze or issue a card), a live **Needs you** list and the purchase list with a status for each.
- **Team:** everyone with a production card, their department, card and spending.
- **Crew hiring (preview):** online start packets for new hires. The steps live in `src/lib/hiring.ts`; sensitive forms (W-4, I-9, direct deposit, W-9) go to a payroll partner through the `PayrollPartner` interface there. When a partner is chosen, implement that interface with their API and swap it in for `DEMO_PARTNER`.
- **Department buckets and cards:** create budget buckets, issue cards with limits, freeze cards and add funds.
- **Transactions:** every card purchase is tagged as one of three results:
  - **QE 15%:** a Nevada qualified expense.
  - **NQ 0%:** not qualified.
  - **Needs review:** a reviewer has to decide.
- **Receipts and review:** upload a receipt and send an unclear purchase for review.
- **Tax compliance:**
  - the full Nevada Schedule of Qualified Expenditures, searchable;
  - **Test a purchase**, which checks any purchase against the rules;
  - **Paste a Stripe purchase**, which reads a Stripe Issuing test purchase and tags it.

Accounts are saved in Supabase. The production data (budgets, cards, purchases) is still the same sample for everyone; it lives in the browser and resets on reload or log out.

## Accounts

Accounts use **Supabase Auth**: Supabase stores the accounts and passwords and sends the emails. Fade2stage keeps only the login cookies.

- **Ways to sign in:** email and password, and **Continue with Google** once Google is turned on in Supabase. Phone numbers can be added the same way later (Supabase → Authentication → Sign In / Providers → Phone, with a texting service such as Twilio).
- **Email confirmation and password reset** emails come from Supabase. Their links open `/auth/callback`, which logs the person in. A reset link leads to `/reset-password`; saving a new password logs out every device.
- **Errors** are shown in plain words (`authMessage` in `src/lib/server/accounts.ts`); Supabase's raw messages go to the server log only.
- **Without Supabase settings** (for example `npm run dev` with no `.env.local`), log in and sign up say accounts aren't connected, and "View the demo" still works.
- `src/proxy.ts` guards the pages and keeps the login cookies fresh. It does not guard `/api` routes: a new route that handles private data must check the login itself, with `requireUser()`.
- Use only Supabase's **publishable (anon) key** in this app. Never put the **service_role / secret** key in the code or in a `NEXT_PUBLIC_` setting.

### Set up Supabase Auth

1. In Supabase, open **Project Settings → API Keys** (or the **Connect** button) and copy the **Project URL** and the **publishable** key (older projects call it the **anon** key).
2. In Vercel → the project → **Settings → Environment Variables**, add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` for Production and Preview. For local use, put the same two lines in `.env.local`.
3. In Supabase → **Authentication → URL Configuration**, set **Site URL** to the site's address (for example https://fade2stage-seven.vercel.app) and add these **Redirect URLs**: `https://fade2stage-seven.vercel.app/auth/callback` and `http://localhost:3000/auth/callback`.
4. **Google:** in Google Cloud Console, create an OAuth client (type: Web application) with the redirect URL Supabase shows under **Authentication → Sign In / Providers → Google**. Paste its client ID and secret into that Supabase page and turn Google on.
5. Redeploy in Vercel.

**Before real users:** Supabase's built-in email sender only allows a few emails an hour. Connect your own email service in Supabase → **Authentication → Emails → SMTP Settings**. Teams with roles are still to come.

## Versions and releases

Fade2stage uses [Semantic Versioning](https://semver.org): versions look like **MAJOR.MINOR.PATCH**, for example 0.5.0. The current version is in `package.json` and shows at the bottom of the sidebar. [CHANGELOG.md](CHANGELOG.md) lists what changed in each version.

| Change | Bump | Example |
|---|---|---|
| A bug fix only | PATCH | 0.5.0 → 0.5.1 |
| A new feature, nothing breaks | MINOR | 0.5.0 → 0.6.0 |
| Something people rely on breaks | MAJOR | 0.5.0 → 1.0.0 |

While the app is a prototype it stays below 1.0.0, and a version 0.x may change in any way. Make 1.0.0 the first release real productions rely on.

To release a version:

1. Under **Unreleased** in `CHANGELOG.md`, list what changed, then rename that heading to the new version and date and add a new empty **Unreleased** above it. Update the links at the bottom.
2. Commit the changelog.
3. Bump the version. This updates `package.json`, makes a commit and tags it, for example `v0.6.0`:
   ```bash
   npm version minor   # or: npm version patch, npm version major
   ```
4. Push the commit and its tag. Vercel deploys it as usual.
   ```bash
   git push --follow-tags
   ```

## Put it online with Vercel

1. In Vercel, choose **New Project**, pick this repository and click **Deploy**. Vercel recognizes Next.js by itself.
2. Set up Supabase Auth as described under **Accounts** above, then redeploy.

After that, every push to `main` updates the site. Until Supabase is set up, visitors can view the demo but not log in.

## The rules

- **Purchase tags:** taken from the Nevada *Schedule of Qualified Expenditures* (Rev. 2021).
- **The Nevada business test:** follows NRS 360.7583. A vendor needs all three:
  - a physical location in Nevada;
  - at least one full-time equivalent employee in Nevada;
  - registration to do business in Nevada.

The screens, the API and the Stripe webhook all use the same rules code.

## Where things are

| Path | What it holds |
|---|---|
| `src/lib/schedule.ts` | The 426 accounts from the Nevada schedule |
| `src/lib/rules.ts` | The rules engine: tags a purchase as QE, NQ or Needs review |
| `src/lib/stripe.ts` | Reads Stripe Issuing authorizations, transactions and webhook events |
| `src/lib/stripe-signature.ts` | Checks that a webhook really came from Stripe |
| `src/lib/server/` | Accounts, passwords, sessions and the accounts database |
| `src/proxy.ts` | Sends visitors who aren't logged in to the login page |
| `src/app/(app)/` | The pages that need a login; each folder is a route |
| `src/app/(auth)/` | The sign up, log in and password reset pages |
| `src/app/api/check` | `POST` a purchase and get its tag back |
| `src/app/api/stripe/webhook` | Receives Stripe Issuing events and tags them |
| `src/components/` | The page frame, shared state, purchase tester and receipt upload |
| `tests/` | Tests for the 12 tester scenarios, the sample purchases, Stripe reading, webhook signatures and accounts |

## Stripe

The webhook is at `/api/stripe/webhook`. To test it locally with the Stripe CLI:

1. Run `stripe listen --forward-to localhost:3000/api/stripe/webhook`. The CLI prints a signing secret that starts with `whsec_`.
2. Copy `.env.example` to `.env.local`.
3. Put that secret in `.env.local`.
4. Restart `npm run dev`.

Never commit real keys; `.env.local` is ignored by git.

**On cards:** add a `budget_line` metadata field with a schedule account, for example `2800-18`. That is how a purchase gets its budget line, because Stripe doesn't send one.

**Not built yet:**
- saving purchases to a database;
- approving or declining cards in real time.

This is a prototype with sample data. It is not legal or tax advice, and Film Nevada's decision is final.
