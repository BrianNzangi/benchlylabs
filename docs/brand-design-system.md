# Benchly Labs Brand and Design System

Source of truth for brand colour, typography, surfaces, logos, and light/dark themes. New UI work should use these tokens rather than introducing new colours.

## Identity

- **Brand:** Benchly Labs
- **Domain:** benchlylabs.com
- **Tagline:** Tools for everyday digital work.
- **Personality:** modern, professional, trustworthy, approachable, task-focused.

## Official palette

| Token | Colour | Hex | Usage |
| --- | --- | --- | --- |
| Brand primary | Midnight Navy | `#172554` | Logo-adjacent surfaces, footer, strong emphasis, active chips |
| Brand secondary | Electric Blue | `#3B82F6` | Accents, icons, focus rings, active states |
| Brand accent | Warm Amber | `#F59E0B` | Decorative highlights only (e.g. step pills, short rules) |
| Background | Cloud White | `#F8FAFC` | App and page background |
| Surface | White | `#FFFFFF` | Cards, panels, menus, inputs |
| Border | Soft Slate | `#E2E8F0` | Borders, dividers |
| Text | Slate | `#334155` | Body text |
| Muted text | Muted Slate | `#64748B` | Secondary text and descriptions |
| Action | Blue 600 | `#2563EB` | Solid primary buttons (meets contrast with white text) |
| Action hover | Blue 700 | `#1D4ED8` | Primary button hover |

### Rules

1. Midnight Navy and Electric Blue carry the identity.
2. Electric Blue is the interactive family; solid buttons use Blue 600 for accessible white-text contrast.
3. Warm Amber is punctuation — never a primary action colour.
4. Cloud White is the default background; White is for elevated surfaces.
5. Do not introduce new brand colours without a functional reason.
6. Keep semantic success/warning/error colours semantic. Do not recolour them as brand colours.

## Semantic tokens

Defined in `resources/css/app.css`:

```css
--brand-primary: #172554;
--brand-secondary: #3B82F6;
--brand-accent: #F59E0B;

--background: #F8FAFC;
--surface: #FFFFFF;
--card: #FFFFFF;
--border: #E2E8F0;

--foreground: #334155;
--muted: #64748B;
--muted-foreground: #64748B;
--heading: #172554;
--link: #1D4ED8;

--primary: #3B82F6;
--primary-foreground: #FFFFFF;
--primary-hover: #2563EB;
--accent: #EFF6FF;
```

Use arbitrary-value utilities for brand tokens:

```tsx
<span className="bg-[var(--brand-primary)] text-white">…</span>
<span className="text-[var(--brand-secondary)]">…</span>
<span className="bg-[var(--brand-accent)] text-[var(--brand-primary)]">…</span>
```

Tailwind utility classes that resolve to CSS variables (`bg-white`, `text-slate-600`, `bg-slate-50`, `border-slate-200`, `text-blue-700`) are retheme-aware and preferred for ordinary surfaces and text. Avoid new hardcoded brand hex values in components.

### Tailwind alignment

Tailwind's default blue/slate scales already match the palette (`blue-950` is Midnight Navy, `slate-700` is body text, `slate-500` is muted, `slate-200` is Soft Slate). `slate-900` and `slate-950` are mapped to Midnight Navy for headings and strong emphasis in light mode.

## Typography

- **Typeface:** Hanken Grotesk (Google Fonts), weights 100–900.
- Keep the existing compact hierarchy. Do not add decorative or display fonts.
- Headings use `var(--heading)` when no explicit colour class is present.
- Body copy is 15–16px with comfortable line height; metadata and labels stay small and muted.

## Logo

- Full colour (light surfaces): `/brand/benchly-labs-logo.png`.
- Reversed (dark surfaces): `/brand/benchly-labs-logo-light.png`.
- Favicon: `/brand/benchly-labs-favicon.ico`.
- Minimum clear space: keep at least the height of the icon around the mark.
- Do not stretch, recolour, outline, or place the full-colour logo on a dark background without the reversed variant.
- Header and admin sidebar use `h-7`/`h-8`; footer uses the reversed variant on Midnight Navy.

## Radii, spacing, elevation

- Cards and panels: `rounded-xl` / `rounded-2xl`.
- Inputs and buttons: `rounded-lg`.
- Borders: 1px Soft Slate; avoid heavy shadows.
- Shadows are subtle (`shadow-xs`, `shadow-sm`, `shadow-md` on hover only).
- Keep layouts compact and task-focused; avoid oversized type, gradients, and decorative effects.

## Light and dark themes

- Light is the default. No automatic OS-based dark mode.
- Dark mode is opt-in through the header/admin theme toggle and stored in `localStorage` under `benchly-theme`.
- `app.blade.php` applies the stored theme before paint to avoid a flash.
- Dark tokens:

| Element | Value |
| --- | --- |
| Background | `#0F172A` |
| Surface | `#1E293B` |
| Primary text | `#F8FAFC` |
| Secondary text | `#CBD5E1` |
| Borders | `#334155` |
| Primary actions | `#3B82F6` (solid buttons keep Blue 600) |
| Accent | `#F59E0B` |

- Dark mode overrides Tailwind colour variables under `[data-theme="dark"]`, so existing `slate`/`blue`/semantic utilities adapt automatically.
- Use `dark:` utilities only where a variable override is not enough (for example swapping logo assets). The variant is wired to `data-theme="dark"`.
- `bg-white` is remapped to the dark surface; `text-white` remains white for contrast on coloured backgrounds.
- Test forms, dropdowns, dialogs, tables, charts, and disabled states in both themes.

## Using tokens in new components

1. Use `bg-[var(--background)]`, `bg-[var(--surface)]`, or the retheme-aware `bg-white`/`bg-slate-*` utilities.
2. Use `text-[var(--heading)]` or an existing heading class for titles; `text-slate-600` for body, `text-slate-500` for muted.
3. Primary button: rely on the shared `Button` default variant.
4. Accent: `var(--brand-accent)` for decorative elements only, with Midnight Navy text when text is needed.
5. Status colours: keep `emerald`, `amber`, `rose`, `red` for their semantic meaning.
6. Never add raw hex values for brand colours in a component; extend the tokens in `app.css` instead.

## Documentation index

Tickets and implementation records live in `tickets/`. This document supersedes any older palette references.
