# GlobeTrotter UI System

A warm, editorial travel-planning interface designed to feel personal, calm, and practical. Use this system for authentication, dashboard, trips, itinerary, city search, budget, community, and profile screens.

## 1. Design Direction

- **Mood:** curious, grounded, optimistic, human
- **Visual language:** editorial travel journal meets modern planning tool
- **Density:** spacious for discovery, compact for planning tables and lists
- **Shape language:** mostly square edges with restrained rounding
- **Primary contrast:** dark ink navigation against warm paper surfaces
- **Accent behavior:** coral is reserved for actions, active states, and important highlights
- **Avoid:** purple gradients, generic dashboard cards, excessive rounded pills, noisy decoration, and competing accent colors

## 2. Color Palette

### Core Colors

| Token | Hex | Role |
|---|---|---|
| `ink` | `#18232A` | Primary dark surface, headings, navigation |
| `paper` | `#F7F4EE` | App background and light surfaces |
| `coral` | `#E86A4A` | Primary action, active tab, important highlight |
| `coral-dark` | `#C95338` | Hover and pressed action state |
| `sage` | `#77908E` | Secondary text, quiet controls, travel metadata |
| `sage-light` | `#B9C4C2` | Text and lines on dark surfaces |
| `mist` | `#D8D3C8` | Borders, separators, inactive outlines |
| `muted` | `#687573` | Descriptions, helper text, secondary information |

### Semantic Colors

| Purpose | Color | Usage |
|---|---|---|
| Success | `#4D7763` | Saved, completed, confirmed, under budget |
| Success surface | `#E5EFE8` | Success banners and subtle status backgrounds |
| Warning | `#B97A35` | Upcoming deadlines, estimated costs, attention needed |
| Warning surface | `#F5EBDD` | Non-blocking warnings |
| Error | `#BD4834` | Validation errors, failed requests, destructive feedback |
| Error surface | `#F6E5E0` | Error banners and inline validation |
| Info | `#477A8A` | Helpful system information and travel facts |
| Info surface | `#E5EFF2` | Informational callouts |

### Color Rules

- Use `ink` for the strongest visual anchor and readable headings.
- Use `paper` as the default page background, not pure white.
- Use `coral` only for actions and meaningful emphasis. Do not use it for large decorative areas.
- Use `sage` for secondary information, never for primary body text on `paper` when contrast is insufficient.
- Use semantic colors with their matching surface color for banners and status blocks.
- Text on `ink` must be `paper` or `sage-light`.
- Focus rings use `coral` with a 2px visible outline.

## 3. Typography

### Font Families

The project uses a deliberate two-family system:

- **Sans:** `Trebuchet MS`, `Segoe UI`, sans-serif
  - Navigation, labels, buttons, metadata, body copy
- **Serif:** `Georgia`, serif
  - Page titles, trip names, editorial statements, empty states

Use the existing Tailwind tokens:

```jsx
<h1 className="font-serif text-5xl text-ink">Plan something unforgettable.</h1>
<p className="font-sans text-sm text-muted">Your saved cities and upcoming trips.</p>
```

### Type Scale

| Name | Size / Line height | Weight | Use |
|---|---:|---:|---|
| Display | `clamp(42px, 5vw, 72px) / .98` | 500 | Auth statements, brand moments |
| Page title | `48px / 1.05` | 500 | Main page heading |
| Section title | `32px / 1.1` | 500 | Major page sections |
| Card title | `21px / 1.2` | 600 | Trip, city, activity titles |
| Body large | `18px / 1.5` | 400 | Introductory copy |
| Body | `15px / 1.6` | 400 | Default copy |
| Label | `12px / 1.3` | 700 | Form labels and metadata |
| Caption | `11px / 1.3` | 700 | Eyebrows, status labels, overlines |

### Typography Rules

- Keep letter spacing at `0` except uppercase overlines, which use `2px` to `2.4px`.
- Do not use display-sized type inside cards, tables, or sidebars.
- Use sentence case for buttons and navigation.
- Use italic serif text sparingly for emotional or editorial emphasis.
- Keep paragraphs between 45 and 75 characters per line where possible.

