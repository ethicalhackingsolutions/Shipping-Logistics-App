# Shipping Logistics App Design Guidelines

## Design Approach
**Design System Approach**: Apple HIG + Material Design Hybrid

Utility-focused logistics application requiring efficiency and clarity. Combines Apple's typography refinement and minimalist aesthetic with Material Design's data display patterns and component structure. Two distinct interfaces share core design language but optimize for different use cases.

## Core Design Elements

### Typography
- **Primary Font**: SF Pro Display via CDN (fallback: -apple-system, system-ui, "Segoe UI")
- **Dashboard Headers**: text-3xl to text-4xl, font-bold
- **Section Headers**: text-xl to text-2xl, font-semibold
- **Card Titles**: text-lg, font-semibold
- **Body/Data**: text-sm to text-base, font-normal
- **Labels/Meta**: text-xs to text-sm, font-medium
- **Numbers/Metrics**: text-2xl to text-3xl, font-bold (tabular-nums for alignment)

### Layout System
**Spacing Primitives**: Tailwind units of 2, 4, 6, and 8
- Page padding: p-6 to p-8
- Card padding: p-4 to p-6
- Grid gaps: gap-4 to gap-6
- Section spacing: space-y-6 to space-y-8
- Component margins: mb-4, mt-6, mx-4

**Container Strategy**:
- Full-width dashboard: w-full with max-w-7xl mx-auto
- Sidebar: Fixed width 256px (w-64) on desktop, collapsible on mobile
- Content area: flex-1 with responsive padding
- Driver mobile: w-full, no max-width constraint

## Component Library

### Admin Dashboard Components

**Top Navigation Bar**:
- Height: h-16
- Full-width with shadow-sm
- Contains: Logo (left), search bar (center), profile/notifications (right)
- Sticky positioning: sticky top-0 z-50

**Sidebar Navigation**:
- Desktop: Fixed w-64, full height
- Mobile: Slide-over drawer
- Items: p-3, rounded-lg, hover state
- Active state: Distinct background treatment
- Icons: 20px (w-5 h-5) from Heroicons
- Sections: Dashboard, Orders, Packages, Drivers, Analytics, Settings

**Stats Cards Grid**:
- Grid: grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6
- Card: rounded-xl, p-6, shadow-sm
- Content: Icon (top-left), metric number (large, bold), label (small), trend indicator
- Height: min-h-[120px]

**Data Table**:
- Rounded container: rounded-xl, overflow-hidden
- Header row: Sticky, medium weight text, subtle background
- Data rows: hover state, border-b between rows
- Row height: h-16 for scanability
- Columns: Status badge, Order ID, Customer, Destination, Driver, Actions
- Pagination: Bottom-right with page numbers and next/prev
- Search/Filters: Top-left, inline with table header

**Order Cards** (Alternative to table):
- Grid: grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4
- Card: rounded-lg, p-4, shadow-sm, border-l-4 (status indicator)
- Structure: Header (ID + status badge), Details grid (2 columns), Action buttons

**Status Badges**:
- Pill shape: rounded-full, px-3, py-1, text-xs, font-medium
- States: Pending, In Transit, Delivered, Cancelled
- Icons: 12px leading icon

**Action Buttons**:
- Primary: h-10, px-4, rounded-lg, font-medium, text-sm
- Secondary: h-10, px-4, rounded-lg, border, font-medium
- Icon-only: w-10, h-10, rounded-lg, centered icon
- Group: flex gap-2

### Driver Interface Components

**Map Container**:
- Full-width, height: 40vh to 50vh on mobile, 60vh on tablet
- Rounded-b-2xl (if top of screen) or rounded-xl (if embedded)
- Uses Mapbox GL JS or Google Maps API
- Controls: Zoom, center, layer toggle overlays

