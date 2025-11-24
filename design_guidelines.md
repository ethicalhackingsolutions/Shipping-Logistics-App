# Apple Sign-Up Screen Design Guidelines

## Design Approach
**Reference-Based Approach**: Apple Human Interface Guidelines (HIG)

This is a focused, single-purpose authentication screen. Apple's sign-up interfaces prioritize clarity, minimalism, and effortless interaction. The design should feel native to Apple's ecosystem with clean typography, generous whitespace, and subtle depth.

## Core Design Elements

### Typography
- **Primary Font**: SF Pro Display (fallback: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto)
- **Heading**: Large, bold weight (text-4xl to text-5xl, font-bold) - "Sign in to continue"
- **Body Text**: Regular weight (text-base, font-normal) for labels and helper text
- **Input Text**: Medium weight (text-base, font-medium) for user-entered content
- **Link Text**: Medium weight (text-sm, font-medium) with subtle underline on hover

### Layout System
**Spacing Primitives**: Use Tailwind units of 2, 4, 6, and 8 consistently
- Container padding: p-6 or p-8
- Input field spacing: space-y-6
- Form sections: gap-4 or gap-6
- Button margins: mt-8

**Centered Container**:
- Max-width: max-w-md (448px)
- Horizontal centering: mx-auto
- Vertical centering: min-h-screen flex items-center justify-center
- Background: Clean, minimal single-tone surface

### Component Library

**Apple Logo**:
- Positioned at top-center
- Size: 48px (w-12 h-12)
- Margin-bottom: mb-8

**Form Container**:
- Single-column layout
- Rounded corners: rounded-2xl or rounded-3xl
- Subtle shadow: shadow-sm
- Inner padding: p-8 to p-12
- Clean background separation from page

**Input Fields**:
- Height: h-12 to h-14 (48-56px)
- Border-radius: rounded-lg
- Border: Subtle, thin border (border)
- Focus state: Prominent border emphasis (focus:ring-4, focus:ring-opacity-20)
- Padding: px-4 py-3
- Font-size: text-base
- Placeholder: Subtle, low-contrast text
- Label: Above input, text-sm font-medium, mb-2

**Primary Button** (Sign In):
- Full-width: w-full
- Height: h-12 to h-14
- Border-radius: rounded-lg
- Font-weight: font-semibold
- Text-size: text-base
- Apple's signature gradient effect
- No shadow - flat design
- Active state: Subtle scale transform (active:scale-[0.98])

**Secondary Links**:
- "Forgot Apple ID or password?"
- "Don't have an Apple ID? Create yours now"
- Text-size: text-sm
- Positioned below button with mt-6
- Centered alignment: text-center

**Divider** (Optional):
- Horizontal line with "or" text
- Subtle, thin stroke
- Margin: my-6

### Interaction Patterns

**Input Focus**:
- Clear visual feedback with ring effect
- Smooth transition (transition-all duration-200)
- No color change on background, just border/ring emphasis

**Button Interaction**:
- Hover: Subtle opacity change (hover:opacity-90)
- Active: Scale down slightly (active:scale-[0.98])
- Disabled: Reduced opacity (opacity-50 cursor-not-allowed)

**Form Validation**:
- Error state: Subtle border emphasis (not red background)
- Helper text below input: text-xs mt-1
- Success state: Minimal visual change

### Page Structure

```
[Centered Container - max-w-md]
  ├─ Apple Logo (top-center, mb-8)
  ├─ Heading "Sign in to continue" (text-4xl, font-bold, mb-2)
  ├─ Subheading (text-base, mb-8, subtle)
  ├─ Form Container (rounded-2xl, p-8)
  │   ├─ Email/Apple ID Input (mb-6)
  │   ├─ Password Input (mb-6)
  │   ├─ Sign In Button (w-full, h-12)
  │   ├─ Forgot Password Link (mt-6, text-center)
  │   └─ Create Account Link (mt-2, text-center)
  └─ Footer text (mt-8, text-xs, text-center)
```

### Accessibility
- Semantic HTML: Use `<form>`, `<input>`, `<label>`, `<button>`
- Label association: Explicit `for` and `id` attributes
- Keyboard navigation: Proper tab order
- ARIA labels where appropriate
- Focus visible states for all interactive elements

### Animations
**Minimal Motion**:
- Input transitions: 150ms ease
- Button transforms: 100ms ease
- No page load animations
- No decorative animations

## Images
**No images required** - Apple sign-up screens are purely typographic and form-focused with only the Apple logo as a graphic element.