# Business Tax ID Validator

Instantly validates business tax ID / registration number **format and check digits**
for 48 countries, catching typos before they're sent to a paid KYB registry lookup.

## Why

A malformed tax ID in a business onboarding (KYB) form usually isn't caught until it
hits a backend registry check — slow for the user, and a wasted paid API call for
whoever's running the lookup. This catches obvious mistakes client-side, instantly.

## Coverage

- **8 countries** (AU, IN, BR, GB, DE, FR, IT, ES) have a real, documented checksum
  algorithm implemented in [`lib/checksums.ts`](lib/checksums.ts) — these mathematically
  catch single-digit typos, not just shape mismatches.
- **40 more countries** are validated by format (regex) only — they confirm the ID
  "looks right" but can't catch a swapped digit, since no public checksum formula
  exists (or was implemented) for them yet.

The UI marks checksum-validated countries with a ✓ next to their name so this
distinction is never hidden.

## Stack

Next.js (App Router) + TypeScript + Tailwind. All validation logic lives in `lib/`
and has no UI dependency, so it can be lifted into any onboarding form or published
as a standalone package.

## Run locally

```
npm install
npm run dev
```

## Extending

To add a country: add an entry to `taxIdRules.ts` (regex + example), and optionally
a checksum function in `checksums.ts` if that country publishes one.
