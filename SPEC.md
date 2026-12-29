# Clarity to Freedom: build specification

## How to work from this file

You are building a mobile app for FinSavvy Woman. This file is the source of truth.

1. Read the whole file before writing code.
2. Create a `CLAUDE.md` containing the "Rules that always apply" section, the commands to run and test the app, and a pointer to this file.
3. Work through the phases in order. **Do one phase, then stop.** At the end of each phase:
   - run type checking, linting and tests, and fix any failures
   - list what you built, how I can check it on a phone, and anything you assumed
   - commit with a clear message, and wait for me to say "continue"
4. Before installing a library, check its current official documentation. Do not rely on remembered version numbers or APIs. Use the current stable Expo SDK, and install Expo packages with `npx expo install`.
5. If this file is ambiguous or contradicts itself, ask. Do not guess on anything that affects calculations, security or stored data.
6. Do not add features that are not listed here.

## Product

**Clarity to Freedom** helps professional women see where they stand financially, decide what their money is for, and keep the commitments they make to themselves. It launches in Kenya, in KES.

**Statements do the data entry.** The user adds her M-Pesa and bank statements, the app reads them on her phone and builds her financial picture, and she confirms only what it is unsure about. Typing figures by hand is the fallback, not the main route.

It is not an expense diary. It asks for a small decision each week, never for each purchase to be typed in. It gives planning figures, not financial advice.

**The core loop is the Money Date:**

- **Weekly, about five minutes:** see the month so far, answer whether last week's commitment was kept, choose one for this week.
- **Monthly:** add the latest statements, compare plan with actual, close the month, carry the plan forward.
- **Every 90 days:** update balances, the protection checklist and the freedom number.

**Voice:** warm, plain, never judgmental. A missed commitment gets "What got in the way?", never a broken-streak penalty. No exclamation marks. Say "work-optional age" in explanations and "freedom age" as the label.

## Rules that always apply

1. **Every fact is entered once.** If a statement can supply it, do not ask for it. An asset, debt, goal or income source has one record and one edit screen. Every other place reads it.
2. **All money calculations live in `src/engine`.** It is pure TypeScript with no React, storage, clock or network access. Pass the date in. Screens never calculate.
3. **Money is stored as whole cents** in integers. Use floating point only inside projections, and round once at the end. Rates are stored in basis points (4% = 400).
4. **Show "Not enough information yet" when inputs are missing.** Never show 0 or a low score for something the user has not entered. The engine returns a typed result: either a value, or a list of missing inputs.
5. **No financial data leaves the phone** unless the user exports or shares it. No analytics, no remote logging, no network calls containing user data. Never log amounts, names or labels.
6. **Every projection shows its assumptions** and says "in today's money".
7. **Every assumption is editable** and has one stored value.
8. **Accessibility:** 4.5:1 contrast for text, 44pt touch targets, screen reader labels, support for larger text, and no meaning carried by colour alone.
9. **Show where figures come from.** Anything derived from a statement is marked "From your statements" until she confirms or edits it. A later import never overwrites a confirmed value without asking.
10. **All user-facing text lives in `src/content`**, so the client can review it in one place.

## Technology

| Area | Choice |
|---|---|
| App | Expo, React Native, TypeScript in strict mode |
| Navigation | Expo Router |
| Database | `expo-sqlite` with the `useSQLCipher` config plugin option |
| Migrations and queries | Drizzle ORM. Confirm it works with SQLCipher in Phase 3; if it does not, use typed SQL repositories |
| Database key | `expo-secure-store` |
| PDF text | `expo-pdf-text-extract` is the first candidate: it lists password support using PDFKit on iPhone and PDFBox on Android. Prove it in Phase 2. If it fails, write a small Expo native module over the same two libraries |
| App lock | `expo-local-authentication`, plus a PIN |
| Reminders | `expo-notifications`, local notifications only |
| Forms | React Hook Form with Zod |
| Tests | Jest and React Native Testing Library; Maestro for the main user journeys |

SQLCipher needs a development build, so do not rely on Expo Go. There is no backend and no user account in version 1.

