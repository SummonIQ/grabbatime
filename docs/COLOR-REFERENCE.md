# GrabbaTime Color Reference Card

Quick reference for all brand colors used in GrabbaTime.

## Primary Brand Colors

### Pink Primary
- **Hex**: `#ec4899`
- **HSL**: `hsl(330, 81%, 60%)`
- **RGB**: `rgb(236, 72, 153)`
- **Tailwind**: `pink-500`
- **Usage**: Primary CTAs, links, active states

### Purple Primary
- **Hex**: `#a855f7`
- **HSL**: `hsl(271, 91%, 65%)`
- **RGB**: `rgb(168, 85, 247)`
- **Tailwind**: `purple-500`
- **Usage**: Secondary accents, gradient endings

### Pink Dark
- **Hex**: `#be185d`
- **HSL**: `hsl(332, 80%, 42%)`
- **RGB**: `rgb(190, 24, 93)`
- **Tailwind**: `pink-700`
- **Usage**: Hover states, borders, dark mode

### Purple Dark
- **Hex**: `#7e22ce`
- **HSL**: `hsl(273, 75%, 47%)`
- **RGB**: `rgb(126, 34, 206)`
- **Tailwind**: `purple-700`
- **Usage**: Depth, contrast, dark mode

## Accent Colors

### Blue Accent
- **Hex**: `#3b82f6`
- **HSL**: `hsl(217, 91%, 60%)`
- **RGB**: `rgb(59, 130, 246)`
- **Tailwind**: `blue-500`
- **Usage**: Clock, calendar, informational UI

### Blue Violet
- **Hex**: `#8b5cf6`
- **HSL**: `hsl(258, 90%, 66%)`
- **RGB**: `rgb(139, 92, 246)`
- **Tailwind**: `violet-500`
- **Usage**: Secondary accents, transitions

## Semantic Colors

### Success Green
- **Hex**: `#10b981`
- **HSL**: `hsl(160, 84%, 39%)`
- **RGB**: `rgb(16, 185, 129)`
- **Tailwind**: `green-500`
- **Usage**: Success messages, confirmations

### Warning Amber
- **Hex**: `#f59e0b`
- **HSL**: `hsl(38, 92%, 50%)`
- **RGB**: `rgb(245, 158, 11)`
- **Tailwind**: `amber-500`
- **Usage**: Warnings, pending states

### Error Red
- **Hex**: `#ef4444`
- **HSL**: `hsl(0, 84%, 60%)`
- **RGB**: `rgb(239, 68, 68)`
- **Tailwind**: `red-500`
- **Usage**: Errors, cancellations

### Info Cyan
- **Hex**: `#06b6d4`
- **HSL**: `hsl(188, 96%, 43%)`
- **RGB**: `rgb(6, 182, 212)`
- **Tailwind**: `cyan-500`
- **Usage**: Information, tips

## Gradients

### Primary Gradient
```css
background: linear-gradient(to right, #ec4899, #a855f7, #3b82f6);
```
**Tailwind**: `bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500`

### Hero Gradient
```css
background: linear-gradient(to br, #ec4899, #a855f7);
```
**Tailwind**: `bg-gradient-to-br from-pink-500 to-purple-600`

### Subtle Background
```css
background: linear-gradient(to br, rgba(236, 72, 153, 0.1), rgba(168, 85, 247, 0.1));
```
**Tailwind**: `bg-gradient-to-br from-pink-50 to-purple-50 dark:from-pink-950/20 dark:to-purple-950/20`

## CSS Custom Properties

```css
:root {
  /* Brand Colors */
  --pink-primary: #ec4899;
  --purple-primary: #a855f7;
  --blue-accent: #3b82f6;
  
  /* Semantic */
  --success: #10b981;
  --warning: #f59e0b;
  --error: #ef4444;
  --info: #06b6d4;
}
```

## React/JSX Usage

```jsx
// Inline styles
<div style={{ backgroundColor: '#ec4899' }} />

// Tailwind classes
<div className="bg-pink-500 text-white" />

// Gradient
<div className="bg-gradient-to-r from-pink-500 to-purple-600" />

// Text colors
<h1 className="text-pink-600 dark:text-pink-400">GrabbaTime</h1>
```

## Design Tool Values (Figma, Sketch)

### Pink Primary
- **Figma**: `#EC4899`
- **RGB Values**: R:236, G:72, B:153
- **HSB**: H:330°, S:69%, B:93%

### Purple Primary
- **Figma**: `#A855F7`
- **RGB Values**: R:168, G:85, B:247
- **HSB**: H:271°, S:66%, B:97%

## Accessibility Guidelines

| Combination | Contrast Ratio | WCAG Level |
|-------------|----------------|------------|
| Pink on White | 3.96:1 | AA Large Text |
| Purple on White | 4.84:1 | AA Large Text |
| Blue on White | 4.56:1 | AA Large Text |
| White on Pink | 5.30:1 | AA |
| White on Purple | 4.34:1 | AA Large Text |
| White on Blue | 4.61:1 | AA Large Text |

**Note**: Always test color combinations for sufficient contrast, especially for body text.

## Quick Copy-Paste

```css
/* All brand colors */
#ec4899 /* Pink Primary */
#a855f7 /* Purple Primary */
#3b82f6 /* Blue Accent */
#be185d /* Pink Dark */
#7e22ce /* Purple Dark */
#8b5cf6 /* Blue Violet */

/* Semantic */
#10b981 /* Success */
#f59e0b /* Warning */
#ef4444 /* Error */
#06b6d4 /* Info */
```
