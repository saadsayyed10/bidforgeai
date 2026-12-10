---
name: Sovereign Procurement Protocol
colors:
  surface: '#131313'
  surface-dim: '#131313'
  surface-bright: '#3a3939'
  surface-container-lowest: '#0e0e0e'
  surface-container-low: '#1c1b1b'
  surface-container: '#201f1f'
  surface-container-high: '#2a2a2a'
  surface-container-highest: '#353534'
  on-surface: '#e5e2e1'
  on-surface-variant: '#c4c7c8'
  inverse-surface: '#e5e2e1'
  inverse-on-surface: '#313030'
  outline: '#8e9192'
  outline-variant: '#444748'
  surface-tint: '#c6c6c7'
  primary: '#ffffff'
  on-primary: '#2f3131'
  primary-container: '#e2e2e2'
  on-primary-container: '#636565'
  inverse-primary: '#5d5f5f'
  secondary: '#c6c6c9'
  on-secondary: '#2f3033'
  secondary-container: '#4a4b4e'
  on-secondary-container: '#bbbbbe'
  tertiary: '#ffffff'
  on-tertiary: '#2f3038'
  tertiary-container: '#e3e1ec'
  on-tertiary-container: '#63646c'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#e2e2e2'
  primary-fixed-dim: '#c6c6c7'
  on-primary-fixed: '#1a1c1c'
  on-primary-fixed-variant: '#454747'
  secondary-fixed: '#e2e2e5'
  secondary-fixed-dim: '#c6c6c9'
  on-secondary-fixed: '#1a1c1e'
  on-secondary-fixed-variant: '#454749'
  tertiary-fixed: '#e3e1ec'
  tertiary-fixed-dim: '#c6c5cf'
  on-tertiary-fixed: '#1a1b22'
  on-tertiary-fixed-variant: '#46464e'
  background: '#131313'
  on-background: '#e5e2e1'
  surface-variant: '#353534'
typography:
  display:
    fontFamily: Geist
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 38px
    letterSpacing: -0.03em
  headline-lg:
    fontFamily: Geist
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 30px
    letterSpacing: -0.02em
  headline-sm:
    fontFamily: Geist
    fontSize: 18px
    fontWeight: '500'
    lineHeight: 24px
    letterSpacing: -0.01em
  body-lg:
    fontFamily: Geist
    fontSize: 15px
    fontWeight: '400'
    lineHeight: 22px
    letterSpacing: 0em
  body-sm:
    fontFamily: Geist
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
    letterSpacing: 0em
  label-mono-lg:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.04em
  label-mono-sm:
    fontFamily: JetBrains Mono
    fontSize: 10px
    fontWeight: '500'
    lineHeight: 14px
    letterSpacing: 0.06em
  data-metric:
    fontFamily: JetBrains Mono
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 24px
    letterSpacing: -0.02em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  gutter: 0.75rem
  margin: 1rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 0.75rem
  space-lg: 1rem
  space-xl: 1.5rem
---

## Brand & Style

This design system delivers an austere, mission-critical operational interface engineered for high-stakes GovTech procurement workflows. It rejects decorative embellishments in favor of pure utilitarian efficiency, architectural clarity, and extreme typographic precision.

- **Brand Personality**: Authoritative, discreet, unyielding, and sovereign.
- **Target Audience**: Federal procurement officers, compliance directors, technical auditors, and high-clearance defense/civil administrators managing high-value acquisition portfolios.
- **Aesthetic Direction**: Minimalist High-Contrast Monochrome. The visual grammar relies on structured tabular tension, hairline dividers, pure light-and-dark separation, and condensed technical typography that evokes high-level audit instruments and institutional terminals.

## Colors

The palette operates strictly within an uncompromising neutral spectrum. Hierarchy is driven by surface luminances and line contrasts rather than hue variation.

- **Primary Canvas & Base Layers**: `#000000` (Pitch Black) anchors the primary backdrops, establishing a low-light, high-focus environment. `#111111` acts as the elevated panel baseline, with `#1F1F1F` providing contrast for sub-containers, active rows, and interactive surfaces.
- **Content & Accents**: `#FFFFFF` provides unyielding contrast for primary titles, critical metrics, and active states. `#E4E4E7` handles secondary values and structured inputs.
- **Muted Data & Hairlines**: `#71717A` serves as the tertiary label tone, timestamps, inactive borders, and structural guides. `#F4F4F5` is reserved strictly for high-visibility inverted elements, badges, and stark primary interactive triggers.

## Typography

The type system pairs the hyper-clean, utilitarian geometry of **Geist** for structural readability with the uncompromising mechanical precision of **JetBrains Mono** for audit metrics, telemetry, and identification strings.

- **Primary Reading Rhythm**: All document bodies, contract summaries, and vendor names use Geist at regular weights to minimize visual fatigue in dense data views.
- **Auditing & Categorization**: Contract IDs, AI confidence ratings, FAR/DFARS clause citations, timestamps, and stage pills strictly employ JetBrains Mono in uppercase with tabular figures enabled.

## Layout & Spacing