**Pickup List**:
- Scrollable container: max-h-[50vh], overflow-y-auto
- Card-based: rounded-xl, p-4, mb-3, shadow-sm
- Expandable: Tap to show full details
- Structure: Address (bold), time window, package count, distance, expand icon
- Reorderable: Drag handles for route optimization

**Route Header**:
- Sticky: sticky top-0
- Contains: Total stops, estimated time, total distance, optimize button
- Height: h-20, px-6
- Metrics displayed horizontally with dividers

**Delivery Action Sheet** (Bottom sheet):
- Slides up from bottom
- Contains: Photo capture, signature pad, delivery notes, confirm/problem buttons
- Rounded-t-3xl, shadow-2xl
- Height: Auto-adjusts to content

**Quick Stats Bar** (Driver):
- Fixed top or bottom bar
- Shows: Deliveries today, pending pickups, completed
- Icon + number pairs, evenly spaced

### Modal/Overlay Patterns
- Modal: max-w-2xl, rounded-2xl, p-6 to p-8, centered
- Side panel: w-96, slide-in from right, shadow-2xl
- Toast notifications: Fixed top-right, rounded-lg, slide-in animation

### Forms
- Input height: h-11 to h-12
- Border-radius: rounded-lg
- Label: text-sm, font-medium, mb-2
- Focus: ring-4, ring-opacity-10
- Select dropdowns: Custom styled with chevron icon
- Date/time pickers: Native inputs styled consistently

## Page Structures

### Admin Dashboard Layout
```
[Top Nav - h-16, sticky]
[Sidebar - w-64, fixed] | [Main Content - flex-1, p-6]
                          ├─ Page Header (title + actions)
                          ├─ Stats Grid (4 cards)
                          ├─ Filters Bar
                          └─ Data Table / Order Cards
```

### Driver Mobile Layout
```
[Route Header - sticky top]
[Map View - 40vh]
[Pickup List - scrollable]
  ├─ Next Stop Card (highlighted)
  ├─ Upcoming Stops
  └─ Completed (collapsed)
[Action Button - sticky bottom]
```

## Navigation Patterns
- **Admin**: Persistent sidebar (desktop), hamburger menu (mobile)
- **Driver**: Bottom tab bar (Map, List, History, Profile) on mobile
- **Breadcrumbs**: Show on detail pages (Orders > #12345 > Details)

## Data Visualization
- **Charts**: Use Chart.js via CDN for analytics
- **Progress bars**: Rounded-full, h-2, relative width
- **Mini sparklines**: In stat cards for trend indication

## Accessibility
- ARIA labels on all interactive elements
- Keyboard shortcuts for common actions (documented in help)
- High contrast ratios for all text
- Focus indicators: 2px solid outline with offset
- Screen reader announcements for status changes

## Icons
**Heroicons** (via CDN, outline style for nav/actions, solid for status):
- Navigation: home, truck, package, chart-bar, cog
- Actions: pencil, trash, eye, map-pin, check-circle
- Status: clock, arrow-path, check-badge, x-circle
- Size: 20px (w-5 h-5) for UI, 24px (w-6 h-6) for emphasized areas

## Images
**No hero image required** - This is a productivity application focused on data and functionality. 

**Operational Images**:
- Package photos: In delivery cards, rounded-lg, aspect-video or square
- Proof of delivery: Modal view, max-w-full, rounded-lg
- Driver avatars: Circle, w-10 h-10 in listings, w-16 h-16 in profiles
- Empty states: Simple illustrations (use via CDN from undraw.co)

## Responsive Behavior
- **Desktop (lg:)**: Full sidebar, multi-column layouts, expanded cards
- **Tablet (md:)**: Collapsible sidebar, 2-column grids, compact spacing
- **Mobile (base)**: Single column, bottom navigation, full-width cards, larger touch targets (min-h-12)

## Animations
**Minimal, purposeful motion**:
- Transitions: 150ms ease for hover states
- Slide-in drawers: 200ms ease-out
- Loading states: Subtle pulse on skeleton screens
- No decorative animations