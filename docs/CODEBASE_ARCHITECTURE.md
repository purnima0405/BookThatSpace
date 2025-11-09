# BookThatSpace - Codebase Architecture Documentation

*Comprehensive guide to the codebase structure, file usage, and component connections*  
*Last Updated: December 2024*

---

## 📋 Table of Contents

1. [Project Overview](#project-overview)
2. [Tech Stack & Languages](#tech-stack--languages)
3. [Directory Structure](#directory-structure)
4. [Core Architecture](#core-architecture)
5. [Component Hierarchy](#component-hierarchy)
6. [Data Flow](#data-flow)
7. [File Usage & Connections](#file-usage--connections)
8. [API & Server Actions](#api--server-actions)
9. [Database Schema](#database-schema)
10. [Authentication Flow](#authentication-flow)
11. [Role-Based Access Control](#role-based-access-control)

---

## 🎯 Project Overview

**BookThatSpace** is a venue booking platform built with Next.js 15, React 19, and Supabase. It connects venue owners with event organizers for booking spaces in Bangalore and Hyderabad.

### Key Features
- **Dual User Roles**: Organizers (book venues) and Owners (manage venues)
- **Real-time Availability**: Live booking system with conflict prevention
- **Role-based UI**: Dynamic navigation and features based on user permissions
- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **Modern Architecture**: App Router, Server Components, and Server Actions

---

## 🛠️ Tech Stack & Languages

### **Primary Technologies**
- **TypeScript** (85%) - Main development language
- **SQL** (8%) - Database schema and queries
- **CSS/Tailwind** (5%) - Styling and theming
- **JavaScript** (2%) - Configuration files

### **Framework & Libraries**
| Layer | Technology | Purpose |
|-------|------------|---------|
| **Frontend** | Next.js 15 (App Router) | Framework & routing |
| **UI Library** | React 19 | Component library |
| **Styling** | Tailwind CSS + shadcn/ui | Styling system |
| **Backend** | Supabase (PostgreSQL + Auth) | Database & authentication |
| **Forms** | React Hook Form + Zod | Form handling & validation |
| **State** | React Context + useState | Client state management |
| **Theming** | next-themes | Dark/light mode |

### **Development Tools**
- **Package Manager**: Bun
- **Linting**: ESLint + Next.js config
- **Type Checking**: TypeScript strict mode
- **Build Tool**: Next.js built-in (Turbopack)

---

## 📁 Directory Structure

```
venuebnb-main/
├── app/                          # Next.js App Router pages
│   ├── actions/                  # Server actions (API layer)
│   ├── auth/                     # Authentication pages
│   ├── bookings/                 # User booking management
│   ├── dashboard/                # Owner dashboard & management
│   ├── profile/                  # User profile management
│   ├── venues/                   # Venue listing & booking
│   ├── globals.css               # Global styles
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Homepage
├── components/                   # Reusable UI components
│   ├── shared/                   # Shared components (NEW)
│   ├── ui/                       # shadcn/ui base components
│   ├── auth-button.tsx           # Authentication UI
│   ├── breadcrumbs.tsx           # Navigation breadcrumbs
│   ├── empty-state.tsx           # Empty state components
│   ├── error-boundary.tsx        # Error handling
│   ├── footer.tsx                # Site footer
│   ├── global-navigation.tsx     # Main navigation
│   ├── loading-spinner.tsx       # Loading indicators
│   ├── page-container.tsx        # Page wrapper
│   ├── protected-route.tsx       # Route protection
│   └── theme-switcher.tsx        # Theme toggle
├── lib/                          # Utility libraries
│   ├── actions/                  # Auth utilities
│   ├── hooks/                    # Custom React hooks
│   ├── supabase/                 # Supabase configuration
│   ├── types/                    # TypeScript definitions
│   ├── utils/                    # Utility functions
│   ├── validations/              # Zod schemas
│   ├── auth-provider.tsx         # Auth context provider
│   ├── availability-utils.ts     # Booking availability logic
│   ├── client-user-utils.ts      # Client-side user utilities
│   ├── server-user-utils.ts      # Server-side user utilities
│   └── utils.ts                  # General utilities
├── docs/                         # Documentation
│   ├── CODEBASE_ARCHITECTURE.md  # This file
│   ├── IMPLEMENTATION_PLAN.md    # Development roadmap
│   ├── PRD.md                    # Product requirements
│   ├── navigation_implementation.md # Navigation docs
│   └── supabase-schema.sql       # Database schema
└── hooks/                        # Global React hooks
    └── use-toast.ts              # Toast notifications
```

---

## 🏗️ Core Architecture

### **Architecture Patterns**

1. **App Router Architecture**
   - File-based routing with `app/` directory
   - Server Components by default
   - Client Components only when needed (`"use client"`)
   - Server Actions for data mutations

2. **Component Organization**
   - **Shared Components**: Reusable across multiple features
   - **Feature Components**: Specific to one feature area
   - **UI Components**: Base design system components

3. **Data Flow**
   - Server Components fetch data directly
   - Client Components use React hooks for state
   - Server Actions handle mutations
   - Real-time updates via Supabase subscriptions

### **Key Architectural Decisions**

- **Server-First**: Maximize Server Components for better performance
- **Type Safety**: Full TypeScript coverage with strict mode
- **Separation of Concerns**: Clear separation between client/server utilities
- **Role-Based Design**: Components adapt based on user permissions

---

## 🔗 Component Hierarchy

### **Layout Hierarchy**
```
RootLayout (app/layout.tsx)
├── ThemeProvider
├── AuthProvider
├── GlobalNavigation
├── main (children)
└── Footer
```

### **Page Hierarchy**
```
HomePage (app/page.tsx)
├── Hero Section
├── Features Section
└── CTA Section

VenueListingPage (app/venues/page.tsx)
├── VenueSearchClient
│   ├── Search Filters
│   └── VenueCard[] (grid)
└── Pagination

DashboardPage (app/dashboard/page.tsx)
├── QuickActionButtons
├── VenueOverviewCards
└── BookingSummaryWidgets
```

### **Component Dependencies**
```
GlobalNavigation
├── ClientAuthButton
│   ├── Button (ui)
│   └── DropdownMenu (ui)
└── ThemeSwitcher
    └── Button (ui)

VenueDetailClient
├── Button (ui)
├── Card (ui)
├── Badge (ui)
└── Separator (ui)
```

---

## 📊 Data Flow

### **1. Authentication Flow**
```
User Login → Supabase Auth → AuthProvider → GlobalNavigation Update
```

### **2. Venue Booking Flow**
```
VenueSearch → VenueDetail → TimeSlotPicker → BookingForm → Server Action → Database
```

### **3. Owner Management Flow**
```
Dashboard → VenueOverview → VenueEdit → Server Action → Database Update
```

### **4. Real-time Updates**
```
Database Change → Supabase Subscription → Client Component Update
```

---

## 📄 File Usage & Connections

### **Core Application Files**

#### **app/layout.tsx** (Root Layout)
- **Purpose**: Application shell with providers
- **Dependencies**: 
  - `ThemeProvider` (next-themes)
  - `AuthProvider` (custom)
  - `GlobalNavigation` (custom)
  - `Footer` (custom)
- **Used by**: All pages automatically

#### **app/page.tsx** (Homepage)
- **Purpose**: Landing page with features and CTAs
- **Dependencies**:
  - `Button` (ui)
  - `Card` (ui)
  - `Link` (Next.js)
- **Connections**: Links to `/venues`, `/auth/sign-up`, `/venues/create`

### **Authentication System**

#### **lib/auth-provider.tsx** (Auth Context)
- **Purpose**: Global authentication state management
- **Dependencies**: 
  - `createClient` (Supabase)
  - `getCurrentUser` (server utils)
- **Used by**: All client components needing auth state

#### **app/actions/auth-actions.ts** (Auth Server Actions)
- **Purpose**: Server-side authentication operations
- **Exports**:
  - `signInAction()` - Form-based login
  - `signUpAction()` - Form-based registration
  - `signInWithEmailAction()` - Programmatic login
  - `signUpWithEmailAction()` - Programmatic registration
- **Used by**: Login/signup forms

### **Venue Management**

#### **app/venues/page.tsx** (Venue Listing)
- **Purpose**: Browse and search venues
- **Dependencies**:
  - `VenueSearchClient` (feature component)
  - `VenueListSkeleton` (loading state)
  - `PageContainer` (layout wrapper)
- **Data Flow**: Server Component → Server Action → Database

#### **app/venues/[id]/page.tsx** (Venue Details)
- **Purpose**: Individual venue information
- **Dependencies**:
  - `VenueDetailClient` (feature component)
  - `ProtectedRoute` (auth wrapper)
- **Dynamic Route**: `/venues/:id`

#### **app/venues/components/venue-card.tsx** (Venue Card)
- **Purpose**: Venue preview card
- **Dependencies**:
  - `Card` (ui)
  - `Badge` (ui)
  - `Button` (ui)
- **Used by**: Venue listing grids

### **Booking System**

#### **app/venues/[id]/book/page.tsx** (Booking Page)
- **Purpose**: Venue booking interface
- **Dependencies**:
  - `BookingPageClient` (feature component)
  - `ProtectedRoute` (auth wrapper)
  - `PageContainer` (layout wrapper)
- **Data Flow**: Venue selection → Time slot → Booking form → Payment

#### **app/actions/booking-actions.ts** (Booking Server Actions)
- **Purpose**: Server-side booking operations
- **Exports**:
  - `createBookingAction()` - Create new booking
  - `getUserBookingsAction()` - Get user's bookings
  - `getOwnerBookingsAction()` - Get owner's venue bookings
  - `cancelBookingAction()` - Cancel booking
- **Used by**: Booking forms and lists

### **Dashboard System**

#### **app/dashboard/page.tsx** (Owner Dashboard)
- **Purpose**: Owner management overview
- **Dependencies**:
  - `QuickActionButtons` (dashboard component)
  - `VenueOverviewCards` (dashboard component)
  - `BookingSummaryWidgets` (dashboard component)
- **Access Control**: Owner role required

#### **app/dashboard/venues/page.tsx** (Venue Management)
- **Purpose**: Owner's venue management
- **Dependencies**:
  - `OwnerVenueList` (dashboard component)
  - `VenueDeleteModal` (dashboard component)
- **Features**: Create, edit, delete venues

### **Shared Components**

#### **components/shared/booking-list-skeleton.tsx** (Loading State)
- **Purpose**: Unified loading skeleton for booking lists
- **Variants**: `user` (organizer view), `owner` (owner view)
- **Used by**: Both booking listing pages

#### **components/shared/booking-filters.tsx** (Filtering)
- **Purpose**: Unified filtering for booking lists
- **Features**: Status filtering, venue filtering (owner only)
- **Variants**: `user`, `owner`

#### **components/ui/** (Design System)
- **Purpose**: Base UI components from shadcn/ui
- **Components**: Button, Card, Input, Select, Dialog, etc.
- **Used by**: All feature components

---

## 🔌 API & Server Actions

### **Server Actions Pattern**
All data mutations use Server Actions instead of API routes:

```typescript
// Example: app/actions/venue-actions.ts
'use server'

export async function createVenueAction(formData: CreateVenueFormData) {
  // Server-side validation
  const validatedData = createVenueSchema.parse(formData)
  
  // Database operation
  const supabase = await createClient()
  const { data, error } = await supabase.from('venues').insert([...])
  
  // Response handling
  return { success: true, data } | { success: false, error }
}
```

### **Action Categories**

#### **Authentication Actions** (`app/actions/auth-actions.ts`)
- `signInAction()` - User login
- `signUpAction()` - User registration
- `forgotPasswordAction()` - Password reset
- `updatePasswordAction()` - Password update

#### **Venue Actions** (`app/actions/venue-actions.ts`)
- `createVenueAction()` - Create new venue
- `updateVenueAction()` - Update venue details
- `deleteVenueAction()` - Delete venue
- `getVenueAction()` - Get venue details

#### **Booking Actions** (`app/actions/booking-actions.ts`)
- `createBookingAction()` - Create booking request
- `getUserBookingsAction()` - Get user's bookings
- `getOwnerBookingsAction()` - Get owner's bookings
- `cancelBookingAction()` - Cancel booking
- `approveBookingAction()` - Approve booking (owner)
- `rejectBookingAction()` - Reject booking (owner)

#### **Dashboard Actions** (`app/actions/dashboard-actions.ts`)
- `getDashboardDataAction()` - Get dashboard overview
- `getOwnerVenuesAction()` - Get owner's venues
- `getBookingSummaryAction()` - Get booking statistics

---

## 🗄️ Database Schema

### **Core Tables**

#### **users** (Authentication & Profiles)
```sql
CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT auth.uid(),
  roles text[] DEFAULT ARRAY['organiser'],
  name text,
  email text,
  default_city text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
```

#### **venues** (Venue Information)
```sql
CREATE TABLE venues (
  id bigserial PRIMARY KEY,
  owner_id uuid REFERENCES users(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  city text CHECK (city IN ('blr','hyd')),
  address text,
  location point,
  hourly_price numeric(10,2),
  capacity int,
  amenities jsonb DEFAULT '[]'::jsonb
);
```

#### **venue_hours** (Operating Hours)
```sql
CREATE TABLE venue_hours (
  id bigserial PRIMARY KEY,
  venue_id bigint REFERENCES venues(id) ON DELETE CASCADE,
  weekday smallint CHECK (weekday BETWEEN 0 AND 6),
  open_time time,
  close_time time
);
```

#### **bookings** (Booking Records)
```sql
CREATE TABLE bookings (
  id bigserial PRIMARY KEY,
  venue_id bigint REFERENCES venues(id) ON DELETE CASCADE,
  organiser_id uuid REFERENCES users(id),
  starts_at timestamptz,
  ends_at timestamptz,
  total_amount numeric(10,2),
  booking_status text DEFAULT 'pending',
  payment_status text DEFAULT 'unpaid'
);
```

### **Key Relationships**
- `users` → `venues` (1:many, owner relationship)
- `venues` → `venue_hours` (1:many, operating hours)
- `venues` → `bookings` (1:many, booking history)
- `users` → `bookings` (1:many, organizer bookings)

---

## 🔐 Authentication Flow

### **1. User Registration**
```
SignUpForm → signUpWithEmailAction() → Supabase Auth → User Created → Redirect to Success Page
```

### **2. User Login**
```
LoginForm → signInWithEmailAction() → Supabase Auth → AuthProvider Update → Redirect to Dashboard/Venues
```

### **3. Role-Based Redirects**
- **New Users**: Redirect to `/venues` (browse venues)
- **Owners**: Redirect to `/dashboard` (manage venues)
- **Hybrid Users**: Redirect to `/dashboard` (prioritize ownership)

### **4. Session Management**
- **Server-side**: `getCurrentUser()` utility checks auth state
- **Client-side**: `AuthProvider` context manages user state
- **Protection**: `ProtectedRoute` component wraps sensitive pages

---

## 👥 Role-Based Access Control

### **User Roles**
1. **organizer** - Default role, can book venues
2. **owner** - Can manage venues, auto-promoted when creating first venue

### **Role Promotion**
```sql
-- Automatic promotion trigger
CREATE FUNCTION promote_to_owner() RETURNS trigger AS $$
BEGIN
  UPDATE users
  SET roles = array_append(roles, 'owner')
  WHERE id = NEW.owner_id
    AND NOT roles @> ARRAY['owner'];
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

### **UI Adaptations**
- **Navigation**: Owners see "Dashboard" and "My Venues"
- **Features**: Owners can create/edit venues, manage bookings
- **Access Control**: Server actions check user permissions

### **Permission Checks**
```typescript
// Server-side permission check
const { user, isAuthenticated } = await getCurrentUser()
if (!isOwner(user)) {
  redirect('/venues') // Redirect non-owners
}
```

---

## 📱 Component Usage Matrix

| Component | Used By | Purpose | Dependencies |
|-----------|---------|---------|--------------|
| `GlobalNavigation` | Root Layout | Main navigation | `ClientAuthButton`, `ThemeSwitcher` |
| `ClientAuthButton` | GlobalNavigation | Auth UI | `Button`, `DropdownMenu` |
| `VenueCard` | VenueListing | Venue preview | `Card`, `Badge`, `Button` |
| `BookingCard` | BookingList | Booking display | `Card`, `Badge`, `Button` |
| `ProtectedRoute` | Sensitive pages | Auth wrapper | Server user utils |
| `PageContainer` | All pages | Page wrapper | Standard layout |
| `Breadcrumbs` | Dashboard pages | Navigation aid | `Link` |
| `ThemeSwitcher` | GlobalNavigation | Theme toggle | `Button`, `DropdownMenu` |

---

## 🔄 Data Flow Diagrams

### **Venue Creation Flow**
```
Owner → CreateVenueForm → createVenueAction() → Supabase → Database → Role Promotion → Dashboard Update
```

### **Booking Process Flow**
```
Organizer → VenueSearch → VenueDetail → TimeSlotPicker → BookingForm → createBookingAction() → Database → Owner Notification
```

### **Real-time Updates**
```
Database Change → Supabase Subscription → Client Component → UI Update
```

---

## 🚀 Performance Optimizations

### **Server Components**
- Default to Server Components for better performance
- Client Components only for interactivity (`"use client"`)

### **Code Splitting**
- Automatic route-based code splitting
- Dynamic imports for heavy components

### **Caching**
- Next.js automatic caching for Server Components
- Supabase client-side caching
- Image optimization with Next.js Image component

### **Bundle Optimization**
- Tree shaking for unused code
- Shared component consolidation
- Minimal client-side JavaScript

---

## 📚 Development Guidelines

### **File Naming Conventions**
- **Pages**: `page.tsx` (App Router)
- **Layouts**: `layout.tsx`
- **Components**: `kebab-case.tsx`
- **Actions**: `kebab-case-actions.ts`
- **Types**: `kebab-case.ts`

### **Component Organization**
- **Shared**: `components/shared/` - Used by multiple features
- **Feature**: `app/[feature]/components/` - Feature-specific
- **UI**: `components/ui/` - Base design system

### **Import Patterns**
```typescript
// External libraries first
import { useState } from 'react'
import Link from 'next/link'

// Internal utilities
import { createClient } from '@/lib/supabase/server'
import { getCurrentUser } from '@/lib/server-user-utils'

// UI components
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

// Feature components
import { VenueCard } from './components/venue-card'
```

### **Error Handling**
- Server Actions return `{ success: boolean, data?: T, error?: string }`
- Client components use try/catch with toast notifications
- Error boundaries for component error handling

---

## 🔧 Maintenance Notes

### **Recently Cleaned Up**
- ✅ Removed unused tutorial components
- ✅ Consolidated duplicate booking skeletons
- ✅ Unified booking filters with variants
- ✅ Removed deprecated client utilities
- ✅ Cleaned up unused imports

### **Future Improvements**
- [ ] Add payment integration (Razorpay)
- [ ] Implement image uploads (ImageKit)
- [ ] Add Google Places integration
- [ ] Enhance email notifications
- [ ] Add analytics dashboard

### **Code Quality**
- ✅ ESLint configuration with auto-fix
- ✅ TypeScript strict mode enabled
- ✅ Consistent component patterns
- ✅ Proper error handling
- ✅ Responsive design patterns

---

*This documentation is maintained alongside the codebase. Update when adding new features or changing architecture.*
