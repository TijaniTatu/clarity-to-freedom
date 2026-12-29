# Clarity to Freedom

A private financial clarity app for FinSavvy Woman. It turns M-Pesa and bank statements into a clear picture, then helps the user keep one money commitment a week.

- [`SPEC.md`](SPEC.md): what is being built, and in what order
- [`CLAUDE.md`](CLAUDE.md): rules and current status for Claude Code

## Run it

Needs Node 22.13 or later.

```
npm install
npm start
```

Scan the QR code with Expo Go. From Phase 2 the app needs its own development build, because reading PDFs uses native code.

## Check it

```
npm run check
```

**Never commit real statements.** Keep them in `private-samples/`, which Git ignores.
