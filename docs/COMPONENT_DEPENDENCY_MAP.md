# Component Dependency Map

*Visual representation of component relationships and data flow*

## 🏗️ Application Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    RootLayout (app/layout.tsx)              │
├─────────────────────────────────────────────────────────────┤
│  ThemeProvider  │  AuthProvider  │  GlobalNavigation  │  Footer  │
└─────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────┐
│                        Page Content                         │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │   Homepage  │  │   Venues    │  │  Dashboard  │   ...   │
│  └─────────────┘  └─────────────┘  └─────────────┘         │
└─────────────────────────────────────────────────────────────┘
```

## 🔗 Component Dependency Tree

### **Global Components**
```
GlobalNavigation
├── ClientAuthButton
│   ├── Button (ui)
│   ├── DropdownMenu (ui)
│   └── LogoutButton
├── ThemeSwitcher
│   ├── Button (ui)
│   └── DropdownMenu (ui)
└── MobileMenu (responsive)

Footer
└── Link (Next.js)
```

### **Authentication System**
```
AuthProvider (Context)
├── getCurrentUser() (server utility)
├── createClient() (Supabase)
└── Auth State Management

LoginForm
├── Button (ui)
├── Input (ui)
├── Label (ui)
└── signInWithEmailAction()

SignUpForm
├── Button (ui)
├── Input (ui)
├── Label (ui)
└── signUpWithEmailAction()

ProtectedRoute
├── getCurrentUser() (server utility)
├── isOwner() (server utility)
└── redirect() (Next.js)
```

### **Venue Management**
```
VenueListingPage
├── VenueSearchClient
│   ├── Input (ui)
│   ├── Button (ui)
│   ├── VenueCard[]
│   └── EmptyState
└── VenueListSkeleton

VenueDetailPage
├── VenueDetailClient
│   ├── Card (ui)
│   ├── Button (ui)
│   ├── Badge (ui)
│   └── Separator (ui)
└── ProtectedRoute

VenueCard
├── Card (ui)
├── Badge (ui)
├── Button (ui)
└── Link (Next.js)

VenueEditForm
├── Input (ui)
├── Textarea (ui)
├── Checkbox (ui)
├── Button (ui)
└── createVenueSchema (Zod)
```

### **Booking System**
```
BookingPage
├── BookingPageClient
│   ├── TimeSlotPicker
│   └── BookingForm
├── ProtectedRoute
└── PageContainer

BookingForm
├── Card (ui)
├── Input (ui)
├── Label (ui)
├── Textarea (ui)
├── Button (ui)
└── createBookingAction()

TimeSlotPicker
├── Card (ui)
├── Badge (ui)
└── Availability Logic

BookingList (User)
├── BookingListClient
│   ├── BookingsSummary
│   ├── BookingFilters (shared)
│   ├── BookingCard[]
│   └── EmptyState
└── BookingListSkeleton (shared)

OwnerBookingList
├── BookingApprovalCard[]
├── BookingFilters (shared)
├── BookingDetailModal
└── BookingListSkeleton (shared)
```

### **Dashboard System**
```
DashboardPage
├── QuickActionButtons
├── VenueOverviewCards
├── BookingSummaryWidgets
└── PageContainer

VenueOverviewCards
├── Card (ui)
└── Button (ui)

BookingSummaryWidgets
├── Card (ui)
├── Badge (ui)
└── Button (ui)

QuickActionButtons
├── Card (ui)
├── Button (ui)
└── Badge (ui)
```

### **Shared Components**
```
BookingListSkeleton (shared)
├── Card (ui)
└── Skeleton (ui)
└── Variants: 'user' | 'owner'

BookingFilters (shared)
├── Select (ui)
├── Filter (lucide)
└── Variants: 'user' | 'owner'

EmptyState (shared)
├── Button (ui)
├── Card (ui)
└── Icon (lucide)

PageContainer
├── Standard Layout Wrapper
└── Responsive Container

Breadcrumbs
├── Link (Next.js)
└── ChevronRight (lucide)
```

## 📊 Data Flow Architecture

### **Authentication Flow**
```
User Action → Client Component → Server Action → Supabase Auth → Database → Context Update → UI Update
```

### **Venue Creation Flow**
```
Owner → VenueEditForm → createVenueAction() → Supabase → Database → Role Promotion → Dashboard Refresh
```

### **Booking Flow**
```
Organizer → VenueDetail → BookingForm → createBookingAction() → Database → Owner Notification → Real-time Update
```

### **Dashboard Data Flow**
```
DashboardPage → getDashboardDataAction() → Supabase Queries → Data Aggregation → Component Rendering
```

## 🔄 Component Lifecycle

### **Server Components** (Default)
```
Page Load → Server Execution → Data Fetching → HTML Generation → Hydration
```

### **Client Components** (`"use client"`)
```
Page Load → Client Hydration → State Initialization → Event Handlers → Re-renders
```

### **Server Actions**
```
Form Submit → Server Action → Validation → Database Operation → Response → Client Update
```

## 🎨 UI Component Hierarchy

### **Base Layer** (shadcn/ui)
```
Button, Card, Input, Select, Dialog, Badge, Skeleton, Separator, Alert, Checkbox, Textarea, Label
```

### **Composite Layer** (Custom Components)
```
EmptyState, LoadingSpinner, PageContainer, Breadcrumbs, ProtectedRoute
```

### **Feature Layer** (Business Logic)
```
VenueCard, BookingCard, VenueEditForm, BookingForm, Dashboard Widgets
```

### **Page Layer** (Route Components)
```
HomePage, VenueListingPage, VenueDetailPage, DashboardPage, BookingPage
```

## 🔗 Import Dependencies

### **External Dependencies**
```typescript
// React & Next.js
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { redirect } from 'next/navigation'

// UI Components
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

// Supabase
import { createClient } from '@/lib/supabase/server'

// Utilities
import { getCurrentUser } from '@/lib/server-user-utils'
import { cn } from '@/lib/utils'

// Icons
import { Calendar, MapPin, Users } from 'lucide-react'
```

### **Internal Dependencies**
```typescript
// Server Actions
import { createVenueAction } from '@/app/actions/venue-actions'
import { createBookingAction } from '@/app/actions/booking-actions'

// Shared Components
import { BookingFilters } from '@/components/shared/booking-filters'
import { BookingListSkeleton } from '@/components/shared/booking-list-skeleton'

// Feature Components
import { VenueCard } from '@/app/venues/components/venue-card'
import { BookingCard } from '@/app/bookings/components/booking-card'
```

## 📱 Responsive Design Structure

### **Mobile-First Approach**
```
Base Styles (Mobile) → sm: → md: → lg: → xl:
```

### **Component Responsiveness**
```
GlobalNavigation
├── Desktop: Full Navigation
└── Mobile: Hamburger Menu

BookingList
├── Mobile: Single Column
├── Tablet: Two Columns  
└── Desktop: Single Column (Wide Cards)

Dashboard
├── Mobile: Stacked Cards
├── Tablet: Grid Layout
└── Desktop: Sidebar + Main Content
```

## 🎯 Performance Considerations

### **Code Splitting**
- Route-based automatic splitting
- Dynamic imports for heavy components
- Server/Client component boundaries

### **Bundle Optimization**
- Shared component consolidation
- Tree shaking for unused code
- Minimal client-side JavaScript

### **Caching Strategy**
- Server Component caching
- Supabase query caching
- Image optimization

---

*This dependency map helps understand component relationships and data flow patterns in the application.*
