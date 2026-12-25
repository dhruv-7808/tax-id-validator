# Business Tax ID Validator

**Live demo:** [tax-id-validator-eight.vercel.app](https://tax-id-validator-eight.vercel.app)

Instantly validates business tax ID / registration number **format and check digits**
for 49 countries, catching typos before they're sent to a paid KYB registry lookup.

![Screenshot of the validator, showing a valid Indian GSTIN with the 3D status seal](docs/screenshot.png)

## Why

A malformed tax ID in a business onboarding (KYB) form usually isn't caught until it
hits a backend registry check — slow for the user, and a wasted paid API call for
whoever's running the lookup. This catches obvious mistakes client-side, instantly,
before that call ever happens.

## Coverage

- **8 countries** (AU, IN, BR, GB, DE, FR, IT, ES) have a real, documented checksum
  algorithm implemented in [`lib/checksums.ts`](lib/checksums.ts) — these mathematically
  catch single-digit typos, not just shape mismatches.
- **41 more countries** are validated by format (regex) only — they confirm the ID
  "looks right" but can't catch a swapped digit, since no public checksum formula
  exists (or was implemented) for them yet.

The UI marks checksum-validated countries with "(checksum verified)" next to their
name, and the 3D status seal in the hero reflects the live result — green check for
valid, red X for a malformed ID, amber warning for a right-shaped ID with a wrong
check digit — so this distinction is never hidden or overstated.

## Stack

Next.js (App Router) + TypeScript + Tailwind, with a react-three-fiber 3D element in
the hero. All validation logic lives in `lib/` and has no UI dependency, so it can be
lifted into any onboarding form or published as a standalone package.

`lib/` is covered by a Vitest suite (39 tests) exercising every checksum function and
the full validation flow — empty input, unknown countries, format vs. checksum
failures, prefix/punctuation stripping.

## Run locally

```
npm install
npm run dev
```

Run the test suite:

```
npm test
```

## Extending

To add a country: add an entry to `taxIdRules.ts` (regex + example), and optionally
a checksum function in `checksums.ts` if that country publishes one.