## 4. Spacing

Use a 4px base unit:

| Token | Value | Typical use |
|---|---:|---|
| `space-1` | `4px` | Icon-to-label gap |
| `space-2` | `8px` | Tight control padding |
| `space-3` | `12px` | Form and metadata gaps |
| `space-4` | `16px` | Default component padding |
| `space-5` | `20px` | Group spacing |
| `space-6` | `24px` | Card padding and section gaps |
| `space-8` | `32px` | Major component padding |
| `space-10` | `40px` | Page section spacing |
| `space-12` | `48px` | Large section spacing |
| `space-16` | `64px` | Page-level separation |
| `space-24` | `96px` | Editorial hero spacing |

Recommended page gutters:

- Desktop: `32px` minimum, up to `80px` in wide layouts
- Tablet: `24px`
- Mobile: `20px` to `28px`

## 5. Layout

### Breakpoints

| Name | Width | Behavior |
|---|---:|---|
| Mobile | `< 480px` | Single column, stacked forms, compact navigation |
| Tablet | `480px - 1023px` | Flexible two-column fields, simplified sidebars |
| Desktop | `>= 1024px` | Full navigation and multi-column planning layouts |
| Wide | `>= 1280px` | Wider content canvas, optional detail rail |

### Common Page Structures

**App shell**

- Fixed or sticky left navigation on desktop
- Bottom navigation or compact header on mobile
- Main content uses a constrained width of `1200px` to `1440px`
- Keep the primary action visible near the page title

**Planning page**

- Page heading and primary action
- Summary strip for dates, cities, budget, and status
- Main content column for stops or itinerary
- Optional right rail for budget, members, or quick actions

**Catalog page**

- Search and filters above the result list
- Results should support scanning and comparison
- Use real imagery for cities and activities
- Empty states should offer a useful next action

## 6. Shape, Borders, and Elevation

- Default radius: `0px` to `4px`
- Use `8px` only for modals or larger framed tools
- Avoid nested cards
- Use `1px solid mist` for standard borders
- Use coral only for active borders or focus states
- Prefer borders and spacing over heavy shadows
- Modal shadow: `0 20px 50px rgba(24, 35, 42, .16)`
- Hover shadow: `0 8px 20px rgba(24, 35, 42, .08)`

## 7. Components

### Buttons

**Primary**

```jsx
<button className="bg-coral px-5 py-4 text-left text-sm font-bold text-white hover:bg-coral-dark focus-visible:outline-2 focus-visible:outline-coral">
  Create trip <span className="float-right">→</span>
</button>
```

Use for one main action per section: Create trip, Save city, Add stop, Publish.

**Secondary**

- Background: transparent or `paper`
- Border: `mist`
- Text: `ink`
- Hover: `mist` surface

**Quiet / icon action**

- No surrounding text if a familiar icon communicates the action
- Provide an accessible label and tooltip
- Use for edit, delete, close, expand, filter, and more actions

**Destructive**

- Text and border: `error`
- Use only for delete, leave trip, or irreversible actions
- Require confirmation for deleting trips and accounts

### Inputs

- Label above the field, `12px`, bold, `#53615F`
- Border-bottom style for editorial forms
- Standard bordered fields may be used in dense search and filter areas
- Focus: coral border plus visible outline
- Placeholder: `#A5AEAA`
- Error: error text below input and error border
- Never rely on placeholder text as the only label

### Cards

Cards are for repeated objects only:

- Trip card
- City result
- Activity result
- Community post
- Expense row when displayed as a mobile list

Card recipe:

- Background: `paper` or `white`
- Border: `mist`
- Padding: `24px`
- Radius: `4px` maximum
- Title: serif `21px`
- Metadata: sans `12px`, sage
- One clear action area

### Status Badges

Use compact labels for trip status and permissions:

