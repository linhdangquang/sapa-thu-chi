---
name: "Sổ chuyến"
description: "A shared trip ledger printed on ticket stock: pine band, cream paper, mono money, one vermilion stamp."
colors:
  paper: "#f4efe2"
  paper-raised: "#fbf8ef"
  paper-recessed: "#ece5d3"
  ink: "#1a1813"
  ink-muted: "#57503f"
  ink-faint: "#655e4b"
  pine: "#123f33"
  pine-deep: "#0b2e25"
  pine-bright: "#1d5a48"
  stamp: "#b8371a"
  credit: "#14624a"
  debit: "#a33419"
  rule: "#d6cdb8"
  rule-strong: "#b3a88e"
typography:
  display:
    fontFamily: "Barlow Condensed, Barlow, sans-serif"
    fontSize: "42px"
    fontWeight: 700
    lineHeight: 0.98
    letterSpacing: "0.005em"
  headline:
    fontFamily: "Barlow Condensed, Barlow, sans-serif"
    fontSize: "25px"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.02em"
  title:
    fontFamily: "Barlow, sans-serif"
    fontSize: "15px"
    fontWeight: 500
    lineHeight: 1.3
  body:
    fontFamily: "Barlow, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Barlow Condensed, Barlow, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "0.16em"
  money:
    fontFamily: "Overpass Mono, monospace"
    fontSize: "14.5px"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "-0.02em"
rounded:
  sm: "3px"
  md: "4px"
  lg: "6px"
spacing:
  "2xs": "4px"
  xs: "8px"
  sm: "12px"
  md: "18px"
  lg: "24px"
  xl: "34px"
components:
  button-primary:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.pine-deep}"
    rounded: "{rounded.md}"
    height: "44px"
    padding: "0 15px"
  button-primary-hover:
    backgroundColor: "#ffffff"
  button-green:
    backgroundColor: "{colors.pine}"
    textColor: "{colors.paper}"
    rounded: "{rounded.md}"
    height: "44px"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: "44px"
  chip-filter-selected:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.sm}"
    height: "44px"
  input:
    backgroundColor: "{colors.paper-raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    height: "44px"
  panel:
    backgroundColor: "{colors.paper-raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
  stamp-button:
    backgroundColor: "transparent"
    textColor: "{colors.stamp}"
    rounded: "{rounded.sm}"
    height: "44px"
---

# Design System: Sổ chuyến

## Overview

**Creative North Star: "The Counterfoil Ledger"**

The system is a ticket book for one trip. The trip header is the bus stub, each expense is a numbered counterfoil, and the end of the trip is a rubber stamp. The world enters only through type, palette, density, and that one signature move; the ledger, the sheet, and the controls stay standard web patterns so a treasurer can work without decoding a metaphor.

The surface is warm, exact, and unromantic about money. Cream stock and a single deep pine band carry the identity; vermilion is reserved for the settlement stamp and destructive actions, never decoration. Numbers are the loudest thing on the page: mono, tabular, aligned to one hard column. Everything else is hairline rules, condensed labels, and quiet density.

**Key Characteristics:**
- One full-bleed pine band per surface, ended by a perforated edge.
- Cream paper, ink rules, and flat tonal layers instead of shadows and cards.
- Money always in Overpass Mono, right-aligned, one column.
- Serials (`V-01`) and seat codes (`A1`) as the counterfoil's proof of record.
- One vermilion stamp moment when the trip settles.

## Colors

A warm paper field under a single pine band, with a vermilion stamp held in reserve.