```
src/
  app/          routes only
  features/     home, month, wealth, freedom, money-date, onboarding, settings
  engine/       pure calculations and their tests
  statements/   pure parsing and categorising, with their tests
  db/           schema, migrations, repositories
  security/     key handling, lock, backup encryption
  ui/           theme and shared components
  content/      user-facing text
```

## Navigation

Four tabs, plus a profile icon at the top right for assumptions, report, backup, security and settings.

| Tab | Question | Contents |
|---|---|---|
| **Home** | What should I do next? | Freedom progress, runway, foundation score, this week's commitment with a button to start the Money Date, and one next step |
| **Month** | Is my money going where I decided? | Segments: Plan, Actual, Trends |
| **Wealth** | What do I own, owe and need to protect? | Net worth and its history, Assets, Debts, Protection |
| **Freedom** | When can work become optional? | Freedom number, projection, freedom costs, Goals, Values |

Rules for screens:

- Home shows at most five cards. Tapping a number opens a sheet that explains how it was calculated and links to the inputs.
- Lists start empty, with suggestions to tap. Never pre-fill a list with blank rows.
- Add and edit forms open as sheets and show only essential fields first, with the rest under "More details".

## Onboarding

Aim for a useful result in under five minutes, with as little typing as possible.

1. Welcome, and the privacy promise in one sentence.
2. **Add your statements.** Ask for the last three to six months from M-Pesa and her main bank account. Show short instructions for getting each one. Accept several files, and ask for the file password when needed.
3. **Reading your statements.** Show progress for each file, then "We read 412 transactions from 1 September to 30 November".
4. **Check these.** At most eight cards covering what matters most by value, such as "KES 25,000 to Mary W. every month: family support, rent, or something else?"
5. **What statements cannot show.** Current age, freedom age, investments or savings held elsewhere, and the balance and rate of any loan the app detected.
6. **Your picture.** Typical monthly income, essential costs, runway, first freedom number, and one finding from her own data.
7. Choose three to five values.
8. Choose a first weekly commitment, plus the reminder day and time. Ask for notification permission only here.

Set up the app lock before step 2, so no statement is read into an unprotected app.

**If she has no statement ready:** offer "Enter six numbers instead": age, freedom age, monthly income, essential monthly costs, money reachable within days, and money invested. Save them as estimates, and offer to replace them when statements are added. Never count an estimate and a statement figure together.

The first freedom number assumes freedom costs equal current essential costs, and says so. Every step can be skipped.

## Data model

Every table has `id` (UUID), `created_at` and `updated_at`.

| Table | Main fields |
|---|---|
| `profile` | first name, birth year, freedom age, country, currency, life stage |
| `assumptions` | withdrawal rate, nominal growth, inflation, emergency fund months |
| `value_choice` | value, rank |
| `income_source` | label, monthly amount, reliability (`guaranteed`, `likely`, `variable`), continues after freedom age, active |
| `asset` | label, category, role, current value, monthly contribution, interest rate, maturity date, ownership |
| `debt` | label, kind, balance, annual rate, monthly payment |
| `goal` | label, target amount, saved so far, target date, monthly contribution, status |
| `category` | band, name, essential, archived |
| `plan_month` | month (`YYYY-MM`), status (`open`, `closed`) |
| `plan_line` | plan month, category, label, amount, recurring |
| `account` | label, provider, type (`mpesa`, `bank`), last statement balance, balance date, linked asset |
| `transaction` | account, date and time, description, reference, signed amount, balance after, type, category, confidence, confirmed, transfer pair, import batch, fingerprint |
| `category_rule` | counterparty or match text, direction, category, source (`built_in`, `user`) |
| `suggestion` | kind (`income`, `debt`, `asset`, `goal`, `plan_line`), proposed values, evidence, status (`new`, `accepted`, `dismissed`) |
| `import_batch` | account, provider, parser version, period start and end, row count, opening and closing balance, reconciled |
| `freedom_cost` | band, label, annual amount |
| `protection_answer` | question key, answer (`yes`, `unsure`, `no`, `not_applicable`) |
| `commitment` | text, week start, status (`active`, `kept`, `partly`, `missed`), reflection |
| `check_in` | type (`weekly`, `monthly`, `quarterly`), completed date |
| `snapshot` | month, total assets, total debts, runway, freedom progress |

