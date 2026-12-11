# Fade2stage

Fade2stage is a prototype of production spend cards that track the Nevada film tax credit as money is spent. It uses a sample film, *Desert Bloom*, shooting in Las Vegas.

The prototype covers card purchases only. Payroll and labor are not included yet.

It is built with **Next.js** (React and TypeScript). The original one-file version is kept in `prototype/index.html`.

## Run it

You need [Node.js](https://nodejs.org) (the LTS version).

```bash
npm install      # first time only
npm run dev      # then open http://localhost:3000
```

Other commands:

| Command | What it does |
|---|---|
| `npm test` | Runs the rules tests |
| `npm run build` | Makes a production build and checks the TypeScript |
| `npm start` | Runs the production build |

## What it does

- **Overview:** shows the budget, spend so far and the estimated Nevada tax credit.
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
- **Vendors:** a preview of vendor verification, planned for a later version.

The demo data lives in the browser and resets when the page reloads. There is no database yet.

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
| `src/app/` | The pages; each folder is a route |
| `src/app/api/check` | `POST` a purchase and get its tag back |
| `src/app/api/stripe/webhook` | Receives Stripe Issuing events and tags them |
| `src/components/` | The page frame, shared state, purchase tester and receipt upload |
| `tests/` | Tests for the 12 tester scenarios, the sample purchases, Stripe reading and webhook signatures |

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
