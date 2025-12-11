# Design Guidelines: Professional Hotel Valuation Calculator

## Design Approach

**Selected Approach:** Design System with Premium Refinement

Drawing inspiration from professional financial tools and modern SaaS applications (Stripe's clarity, Linear's sophistication, modern fintech apps), emphasizing precision, trust, and elegant simplicity. This is a utility-focused tool requiring clear information hierarchy and professional polish.

## Core Design Principles

1. **Professional Precision:** Every element conveys trust and accuracy
2. **Clarity Over Decoration:** Clean, uncluttered interface prioritizing usability
3. **Sophisticated Simplicity:** Premium aesthetic without visual noise
4. **Instant Feedback:** Real-time calculations and smooth interactions

## Typography

**Font Family:**
- Primary: Inter or Manrope (via Google Fonts CDN)
- Fallback: system-ui, sans-serif

**Hierarchy:**
- Page Title (H1): text-3xl md:text-4xl, font-bold
- Section Headers: text-xl md:text-2xl, font-semibold
- Labels: text-sm font-medium
- Input Values: text-base font-normal
- Result Labels: text-lg font-semibold
- Result Values: text-4xl md:text-5xl font-bold

## Layout System

**Spacing Primitives:** Tailwind units of 2, 4, 6, 8, 12, 16, 24
- Tight spacing: p-2, gap-2 (within components)
- Standard spacing: p-4, p-6, gap-4 (between elements)
- Section spacing: p-8, p-12, py-16 (major sections)
- Large spacing: p-16, p-24 (page margins on desktop)

**Container Structure:**
- Maximum width: max-w-4xl
- Centered layout with generous padding
- Single column layout for calculator
- Responsive: Full width mobile (px-4), contained desktop (px-8)

## Component Library

### Main Calculator Card
- Large, centered card with subtle shadow and border
- Rounded corners: rounded-2xl
- Padding: p-8 md:p-12
- Background: Solid with very subtle texture/gradient overlay
- Shadow: Soft, elevated (shadow-xl)

### Input Groups
- Label above input pattern
- Clear visual separation between groups
- Spacing: gap-6 between groups
- Labels: Small caps or bold, text-sm
- Helper text: text-xs, muted

### Number Inputs
- Height: h-12
- Rounded: rounded-lg
- Border: 2px solid
- Padding: px-4
- Font size: text-base
- Right-aligned for numbers
- Clear focus states with ring

### Range Sliders (Kar Oranı & İndirgeme Oranı)
- Custom styled track and thumb
- Track height: h-2
- Thumb: Large, circular (w-5 h-5), with shadow
- Active track fill indicating current value
- Value display: Large, bold percentage next to slider
- Min/max labels on either end
- Smooth transitions on interaction

### Exchange Rate Display
- Prominent card/badge showing live rate
- Auto-refresh indicator (subtle pulse/icon)
- EUR/TL pairing clearly labeled
- Timestamp of last update
- Positioned near TL result or top of calculator

### Results Section
- Two large result cards side by side (EUR | TL)
- Each result in its own container with subtle distinction
- Currency symbol + formatted number
- Very large, bold typography (text-4xl md:text-5xl)
- Label above value
- Update with smooth animation on calculation change

### Calculate Button (if needed)
- Full width or prominent centered placement
- Height: h-14
- Rounded: rounded-lg
- Bold text: font-semibold, text-base
- Smooth transitions
- Or implement auto-calculation on input change

### Validation Messages
- Inline below relevant input
- Icon + text combination
- Smooth slide-in animation
- Clear but not aggressive

## Interaction Patterns

**Real-time Calculation:**
- Calculate on every input change (debounced if needed)
- Smooth number transitions for results
- Loading state during API fetch for exchange rate

**Slider Interactions:**
- Immediate visual feedback
- Current value displayed prominently
- Smooth dragging experience
- Keyboard navigation support (arrow keys)

**Input Focus States:**
- Clear focus ring
- Subtle scale or border transition
- Accessible contrast

## Responsive Behavior

**Mobile (base to md):**
- Stack all inputs vertically
- Full width inputs and sliders
- Results stack vertically
- Padding: px-4, py-8
- Reduced font sizes slightly

**Desktop (md+):**
- Results side by side
- Increased white space
- Larger typography for impact
- Padding: px-8 md:px-12

## Visual Enhancement

**Subtle Sophistication:**
- Very subtle gradient backgrounds on cards (barely perceptible)
- Soft shadows for depth
- Border accents on key elements
- Smooth micro-animations (100-200ms transitions)
- Professional polish without distraction

**No Images Required:** This is a calculator tool - focus on clean UI, clear typography, and functional elegance rather than decorative imagery

## Accessibility

- All inputs labeled properly
- ARIA attributes for sliders
- Keyboard navigation throughout
- Clear focus indicators
- Sufficient contrast ratios
- Error messages clearly associated with inputs

## Key Layout Sections

1. **Header:** Application title, subtle branding
2. **Live Exchange Rate Display:** Prominent, auto-updating
3. **Input Section:** All calculator inputs in logical groups
4. **Results Section:** Large, prominent EUR and TL values
5. **Footer:** Minimal - perhaps last updated timestamp or brief info

**Overall Aesthetic:** Premium financial calculator - clean, trustworthy, sophisticated, instantly usable. Think modern banking app meets professional SaaS tool.