**Asset role** decides where an asset counts:

- `accessible`: reachable within days. Counts toward runway.
- `long_term`: invested for freedom. Counts toward the freedom number.
- `personal`: a home, car or similar. Counts toward net worth only.

An asset has exactly one role, so money is never counted toward both runway and freedom.

**Account balances:** each account is linked to one accessible asset. The newest statement balance updates that asset. Never create a second asset for the same account.

**Goals:** `saved so far` is a label on money already held in an asset. Do not add it to net worth.

**Closing a month** freezes its plan, including linked lines, and writes a snapshot. Later edits to debts, goals or assets must not change a closed month.

### The four bands

Use these names everywhere:

1. **Essentials**, target 50–60% of income
2. **Long-term investing**, target 10–20%
3. **Short-term goals**, target 10–20%
4. **Lifestyle**, no fixed target. Show what remains after the first three

### Linked plan lines

These lines appear in the open month automatically and are marked as linked. They are not stored as normal plan lines. Tapping one opens the source record.

- Each debt's monthly payment, in Essentials
- Each long-term asset's monthly contribution, in Long-term investing
- Each active goal's monthly contribution, in Short-term goals

Planned income is the sum of active income sources, with an optional override for that month.

## Calculation engine

### Definitions

- **Essential monthly costs** = Essentials lines marked essential, including debt payments.
- **Runway (months)** = accessible assets ÷ essential monthly costs.
- **Net worth** = all assets − all debts.
- **Reliable income** = guaranteed income + 70% of likely income.
- **Freedom number** = max(0, annual freedom costs − annual guaranteed income that continues after the freedom age) ÷ withdrawal rate. Do not subtract income from investments: they already count as capital.
- **Real growth** = (1 + nominal growth) ÷ (1 + inflation) − 1.
- **Monthly real rate** = (1 + real growth)^(1/12) − 1.
- **Projected portfolio**, in today's money = P(1+m)^n + C × ((1+m)^n − 1) ÷ m, where P is long-term assets, C the monthly contribution, m the monthly real rate and n the number of months. Contributions are made at month end and assumed to rise with inflation. When m = 0, use P + C × n.
- **Progress today** = long-term assets ÷ freedom number.
- **Projected share** = projected portfolio ÷ freedom number. Label it differently from progress today.
- **Required monthly investment** = max(0, (freedom number − P(1+m)^n) × m ÷ ((1+m)^n − 1)). When m = 0, use max(0, (freedom number − P) ÷ n).
- **Emergency fund target** = essential monthly costs × emergency fund months.

Handle these cases explicitly: freedom number of 0, freedom age already reached, no essential costs, and a debt payment that does not cover the interest. In the last case say "This payment does not reduce the balance" and give no payoff date.

Default assumptions, pending client approval: withdrawal 4%, nominal growth 10%, inflation 6%, emergency fund 6 months.

Do not offer "saving" or "investing" as freedom cost categories. They would inflate the target.

### Foundation score

| Component | Points | Rule |
|---|---|---|
| Liquidity | 25 | Runway ÷ 6 months, capped at 1 |
| Net assets | 12 | Net worth ÷ 36 months of essential costs, from 0 to 1 |
| Debt load | 13 | Non-mortgage payments ÷ reliable income. Full points at 10% or less, zero at 40% or more, a straight line between |
| Protection | 30 | Yes = 1, Unsure = 0.5, No = 0, averaged over applicable questions |

Score = points earned ÷ 80 × 100, rounded down. Show it only when income, essential costs, one asset and at least eight protection questions have been answered. Until then show setup progress. Setup progress is never part of the score.

### Debt payoff

Simulate month by month: add interest, pay every minimum, then put any extra toward the target debt. When a debt clears, its payment moves to the next one. **Avalanche** targets the highest rate; **snowball** targets the smallest balance. Show months, total interest and the difference between the two.

### Next step

Return one next step, using the first rule that applies:

1. Income or essential costs are missing.
2. A debt payment does not cover its interest.
3. Runway is under one month.
4. Non-mortgage debt payments exceed 20% of reliable income.
5. The emergency fund is below target.
6. A protection answer is "No" or "Unsure".
7. Long-term investing is below what the freedom age requires.
8. Something needed for the rules above is still missing: ask for it. Never say "on track" about something unknown.
9. Everything is on track: suggest a review.

### Reference tests

Write these first. Allow a tolerance of KES 1 on projections and interest totals.

| Test | Inputs | Expected |
|---|---|---|
| Freedom number | Costs KES 1,800,000 a year, continuing guaranteed income KES 300,000 a year, withdrawal 4% | KES 37,500,000 |
| Projection | P = KES 3,000,000, C = KES 40,000, 240 months, growth 10%, inflation 6% | KES 20,495,186 |
| Projected share | The two results above | 54.65% |
| Required monthly | Same inputs | KES 87,894 |
| Runway | Accessible KES 600,000, essentials KES 150,000 | 4.0 months |
| Score | Runway 4 months; net worth KES 2,700,000; essentials KES 150,000; non-mortgage payments KES 30,000; reliable income KES 250,000; protection 6 yes, 2 unsure, 2 no | 69 |
| Single debt | KES 900,000 at 16%, paying KES 30,000 a month | 39 months, KES 257,052 interest |
| Avalanche | KES 100,000 at 12% paying 5,000; KES 400,000 at 24% paying 15,000; KES 10,000 extra | 20 months, KES 98,869 interest |
| Snowball | Same debts | 21 months, KES 108,602 interest |

Also test zero, missing and extreme inputs.

## Protection checklist

Ten questions, answered Yes, Unsure, No or Not applicable. Each links to a short explanation and can become a weekly commitment.

1. I have a valid will and know where the original is.
2. The beneficiary on my pension or NSSF record is up to date.
3. The nominee on my SACCO or bank accounts is up to date.
4. The nominee on my life or last expense cover is up to date.
5. I have health cover in my own name.
6. I know where my property documents are and whose name is on them.
7. My marriage or status documents are available if needed.
8. A list of my accounts exists, and one person I trust could find it.
9. My next of kin could reach my phone and email if needed.
10. I have named someone to act for me if I cannot.

## Money Date

**Weekly flow, four screens:**

1. **The month so far:** plan, any actuals, and what is left. If there are no transactions, ask "Does this month feel on plan?" with Yes, Not sure and No.
2. **Last week's commitment:** Kept, Partly or Not this time, with an optional note.
3. **This week's commitment:** three suggestions from the next-step rules, or her own words. One only.
4. **Done:** what changed, one of her values, and the next date.

Adding a statement is optional each week.

**Monthly close:** add the latest statements, answer any new questions, confirm actuals, compare them with the plan by band, choose what carries forward, then close the month.

**90-day review:** update asset and debt balances, revisit "Unsure" and "No" protection answers, then compare the freedom number with the last review.

**Reminders:** one a week at the time she chose. Notification text never contains amounts or names.

**Progress card:** an image she can send to an accountability partner through the phone's share sheet. By default it shows the commitment, whether it was kept and the number of Money Dates completed. Amounts are off by default. Show a preview before sharing.

## Statement analysis

This is the main way data enters the app. `src/statements` is pure TypeScript: it receives extracted text or rows and returns transactions, suggestions and problems. It has no storage, screens or network access.

### 1. Read the file

- Accept PDF and CSV from the file picker. Also accept files shared from email or another app, if a maintained library supports it.
- Ask for the PDF password when needed. Use it once, keep it only in memory, and never store or log it. Do not say what the password is likely to be, because it varies by how the statement was requested.
- Extract text on the phone. Delete temporary copies as soon as reading finishes or fails.
- If the PDF is a scan with no text, say so and suggest downloading the original. No text recognition in version 1.

### 2. Recognise and parse

- One parser per provider, behind a shared interface: `detect(text)` and `parse(text)`.
- Start with M-Pesa. Expect these columns, but confirm against real samples: receipt number, completion time, details, status, paid in, withdrawn, balance. Descriptions can wrap across lines, and one receipt number can have several rows, such as a payment and its fee.
- Add banks one at a time, each from real sample statements. Never invent a bank's layout.
- For an unknown bank, offer CSV with column mapping. Do not guess at an unknown PDF.
- Parse dates in East Africa Time. Ignore failed transactions.