Designed for mobile handheld auditing and operational field oversight, the layout adopts a compact, dense rhythm that maximizes visible intelligence per screen without cognitive collision.

- **Mobile Canvas**: A 4-column fluid mobile grid anchored by a `1rem` outer canvas margin and `0.75rem` gutters. Vertical flow follows a compact 4px baseline (`0.25rem` intervals).
- **Density Policy**: Components utilize compressed vertical paddings (`space-xs` and `space-sm`) to allow concurrent inspection of procurement stage, contract value, risk scoring, and authorization controls within standard viewports.
- **Section Dividers**: Full-bleed `1px` structural borders partition content clusters; whitespace is deliberate, tight, and consistent rather than expansive.

## Elevation & Depth

This system intentionally eliminates blurred shadows, skeuomorphic shading, and diffuse drop-shadows. Elevation is rendered entirely through distinct planar luminosity and razor-sharp border definition.

- **Hairline Framing**: Depth is established via a universal `1px solid` border using `#1F1F1F` on pitch backdrops and `#71717A` for focused or active partitions (in light contexts: `#E4E4E7`).
- **Surface Layering**: 
  - Base viewport: `#000000`.
  - Secondary containers (Cards, Modals, Action Drawers): `#111111` bounded by a crisp `#1F1F1F` rim.
  - Active selection / In-press feedback: Surface fill transitions to `#1F1F1F` with a border highlight of `#71717A`.
- **Modals & Overlays**: Modals use an opaque `#000000` backing scrim with 85% opacity, bounded by a sharp `1px solid #71717A` container edge.

## Shapes

The design language balances structural rectangular containers with precision functional capsules.

- **Containers & Controls**: Cards, table rows, structural dividers, and text fields enforce a disciplined `0.25rem` (soft) corner profile to preserve a rigorous, document-centric aesthetic.
- **Stage Pills & Indicators**: Workflow states (Open, Triage, Finalizing, Closed) and micro data tags override standard container geometry with full pill contours (`rounded-full`) to immediately signal transient states and discrete categorical tags.

## Components

### Buttons & Trigger Controls
- **Primary Action**: Solid `#FFFFFF` fill with `#000000` bold typography (`Geist`, 13px, weight 600). Crisp 4px corners (`roundedness: 1`). No drop-shadows. On press: `#E4E4E7`.
- **Secondary Action**: `#111111` surface with a continuous `1px solid #1F1F1F` border, `#FFFFFF` text. On press: `#1F1F1F` fill with `#71717A` border.
- **Critical Action / Override**: Solid `#111111` surface framed by `1px dashed #71717A`, text in `#FFFFFF`.

### Stage Indicator Pills
- **Geometry**: Tight horizontal padding (`0.5rem`), micro vertical padding (`0.125rem`), full pill radius (`rounded-full`). All text in `JetBrains Mono` 10px uppercase.
- **Open**: Border `1px solid #FFFFFF`, text `#FFFFFF`, transparent background.
- **Triage**: Border `1px solid #71717A`, fill `#1F1F1F`, text `#E4E4E7`.
- **Finalizing**: Border `1px solid #E4E4E7`, fill `#E4E4E7`, text `#000000`.
- **Closed**: Border `1px solid #1F1F1F`, fill `#111111`, text `#71717A`.

### AI Confidence Indicators
- **Format**: High-density numerical display pairing raw percentage (`JetBrains Mono`, 12px) with an accompanying 4-segment micro-bar.
- **Segments**: 4 discrete rectangular ticks (6px x 2px each, separated by 2px gaps). 
  - Over 90% confidence: All 4 ticks filled solid `#FFFFFF`.
  - 70–89%: 3 ticks filled `#FFFFFF`, 1 tick `#1F1F1F`.
  - Low/Flagged: 1 tick `#FFFFFF`, remainder `#1F1F1F`.

### Input Fields & Search Bars
- **Surface**: `#000000` inset background with `1px solid #1F1F1F`. 
- **Typography**: `JetBrains Mono` 13px for values; `#71717A` placeholder text.
- **Focus State**: Border switches immediately to `1px solid #FFFFFF`. No glow or outline spread.

### Cards & Procurement Dossiers
- **Structure**: `#111111` background, enclosed within `1px solid #1F1F1F`. Padding standard is `0.75rem`.
- **Internal Partitioning**: Segmented metadata (Vendor CAGE Code, NAICS code, Contract Value, Risk Score) separated by crisp `1px solid #1F1F1F` internal grid lines.
- **Card Header**: Top bar includes uppercase contract ID in `JetBrains Mono` 11px left-aligned and the corresponding stage pill right-aligned.

### Selection Controls (Checkboxes & Radios)
- **Checkboxes**: 14x14px squares with `0.125rem` corners. Border `1px solid #71717A`, unchecked `#000000` fill. Checked state: `#FFFFFF` fill with an inverted pitch-black checkmark.
- **Radio Toggles**: 14x14px circles. Border `1px solid #71717A`. Selected state: `#FFFFFF` outer boundary with a centered solid `#FFFFFF` 6px core.