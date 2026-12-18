# Fade2stage

Fade2stage is a prototype of production spend cards that track state film incentives (Nevada first) as money is spent. It uses a sample film, *Desert Bloom*, shooting in Las Vegas.

The prototype covers card purchases only. Payroll and labor are not included yet.

It is built with **Next.js** (React and TypeScript), styled with **Tailwind CSS**, **Shadcn UI** pieces (`src/components/shadcn/`) and **Lucide** icons, in a dark theme. Older screens still use the app's own styles in `src/app/globals.css` (the `legacy` layer), recolored to match. The original one-file version is kept in `prototype/index.html`.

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

- **Accounts:** sign up, log in, log out and reset a forgotten password. Every page needs a login or the demo.
- **Start here:** a five-step guide through the main job, for people new to production. Words with a dotted underline explain themselves when tapped (`src/lib/glossary.ts`). The demo and new accounts open here.
- **Demo:** "View the demo" on the log in page opens the sample production without an account or a database.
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

Accounts are saved. The production data (budgets, cards, purchases) is still the same sample for everyone; it lives in the browser and resets on reload or log out.

## Accounts

- Accounts are kept in Postgres. With `DATABASE_URL` or `POSTGRES_URL` set, the app uses that hosted database (Supabase). Without them, the app runs its own small Postgres (PGlite) and saves to `data/pg`, which git ignores, so each computer has its own accounts. The tables are created automatically.
- Supabase can open tables to the web through its Data API. The app turns on row level security for every table, with no policies, so only the app can read them. Do the same for any new table.
- Passwords are stored only as salted scrypt hashes.
- A login lasts 7 days. Logging out ends it on the server too.
- After 10 wrong passwords in 15 minutes, that email has to wait.
- Password reset links work once, for 1 hour. Using one logs the person out everywhere. An account can have 3 unused links at a time.
- **No email service is connected yet.** With `npm run dev`, the reset email is shown on the page as a test. In a production build it is never shown, and the page says reset emails aren't set up. To connect a service, change `src/lib/server/email.ts`, send the email from `forgotAction` in `src/app/(auth)/reset-actions.ts`, and set `APP_URL` to the site's address.
- `src/proxy.ts` guards the pages. It does not guard `/api` routes: a new route that handles private data must check the login itself.

**Before real users:** connect an email service, and add email confirmation and teams with roles.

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
2. In the project, open **Storage**, add a **Supabase** database and connect it to the project. This sets `POSTGRES_URL`. Don't use a custom prefix, because that changes the name.
3. Open **Deployments** and redeploy, so the site picks up the database.

After that, every push to `main` updates the site. Until step 3 is done, visitors can view the demo but not log in.

By default, preview sites for other branches use the same database as the real site.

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
