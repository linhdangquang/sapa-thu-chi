# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React + Vite + Supabase (user's choice). No Supabase project exists yet: the build ships `supabase/schema.sql`, a short setup guide, and a local demo mode (localStorage) so the app is usable before credentials are pasted into `.env`.

## Users

A group of Vietnamese friends (roughly 4–6 people, "ae") on a Sapa trip. One person usually fronts the money and keeps the books, often one-handed on a phone while standing at a counter, on the bus, or at the homestay. At the end of the trip everyone opens the same link to see who pays whom.

## Product Purpose

A trip-scoped shared ledger: record what the group spent, who paid, and who shares each expense; then settle the trip with the fewest transfers. Success means the group never argues about money and the treasurer never rebuilds the numbers from a Notes-app list.

## Positioning

A ledger that belongs to one trip, not to an account. Opening the link is the onboarding: no sign-up, no workspace, no generic splitware vocabulary. The group's own Supabase holds the data; the trip is the unit.

## Operating Context

Vietnamese language throughout. VND amounts are large and need thousands separators. Phone-first, one-handed entry; the group may be on weak mobile data in the mountains. Expense entry happens in the moment (right after paying), review and settlement happen in the evening or at the end of the trip.

## Capabilities and Constraints

- Trip settings: name, dates, members, currency fixed to VND.
- Shared fund: members contribute into a trip kitty; expenses can be paid from it, and the leftover balance nets into settlement.
- Expenses: title, amount, payer, participants (all or a subset), category, date, optional note. Add, edit, delete.
- Views: running expense list, per-person paid/owed balance, totals by category, settlement suggestions (minimum transfers).
- A share link that opens the same trip on another phone.
- Supabase: `anon` key only, no auth screens; schema and RLS shipped in `supabase/schema.sql`. Until `.env` is filled, the app runs a clearly-labelled local demo mode.
- No receipt photo upload, no multi-currency, no recurring expenses (not requested).

## Brand Commitments

None established. The app has no name yet; a working name may be chosen for the build and is not a durable commitment.

## Evidence on Hand

No real trip data. Sample content is synthetic and labelled as such in the demo mode; the user will replace it with real members and expenses.

## Product Principles

1. Entry is the product: adding an expense must be faster than typing it into Notes.
2. One number everyone trusts: paid, owed, and remaining are derived from the same ledger, never re-entered.
3. Settle with the fewest transfers, and say so plainly in Vietnamese.
4. The link is the account: zero-friction access beats account security theatre for a friends' trip.
5. Calm precision over decoration; the interface disappears into the task.

## Accessibility & Inclusion

Touch targets at least 44px; WCAG AA contrast; readable at 360px width; no reliance on colour alone to distinguish who owes whom.