### Primary
- **Ticket Pine** (#123f33): the trip band, primary green buttons, selected manifest rows, and the focus color on paper. Full-strength only; never tinted into a gradient.
- **Pine Deep** (#0b2e25): button hover, the toast field, and text on cream primary buttons.

### Secondary
- **Rubber Stamp Vermilion** (#b8371a): the settled stamp, the "Đã trả" control, destructive actions, and form errors. It appears on maybe four elements in a whole session; that scarcity is the signal.

### Neutral
- **Ticket Stock** (#f4efe2): the page ground, perforation circles, and the surface under the ledger.
- **Counterfoil White** (#fbf8ef): panels, inputs, and the raised paper inside the ledger.
- **Pine Band Ink** (#f4efe2 on pine): all text on the green band; secondary band text is tinted cream (#d5cbb0), never gray.
- **Thermal Ink** (#1a1813): titles, body, amounts, and rules.
- **Muted Ink** (#57503f / #655e4b): notes, serials, and secondary metadata.
- **Rule** (#d6cdb8) and **Rule Strong** (#b3a88e): row dividers and panel borders.
- **Ledger Credit** (#14624a) / **Ledger Debit** (#a33419): signed balances only, always paired with a `+`/`−` sign and a screen-reader label.

### Named Rules
**The One Stamp Rule.** Vermilion never decorates. It is the settled stamp, a "đã trả" action, a destructive action, or an error — nothing else.
**The Paper Ground Rule.** There is one cream, one pine, and no gradients. Depth comes from the recessed/raised cream pair and ink rules.

## Typography

**Display Font:** Barlow Condensed (with Barlow, sans-serif)
**Body Font:** Barlow (with Helvetica Neue, Arial, sans-serif)
**Label/Mono Font:** Overpass Mono for money, serials, dates, and seat codes.

**Character:** A bus-station grotesk and a signage condensed face, with a mono that reads like thermal-printed fare data. Condensed capitals behave like printed ticket labels; body copy stays plain and legible.

### Hierarchy
- **Display** (700, 42px/0.98, tracking 0.005em): the trip name only; 31px on phones.
- **Headline** (700, 25px/1, tracking 0.02em): sheet titles and the section heading at 24px; uppercase.
- **Title** (500, 15px/1.3): expense titles and manifest names.
- **Body** (400, 16px/1.5; 11.5–14.5px in data contexts): notes, copy, and form text.
- **Label** (600, 10–12px, tracking 0.12–0.2em, uppercase): table headers, panel titles, field labels, and the brand.
- **Money** (500, 14.5px, tabular, tracking −0.02em): every amount; 40px in the trip total, 31px on phones.

### Named Rules
**The One Column Rule.** Every amount is mono, tabular, right-aligned, and shares the same right edge down the ledger and the manifest.
**The Signage Label Rule.** Condensed capitals belong to labels and signs. Body, inputs, and buttons stay in Barlow; never set a paragraph in the condensed face.

## Layout

The desktop shell is a 1240px container with 24px gutters. The trip band is full-bleed and ends with an 18px perforated edge; the page below is a 1fr + 352px grid with a 34px gap. The ledger holds a five-column row (96 / flexible / 148 / 104 / 152px); the rail stacks the manifest, then settlement, and sticks with its own scroll when the viewport is shorter than the content.

Below 1080px the grid becomes one column and a two-button "Sổ chi / Chốt sổ" switch appears above the content. Below 760px the ledger row reflows to title + amount, then a meta line (date, seat, payer, share, serial); below 720px the primary action moves to a fixed bottom bar. Sheets are 464px right drawers from 641px up and bottom sheets below that. The spacing rhythm is 4 / 8 / 12 / 18 / 24 / 34px, with more space above a heading than below it.

## Elevation & Depth

Flat by default. Panels sit on paper via a 1.5px ink border, a recessed paper header, and hairline row rules; there is no soft card shadow and no glass. The only shadows in the system belong to floating chrome: the fixed mobile action bar (`0 -10px 28px rgba(18,32,26,0.18)`) and the toast (`0 10px 30px rgba(10,22,18,0.28)`). Dialogs use a flat dark scrim, not blur.

### Named Rules
**The Flat Paper Rule.** If a surface needs separation, use a border, a tonal cream, or a rule — not a shadow.

## Shapes

Corners are cut paper, not soft UI: 3px on chips, inputs, and buttons; 4–6px on panels and dialogs. Borders are 1px hairlines or 1.5px ink rules; the ledger opens with a 1.5px ink rule. The perforated edge is made of an 18px paper circle at each end of a dashed 1.5px line. Dashed rules mark reversible or secondary boundaries (add-member, settled history); solid rules mark record boundaries. The settled stamp is a rotated −2° double-outlined rectangle; it is the only deliberately imperfect shape in the system.

## Components

### Buttons
- **Shape:** 4px radius, 44px minimum height.
- **Primary:** cream fill, pine-deep text, on the green band; hover pure white.
- **Green:** pine fill, cream text, for form submit and the mobile action bar; hover pine-deep.
- **Outline / Ghost:** transparent with a rule-strong border, ink text; hover paper-recessed.
- **Danger:** vermilion text or fill, never a decorative accent.
- **Focus:** 2px pine outline at 2px offset; on the green band the outline flips to cream.

### Chips
- **Style:** 3px radius, 1px rule-strong border, 44px tall on touch; unselected is ink-muted on transparent.
- **Selected:** ink fill with cream text (filters) or pine fill with cream text (share/category picks in the sheet). No pills.

### Cards / Containers
- **Corner Style:** 4px panels; 6px dialogs.
- **Background:** counterfoil white on ticket stock.
- **Border:** 1.5px ink for record panels; 1px rule-strong for inputs.
- **Internal Padding:** 12–20px; the ledger row is 13px vertical.
- **Shadow Strategy:** none at rest; see Elevation.

### Inputs / Fields
- **Style:** 44px tall (56px for the amount), 1px rule-strong border, 3px radius, counterfoil-white ground, 16px Barlow body.
- **Focus:** pine border with a 2px pine outline, no glow.
- **Error:** vermilion text in a tinted vermilion box under the form; the field keeps its border until corrected.

### Navigation
- **Header:** full-bleed pine band; brand at left, two 44px outline tools and one cream primary action at right.
- **Mobile:** a two-up rectangular switch ("Sổ chi / Chốt sổ") with counts; the active half is ink. A fixed pine action bar carries the primary action.
- **No sidebars or menus:** the trip is the only context.

### The Counterfoil Row (signature)
Each expense is a full-width button on the ledger: date + `V-xx` serial at the left, title and category tag, payer with `A1` seat code, share count and per-person amount, and a right-aligned mono total. Desktop uses the five-column grid; mobile stacks title + amount over a meta line. Hover is a 5% pine wash; focus is an inset 2px pine outline. The row is the product's record and the world's counterfoil.

### The Settled Stamp (signature)
When no transfers remain, the settlement panel centers a `ĐÃ CHỐT SỔ` stamp: 2px vermilion border, a 1px outline 3px outside it, rotated −2°, with a mono "0 ₫ còn lại" line. It enters with a 260ms scale-and-rotate settle. The "Đã trả" controls before it are 44px stamp-shaped buttons: vermilion text, a translucent vermilion border and wash, a check icon.

## Do's and Don'ts

### Do:
- **Do** keep one pine band per surface and end it with the perforated edge.
- **Do** set every amount in Overpass Mono, tabular, right-aligned, to the same edge.
- **Do** carry the counterfoil serial (`V-01`) and seat code (`A1`) into any new record view.
- **Do** use the cream pair (stock / counterfoil white) plus ink rules to separate surfaces.
- **Do** reserve vermilion for settlement, destructive actions, and errors.
- **Do** keep controls standard: native selects, date inputs, checkboxes, dialogs, and one primary action.

### Don't:
- **Don't** introduce a second brand color or a gradient; the ticket has one green and one stamp.
- **Don't** put amounts in Barlow or headings in mono; the two voices do not swap.
- **Don't** soften panels with large radii, floating shadows, or glass; the paper is flat and cut.
- **Don't** turn every row into a ticket stub; one counterfoil pattern and one stamp are the whole world.
- **Don't** use vermilion for hover, selection, or category tags; that would spend the stamp.
- **Don't** add a second decorative motif from the travel world (no route maps, no mountain silhouettes, no fabric patterns).