- Draft: mist background, ink text
- Upcoming: info surface, info text
- Ongoing: success surface, success text
- Completed: sage-light background, ink text
- Owner / Editor / Viewer: paper background with mist border

Badges are status indicators, not buttons. Avoid putting long text inside pills.

### Navigation

- Active navigation uses coral text or a coral marker, not a large filled pill.
- Keep labels short and predictable: Overview, My trips, Explore, Community, Profile.
- Desktop navigation may include a compact trip switcher.
- Mobile navigation should show no more than five primary destinations.

### Tables and Lists

- Use a strong heading row and mist dividers.
- Align numbers to the right.
- Use tabular figures for budget amounts.
- On mobile, convert tables to stacked rows with labels.
- Do not use zebra striping unless the list is very dense.

## 8. Imagery and Illustration

- Prefer real city, activity, and destination imagery.
- Images should show the destination or activity clearly, not just atmospheric scenery.
- Use consistent aspect ratios: `4 / 3` for cards and `16 / 9` for feature media.
- Use `object-fit: cover` with a subtle ink overlay only when text sits on the image.
- Do not use decorative blobs, random gradients, or generic stock travel collages.

## 9. Motion

Use motion to clarify state, not decorate every interaction:

- Page entrance: opacity plus `8px` upward movement, `300ms`
- List reveal: stagger by `40ms`, maximum six items
- Button hover: `150ms` background and position transition
- Modal: fade and scale from `.98` to `1`
- Respect `prefers-reduced-motion: reduce`

## 10. States

Every data-driven page should define:

- Loading state: quiet skeletons using mist and sage-light
- Empty state: short serif title, useful explanation, primary next action
- Error state: error message with retry action
- Permission state: explain that the user has viewer access and hide editing controls
- Success state: brief confirmation near the changed content

## 11. Accessibility

- Maintain at least WCAG AA contrast for normal text.
- Every input needs a visible label.
- Every icon-only button needs an accessible name.
- Never communicate status by color alone; pair it with text or an icon.
- Keep focus visible with coral outlines.
- Ensure all controls are keyboard reachable.
- Minimum touch target: `44px` by `44px`.
- Keep error messages near the field or action that caused them.

## 12. Product Page Recipes

### Dashboard

Ink sidebar, paper content area, coral primary action, trip cards, and a quiet upcoming itinerary summary. Keep it operational rather than marketing-like.

### Trip Detail

Large serif trip title, status badge, date range, cover image, stops timeline, members rail, and a persistent edit action for owners/editors.

### Itinerary

Use the API itinerary payload directly. Group by stop and day. Use coral for the current or selected day, sage for time and location metadata, and ink for activity names.

### Budget

Use paper background, ink totals, coral over-budget warning, semantic category colors, and simple bars or rows. Always render values from `GET /trips/:tripId/budget`.

### City and Activity Search

Search controls use bordered fields and compact filters. Results use real images, cost index, popularity, country, and save actions. Keep catalog pages bright and easy to scan.

### Community

Use a chronological feed with author identity, destination imagery, reaction counts, and restrained reaction controls. Keep the feed public-readable and make sign-in actions clear for interactions.

## 13. Tailwind Examples

```jsx
// Page surface
<div className="min-h-screen bg-paper text-ink">

// Editorial heading
<h1 className="font-serif text-4xl font-medium leading-tight text-ink">
  Your next escape
</h1>

// Supporting metadata
<p className="text-xs font-bold uppercase tracking-[2px] text-sage">
  12 days · 4 cities
</p>

// Semantic status
<span className="bg-[#E5EFE8] px-2 py-1 text-xs font-bold text-[#4D7763]">
  Under budget
</span>

// Secondary action
<button className="border border-mist bg-paper px-4 py-3 text-sm font-bold text-ink hover:bg-mist">
  Edit trip
</button>
```

## 14. Implementation Rule

When creating a new page, begin with the page recipe and semantic tokens above. Add a new color or component pattern only when an existing token cannot express the state clearly. Keep the interface recognizable as GlobeTrotter across every route.