### 3. Prove it was read correctly

- Check every row: previous balance + money in − money out = new balance. Support statements listed newest first or oldest first.
- Check totals against the statement's own summary when it has one.
- If a check fails, show which dates are affected and do not use those figures until she decides. **Never present an analysis from a statement that did not reconcile without a visible warning.**

### 4. Clean it up

- **Transfers between her own accounts:** match a withdrawal in one account to a deposit in another with a compatible amount and time. A bank-to-M-Pesa top-up is neither income nor spending. Pair automatically only when exactly one match exists; otherwise ask. If only one side was uploaded, ask whether the other account is hers.
- **Reversals:** link them to the original and remove both from totals.
- **Fees:** group transaction charges and show the total.
- **Overdraft borrowing, such as Fuliza:** borrowing is not income and repaying the principal is not spending. Fees are spending.
- **Loans received** are not income.
- **Duplicates:** use account and reference, plus amount and direction, because rows can share a reference. Without a reference, use date, amount, description, balance and position. Importing overlapping periods must add nothing twice.

### 5. Categorise

Apply in this order: her own rules, built-in rules for known Kenyan merchants and paybills, words in the description, then "Needs your answer".

- Give every result a confidence of high, medium or low. Low-confidence items are never silently placed in a category.
- Payments to people are ambiguous. Group them by person and ask once per person, largest totals first.
- Cash withdrawals are "Cash, not tracked" until she says otherwise.
- One answer creates a rule and updates matching past transactions, except those she set by hand.
- Always show how much money is still uncategorised.

### 6. Build her picture

| From statements | Rule |
|---|---|
| Typical monthly income | Median of complete months, after removing transfers, loans and reversals |
| Income sources | Money in from the same payer in at least two of three months |
| Essential costs | Median monthly total of categories marked essential |
| First monthly plan | Median by category, with annual or irregular costs listed separately |
| Accessible money | Latest balance of each account |
| Recurring payments | Similar amount to the same payee in at least two of three months |
| Possible debts | Regular payments to known lenders. Ask for balance and rate |
| Possible investments | Regular payments to known funds, SACCOs or pensions. Ask for current value |

- Use complete calendar months only. With fewer than three, still show results but label them "Based on limited data".
- A payment to an investment is saving, not spending.
- Everything created here is a suggestion until she accepts it.

### 7. Tell her what it found

Show at most three findings, each with its amount, period and the transactions behind it. Examples: total transaction fees, the change in a category between months, or subscriptions found. State facts, not judgments. Findings come from fixed rules, not generated text.

### What statements cannot supply

Age, freedom age, freedom costs, values, protection answers, property, loan balances and rates, and investments whose value is not on the statement. Ask for these only when a screen needs them.

### Test material

- I will provide sample statements. Keep originals in `private-samples/`, add that folder to `.gitignore` before copying anything in, and never commit them.
- Commit only synthetic fixtures with invented names, numbers and references that copy the layout.
- Never print statement contents to the terminal in full. Show structure and counts.

Tests must cover: wrong password, wrapped descriptions, fees sharing a receipt number, reversals, overlapping files, both sort orders, a failed balance check, own-account transfers, overdraft borrowing, a partial month, and a file from an unsupported bank.

## Security

- On first launch, generate a random 256-bit database key and store it in secure storage, restricted to this device and available only while the phone is unlocked.
- Do not tie the database key to biometric enrolment, because changing a fingerprint could make the data unreadable. Biometrics and PIN guard entry to the app.
- Store a PIN only as a salted, slow hash. Add increasing delays after failed attempts.
- Lock when the app has been in the background for a set time: immediately, 1, 5 or 10 minutes. Default to 1 minute.
- Hide app content in the app switcher.
- Exclude the database from automatic cloud backup on both platforms.
- If the database exists but its key is missing, explain the problem and offer to restore a backup. Never silently create a new empty database.
- **Backup:** a file encrypted with a key derived from the user's passphrase, using a maintained, reviewed library for a memory-hard key derivation function and authenticated encryption. Include a format version. Never write your own cryptography. Validate the whole file before replacing any data.
- State clearly that a forgotten backup passphrase cannot be recovered.
- "Delete all my data" removes the database, key, temporary files and scheduled reminders.
- Write `SECURITY.md` describing what is protected, what is not, and the known limits.

