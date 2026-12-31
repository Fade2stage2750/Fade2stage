# Changelog

All notable changes to Fade2stage are listed here, newest first.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html):

- **MAJOR** (1.0.0 → 2.0.0): a change that breaks something people rely on.
- **MINOR** (0.4.0 → 0.5.0): a new feature that keeps working the old way.
- **PATCH** (0.5.0 → 0.5.1): a bug fix only.

Fade2stage is a prototype, so it stays below 1.0.0 for now. Under Semantic Versioning, 0.x versions may still change in any way. Version 1.0.0 should mark the first release real productions rely on.

## [Unreleased]

### Changed
- New landing page: “Test a Set Swipe” with a live audit-ready spend meter, department cards with adjustable caps, a freeze switch and a receipt preview, an illustrated three-step workflow, a comparison of old cards and Fade2stage, and new questions. The website menu is now Features, How It Works, Incentives and FAQ, with Learn more and Get Started. The blog and demo stay at their addresses but are no longer in the menu or footer, and Log in moved to the footer.
- One new look for the website and the app, “Warm Studio Editorial”: warm paper background, white cards with thin borders, marigold buttons, teal for what qualifies, and new fonts (Plus Jakarta Sans, DM Sans, JetBrains Mono). It replaces the dark theme.
- Accounts now use Supabase Auth. Sign up, log in, log out and password reset work through Supabase, which sends the confirmation and reset emails.
- Start here is now “Welcome to Fade2stage”: six steps across the production lifecycle in three phases (Prep, Production, Wrap), each with a link to where it happens. The hands-on sample tour and the word list are still there, below the phases. Step 5 explains the colors: green qualifies, yellow needs review, red does not qualify.
- Purchases that don’t qualify, and rules that never qualify, now show in red everywhere (the Purchases list and the rulebook used grey).

### Added
- A public website: home page, How it works, Incentives, About and a blog with three illustrated posts, with a shared menu and footer. The home page opens with a split screen: the pitch on the left, and on the right a drawn desert film set with a debit card and three sample purchases to try. The main address always opens the home page; the app’s dashboard is at /overview. Also adds a tab icon, a sitemap and a robots file.
- Incentives map at /incentives: click any state. Nevada opens the sign-up page with Nevada already chosen, states with an incentive have a waitlist, and grey states have no program open. Waitlist emails are saved to a Supabase table that the website can add to but not read (supabase/state_waitlist.sql).
- /demo: a link that opens the sample film.
- Referral page at /referrals for line producers and UPMs: payout tiers, a budget slider, a partner application form and questions. Applications are saved to a Supabase table that the website can add to but not read (supabase/referral_applications.sql).
- Continue with Google on the log in and sign up pages (turned on in Supabase).
- “Where are you filming?”: after logging in or opening the demo, people pick their state (Nevada or Texas) before the app opens. The sidebar shows the state and links back to the picker to change it. Logged-in users keep their choice on their account. Texas is an option only: its rules aren’t added yet, so a banner explains that the sample still uses Nevada’s rules.

### Fixed
- People who opened the demo were asked where they are filming twice, because their first answer was not saved.

### Removed
- Fade2stage’s own password storage and its built-in local database (PGlite). The `DATABASE_URL` / `POSTGRES_URL` settings are no longer used.

## [0.7.0] - 2026-12-17

### Added
- Crew hiring (preview): send new hires an online start packet instead of paperwork. Fade2stage picks the forms (W-4, I-9 and direct deposit for employees, a W-9 for contractors, residency proof, union details), shows what each person still owes with a Remind button, and counts local crew with proof for the tax credit. Forms with private details are left to a payroll partner, which isn’t connected yet; nothing is emailed.

## [0.6.0] - 2026-12-17

### Added
- Upload your budget: on Department budgets, upload a production budget, for example a Movie Magic Budgeting export (.csv, .xlsx or .xml), and see every line grouped into department buckets with totals. The file is read in the browser and not uploaded.
- A sample Movie Magic budget to test with, at /samples/movie-magic-sample-budget.csv.

### Removed
- The Vendors page (a preview of vendor checks that wasn’t built yet).

## [0.5.0] - 2026-12-16

### Added
- Dark fintech design across every screen: Tailwind CSS, Shadcn UI pieces and Lucide icons, with emerald for spending that counts.
- Overview: a featured virtual card with Freeze and Issue card buttons, and a purchase list with cardholders, department badges and a status for each purchase.
- Team page listing everyone with a production card.
- Overview boxes for the production budget, the approved tax credit amount (with how much is on track to come back) and receipts collected.
- The version number in the sidebar.

### Changed
- New sidebar with a production switcher and a separate "Tax credit" group.
- Numbers use fixed-width figures so amounts line up.

### Removed
- The "May come back" box, which repeated the approved tax credit box.

## [0.4.0] - 2026-12-14

### Added
- A live "Needs you" list on the overview that updates as purchases are checked, receipts are added and cards are issued.

### Changed
- The overview leads with one plain sentence and the key numbers; the credit calculation moved into "How is it worked out?".

## [0.3.0] - 2026-12-12

### Added
- Start here page with a five-step guide, a guide bar and tap-to-explain words.

### Changed
- Everyday words on every screen (department budgets, purchases, "Counts / Doesn't count"), with expert terms in small text.
- Wording works for any state with film incentives; Nevada is the first state.

### Removed
- The intro boxes from Start here.

## [0.2.0] - 2026-12-12

### Added
- Accounts: sign up, log in, log out and password reset.
- Hosted Postgres support for Vercel, with Supabase as the planned database.
- A demo that needs no account.

## [0.1.0] - 2026-12-11

### Added
- The Fade2stage prototype, converted from one HTML file to Next.js: overview, department budgets, cards, purchases, vendors and the Nevada tax credit rules.

[Unreleased]: https://github.com/Fade2stage2750/Fade2stage/compare/v0.7.0...HEAD
[0.7.0]: https://github.com/Fade2stage2750/Fade2stage/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/Fade2stage2750/Fade2stage/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/Fade2stage2750/Fade2stage/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/Fade2stage2750/Fade2stage/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/Fade2stage2750/Fade2stage/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/Fade2stage2750/Fade2stage/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/Fade2stage2750/Fade2stage/releases/tag/v0.1.0
