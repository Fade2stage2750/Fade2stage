# Fade2stage

Fade2stage is a prototype of production spend cards that track the Nevada film tax credit as money is spent. It uses a sample film, *Desert Bloom*, shooting in Las Vegas.

The prototype covers card purchases only. Payroll and labor are not included yet.

## Open it

The whole prototype is one file. Download `index.html` and double-click it to open it in a browser. It needs no install, server or internet connection.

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

## The rules

- **Purchase tags:** taken from the Nevada *Schedule of Qualified Expenditures* (Rev. 2021).
- **The Nevada business test:** follows NRS 360.7583. A vendor needs all three:
  - a physical location in Nevada;
  - at least one full-time equivalent employee in Nevada;
  - registration to do business in Nevada.

This is a prototype with sample data. It is not legal or tax advice, and Film Nevada's decision is final.
