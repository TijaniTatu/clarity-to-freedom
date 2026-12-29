# Clarity to Freedom

`SPEC.md` is the source of truth. Read it before starting a phase. Expo-specific guidance is in @AGENTS.md.

## How to work

- Do one phase of `SPEC.md`, run `npm run check`, then stop for review.
- If the spec is ambiguous on calculations, security or stored data, ask. Do not guess.
- Do not add features that are not in the spec.
- Check current official documentation before adding a library.

## Rules that always apply

1. Every fact is entered once. If a statement can supply it, do not ask for it. One record, one edit screen.
2. All money calculations live in `src/engine`: pure TypeScript, no React, storage, clock or network. Pass the date in. Screens never calculate.
3. Money is whole cents. Rates are basis points. Round once, at the end.
4. Unknown is never shown as zero. The engine returns `Result`: a value, or the list of missing inputs. Show it with `Stat`.
5. No financial data leaves the phone unless the user exports or shares it. No analytics, no remote logging. Never log amounts, names or labels.
6. Every projection shows its assumptions and says "in today's money".
7. Every assumption is editable and has one stored value.
8. Accessibility: 4.5:1 text contrast, 44pt touch targets, screen reader labels, larger text support, no meaning by colour alone. Never use gold for text.
9. Mark figures that came from statements until the user confirms them. An import never overwrites a confirmed value without asking.
10. All user-facing text lives in `src/content`.

**Never open, print or commit real statements.** They belong in `private-samples/`, which Git ignores. Commit only synthetic fixtures.

## Commands

- `npm start`: run the app
- `npm run check`: types, lint and tests
- `npx expo install <package>`: add a library

## Layout

- `src/app`: routes only
- `src/features`: one folder per area of the app
- `src/engine`: calculations. `__tests__/reference.test.ts` holds the values agreed in the spec
- `src/ui`: theme and shared components
- `src/content`: user-facing text

## Decisions made so far

- Freedom date uses whole years, because only the birth year is stored.
- A score needs at least one protection question that applies, as well as eight answers.
- Assets recorded with none accessible means runway is unknown on Home, and earns no liquidity points in the score.
- `react-dom` is installed only to satisfy Expo Router's dependencies. Web is not a target.
- The app icon is a placeholder.

## Status

- Phase 1, Foundation: built, waiting for review on real phones.
- Next: Phase 2, Statement proof. Needs sample statements in `private-samples/`.
