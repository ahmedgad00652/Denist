# DentalPro UI Redesign System

## Design direction

A calm, premium healthcare SaaS workspace inspired by the supplied BookDento dashboard reference. The design preserves the existing DentalPro product name and adapts the reference to one physical clinic and one treating doctor who is also the owner.

## Information architecture

- Left navigation: Dashboard, Doctor Workspace, Patients, Appointments, Waiting List, Clinical Records, Patient Communication, Dental Chart, Treatment Plans, Finance, Daily Closing, Doctor Availability, and Settings.
- Main dashboard: four operational KPI cards, a seven-day appointment calendar, a single doctor/owner overview, upcoming appointments, and a clinic action card.
- No multi-dentist ranking, dentist marketplace, premium upsell, branches, or doctor selector. The single-doctor panel replaces the reference's Top Dentists card.
- The sidebar's clinic insight block replaces the reference's upgrade promotion with an operational follow-up shortcut.

## Tokens

| Token | Value | Use |
|---|---|---|
| Teal 950 | `#075b58` | Sidebar depth |
| Teal 900 | `#066963` | Sidebar and strong actions |
| Teal 800 | `#087a73` | Primary interaction and calendar selection |
| Teal 100 | `#dff4ef` | Soft selected/confirmed states |
| Orange | `#f36d28` | Main booking action |
| Canvas | `#f5f8f7` | Page background |
| Surface | `#ffffff` | Cards and calendar |
| Ink | `#1d3037` | Main text |
| Muted | `#829399` | Secondary labels |
| Border | `#e8efed` | Dividers and card borders |

Typography: DM Sans for body/UI text and Manrope for high-emphasis titles and metrics.

## Interaction and motion

- Motion is reserved for route/page transitions, card hover, button feedback, drag previews, and small state changes.
- Schedule drag-and-drop supports pointer, touch, and keyboard sensors.
- Dragging an appointment to a different day/hour calls the existing scheduling guard, which still blocks conflicts and doctor absence dates.
- Appointments are draggable; historical clinical timeline entries are intentionally not reorderable.
- `prefers-reduced-motion` reduces animations and transitions.
- Empty calendar cells reveal a quiet add affordance on hover/focus; mobile shows the selected day in a single-column calendar.

## Responsive targets

- Desktop: full seven-day calendar with single-doctor side rail.
- Tablet: calendar remains horizontally scrollable; side rail moves below the schedule when needed.
- Mobile: KPI cards become two columns, calendar collapses to the selected day, and side widgets stack vertically.

## Accessibility and data integrity

- All actions remain native buttons with visible focus inherited from the existing component system.
- Color is not the only status cue: labels accompany state dots and chips.
- Long labels use wrapping/ellipsis in constrained cards rather than fixed-height clipping.
- No hard-coded revenue trend percentages were added. KPI totals are derived from current clinic records.
- The calendar retains existing collision and absence validation. No clinical timeline entry can be dragged to alter medical history.

## Source inspiration

The workflow follows the open-source UI UX Pro Max guidance for generating a product-specific design system, prioritizing accessibility, responsive reflow, meaningful interaction states, and reduced-motion support: https://github.com/nextlevelbuilder/ui-ux-pro-max-skill
