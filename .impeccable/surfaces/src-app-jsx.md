---
version: 1
slug: "src-app-jsx"
primary_target: "src/App.jsx"
related_targets: []
---

# Surface: Ứng dụng thu chi chuyến Sapa

Mode: Operate. Platform: web. Target: `src/App.jsx` (single-page app; no router).

## Scope and job

A group of five Vietnamese friends on a three-day Sapa trip. One treasurer records every shared expense; everyone else opens the same link. The surface must answer three questions without hunting: what did we spend, who paid, and who pays whom at the end. Adding an expense is the primary action and must be usable one-handed on a phone. Supabase is the shared store; a local demo mode keeps the app usable before credentials exist.

## Constraints

Vietnamese only. VND integers, grouped thousands. 360px minimum width. Touch targets ≥44px. WCAG AA. No auth screens: the trip link is the access. No photo upload, multi-currency, or recurring expenses. Settlement math must be testable and produce the fewest transfers it can greedily find.

## Direction contract

THESIS: The trip is a journey and its ledger is printed on its tickets: money handled with the precision of a fare manifest, not a dashboard of rounded cards. The category's split-app table is refused; every amount sits on one hard column and every expense carries a serial like a counterfoil.

OWN-WORLD: Ticket stock cream #F4EFE2 ground, thermal ink #1A1813, one committed pine-green shell #123F33 (the bus company band), vermilion #C0391B reserved for the settled stamp and destructive acts. Condensed grotesk (Barlow Condensed) for signs and headings, Barlow for reading, Spline Sans Mono for money, serials, dates. Hairline rules and a perforated tear line are the only ornament.

STORY: The treasurer opens the link and sees the running total, adds a expense in under twenty seconds, and at the end reads four plain transfers. Everyone checks their own line in the manifest and taps "đã trả" when they pay.

FIRST VIEWPORT: Full-bleed pine-green ticket stub: brand "SỔ CHUYẾN" at left, trip name and route "Hà Nội → Sapa · 18–20/12/2026 · 5 người" beneath, total spent right-aligned in mono at 44px with a serial line under it, cream "Ghi khoản chi" button at the far right. A perforated edge with two notches divides the stub from the cream ledger below. Ledger occupies 2/3 width with a right rail: "Danh sách" manifest of five members with seat codes A1–A5 and signed balances; under it the "Chốt sổ" block with four transfers and stamp-shaped "Đã trả" controls.

FORM: Direction 5 of 7 grounded directions (vé xe limousine & cuống vé), seed: debc5e77d919cc81.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.
