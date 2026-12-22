---
name: dontbunk
description: Printed paper and ink. Cream ground, black ink, lime and orange, Anton numbers. The answer leads on a heavy frame; everything else is a quiet 1px slip.
colors:
  ground: "#f5f2e9"
  panel: "#fffdf7"
  field: "#ffffff"
  ink: "#111111"
  muted: "#55555a"
  faint: "#6a6a70"
  rule: "#d8d4ca"
  tile: "#f0ece1"
  skeleton: "#e6e1d3"
  lime: "#b7f14a"
  lime-ink: "#14261c"
  orange: "#ff4b00"
  on-orange: "#111111"
  tier-yellow: "#f4d035"
  tier-orange: "#ff8c1a"
  tier-red: "#d81a2a"
  tier-red-ink: "#ffffff"
  present-ink: "#05602f"
  absent-ink: "#a30c25"
  day-present: "#dbe8d8"
  day-amber: "#f4e6d5"
  day-absent: "#fcdcd5"
  notice: "#fff0e1"
  present: "#077a40"
  amber: "#b56d00"
  amber-ink: "#6b4300"
  absent: "#c8102e"
  error: "#a00d1e"
  error-tint: "#ffe1da"
  holiday: "#dce3ee"
  holiday-ink: "#34445f"
  exam: "#d6efe9"
  exam-ink: "#17675a"
  saturday: "#f3e4ad"
  saturday-ink: "#574300"
  header: "#111111"
  header-ink: "#f5f2e9"
  dark-ground: "#121110"
  dark-panel: "#1b1a17"
  dark-field: "#23211d"
  dark-ink: "#f2eee3"
  dark-muted: "#a8a59c"
  dark-faint: "#8e8b83"
  dark-rule: "#34322c"
  dark-tile: "#262420"
  dark-header: "#000000"
typography:
  hero:
    fontFamily: "Anton, Arial Narrow, sans-serif"
    fontSize: "96px"
    fontWeight: 400
    lineHeight: 0.9
    letterSpacing: "-0.01em"
  h1:
    fontFamily: "Anton, Arial Narrow, sans-serif"
    fontSize: "40px"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "0.005em"
  stat:
    fontFamily: "Anton, Arial Narrow, sans-serif"
    fontSize: "30px"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "0.005em"
  section-title:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 800
    lineHeight: 1.15
    letterSpacing: "-0.01em"
  lead:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 700
    lineHeight: 1.3
  body:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
  small:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "13.5px"
    fontWeight: 400
    lineHeight: 1.4
  caption:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "12.5px"
    fontWeight: 400
    lineHeight: 1.3
  micro:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 700
    lineHeight: 1
  mono:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "12px"
    fontWeight: 500
    lineHeight: 1.4
rounded:
  none: "0px"
  dot: "9999px"
spacing:
  gap-xs: "4px"
  gap-sm: "12px"
  pad-card: "16px"
  pad-card-wide: "20px"
  column-gutter: "16px"
  column-gutter-wide: "32px"
components:
  button-primary:
    backgroundColor: "{colors.orange}"
    textColor: "{colors.on-orange}"
    rounded: "{rounded.none}"
    padding: "0 20px"
    height: "54px"
  button-secondary:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "0 14px"
    height: "44px"
  button-secondary-pressed:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.panel}"
  button-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.panel}"
    rounded: "{rounded.none}"
    padding: "0 16px"
    height: "44px"
  input:
    backgroundColor: "{colors.field}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "0 12px"
    height: "48px"
  checkbox-checked:
    backgroundColor: "{colors.lime}"
    size: "22px"
  slip:
    backgroundColor: "{colors.panel}"
    rounded: "{rounded.none}"
  frame:
    backgroundColor: "{colors.panel}"
    rounded: "{rounded.none}"
  site-header:
    backgroundColor: "{colors.header}"
    textColor: "{colors.header-ink}"
    height: "52px"
  calendar-day:
    backgroundColor: "{colors.tile}"
    textColor: "{colors.ink}"
    height: "46px"
  calendar-day-holiday:
    backgroundColor: "{colors.holiday}"
    textColor: "{colors.holiday-ink}"
  calendar-day-exam:
    backgroundColor: "{colors.exam}"
    textColor: "{colors.exam-ink}"
  calendar-day-saturday:
    backgroundColor: "{colors.saturday}"
    textColor: "{colors.saturday-ink}"
  calendar-day-today:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.panel}"
---

# Design System: dontbunk

<!-- impeccable:design-map -->
Name: dontbunk
Colors: primary: orange #ff4b00; secondary: tier-yellow #f4d035; tertiary: present #077a40; neutral: ground #f5f2e9; primary: lime #b7f14a; secondary: tier-orange #ff8c1a; secondary: tier-red #d81a2a (+13 more in the sidecar)
Fonts: Anton (hero, h1, stat); Archivo (section-title, lead, body, small, caption, micro); JetBrains Mono (mono)
Type sizes: hero 96px, h1 40px, stat 30px, section-title 17px, lead 17px, body 15px, small 13.5px, caption 12.5px, micro 11px, mono 12px
Spacing: gap-xs 4px, gap-sm 12px, pad-card 16px, pad-card-wide 20px, column-gutter 16px, column-gutter-wide 32px
Radius: none 0px, dot 9999px
North Star: "The Printed Slip"
Rules:
- The One Orange Rule. Orange means the primary action and only that.
- The Red Is Absence Rule. Red appears only for absent marks, the Danger tier, and errors.
- The Shape Backs Colour Rule. Every data colour is also coded: check for attended, half-mark for bunked, cross for absent, a letter or "?" on day tiles, a dashed border for a day awaiting an answer, ink fill for today.
- The Token Colours Only Rule. Only the token palette exists (`--color-*: initial` clears Tailwind's defaults); never a raw colour in a component.
- The Machine Facts Only Rule. Mono is reserved for what a machine produced (a roll number format, an update stamp, debug timings).
- The Wide Dash Rule. Anton's en dash reads as a hyphen, so ranges in Anton use the `rng` span (scaled 1.7x horizontally).
- The Phrase Break Rule. A line of " · "-separated facts ("Sat 5 Dec · 13:40 · 3 periods") wraps only between phrases, and no line starts or ends with a dot: set it with `Phrases` (`src/app/Phrases.tsx`), never as inline text.
- (+3 more)
Elevation:
- Frame: 5px 5px 0 var(--color-shadow)
- Primary action: 4px 4px 0
- Pop: 3px 3px 0
- (+1 more)
Don't:
- Don't add blurred or ambient shadows, gradients, or rounded corners; depth is a hard offset shadow or nothing.
- Don't put a hard shadow on a slip, or a second orange button on a screen.
- Don't use a raw hex or a default Tailwind colour in a component.
- Don't use mono, Anton, or a system face for ordinary reading or labels.
- Don't colour a holiday red or signal state by colour alone.
- Don't play entrance motion on first-paint content, or let numbers jump while they count (size Anton numbers from their final text).
- Don't go below 11px type.
Components (13): The Receipt (ruler, ledger, stamp), The Day Card, Buttons, Navigation, Motion, Primary Button, Secondary Button, Text Input, Checkbox, Header Bar, Result Card, Slip, Calendar Day Tiles
Map: src/app/Phrases.tsx
Full: .impeccable/design-full.md (read a section when you need its detail)