## Design

Keep the FinSavvy Woman look: calm, warm and editorial.

| Use | Starting colour |
|---|---|
| Background | Cream `#FFFDF5` |
| Headings, primary elements | Teal `#1B5C6B` |
| Primary button | Rust `#A8502A` with white text |
| Accents and progress | Gold `#C8B353` |

These colours are approximations taken from screenshots, so replace them when the client sends brand files. Never use gold for text on cream or put white text on gold: both have about 2:1 contrast.

Use a serif display face for page titles and key numbers, and a clean sans serif for everything else. The prototype appears to use Playfair Display and Lato. Use one short heading per screen, with no decorative label above it. Use tabular figures in lists.

## Phases

### Phase 1: Foundation
Set up the project, theme, shared components, four empty tabs, and the full calculation engine with tests.
**Done when:** the app opens on iPhone and Android, and every reference test passes.

### Phase 2: Statement proof
A plain test screen that opens a real password-protected M-Pesa PDF on iPhone and Android, extracts the text, parses it and reconciles the balances. Then do the same for the first bank.
**Done when:** every transaction in my samples is read correctly on both platforms, with no network use. If this fails, stop and give me the options. The rest of the design depends on it.

### Phase 3: Secure storage
Schema, migrations, repositories, encryption, app lock and auto-lock.
**Done when:** data survives a restart, the database file cannot be opened without its key, and a missing key shows the recovery screen.

### Phase 4: Statement analysis
Transfers, reversals, fees, duplicates, categories, rules, recurring payments and suggestions.
**Done when:** all listed tests pass, importing the same file twice adds nothing, and M-Pesa and bank statements covering the same months produce one correct set of totals.

### Phase 5: Onboarding and Home
**Done when:** a new user goes from statements to a runway and freedom number, answers at most eight checks, can use the six-number route instead, and never sees a skipped answer as zero.

### Phase 6: Month
Four-band plan drafted from statements, linked lines, actuals, uncategorised amount, trends, copy forward and close month.
**Done when:** every actual can be traced to its transactions, linked lines match their source records, and closed months never change.

### Phase 7: Wealth
Assets, debts, suggested records, payoff comparison, net worth history and protection checklist.
**Done when:** changing an asset or debt once updates every number that depends on it, and no account is counted twice.

### Phase 8: Freedom
Detailed costs, projection chart, assumptions, goals and values.
**Done when:** changing an assumption updates every projection, and the chart has a text alternative.

### Phase 9: Money Date
Weekly, monthly and 90-day flows, commitments, reminders and progress card.
**Done when:** the full loop works across simulated weeks, and reminders contain no private information.
**This is the first complete version to test with real users.**

### Phase 10: Backup and report
Encrypted backup and restore, CSV export, and a PDF report created on the phone. Warn that CSV and PDF files are not encrypted.
**Done when:** a backup restores correctly on a second phone.

### Phase 11: Release checks
Accessibility pass, performance on a low-cost Android phone with a year of statements, dependency audit, a check that no user data leaves the phone, store privacy answers, Google Play's financial features declaration, and test builds.
**Done when:** the main journeys pass on both platforms, and `RELEASE.md` lists everything still needed from me.

## Not in version 1

Accounts, cloud sync, coach dashboard, M-Pesa SMS reading, direct bank connections, text recognition for scanned statements, payments, AI advice or AI categorising, community features and multiple currencies. Do not build hooks for them.

## Open questions for the client

Use the defaults above until these are answered. Do not build around a guess.

1. Is accountability to the app and a chosen partner enough, or does she need to see clients' progress as their coach?
2. How will the app make money?
3. Does she approve the default assumptions and the score?
4. Can she supply brand files and approve the wording?
5. Which banks do her clients use most? Support the top two or three first.
6. Can she supply sample statements with the owners' permission?
