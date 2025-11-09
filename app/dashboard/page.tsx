import { redirect } from 'next/navigation'
import { Suspense } from 'react'
import { getCurrentUser, isOwner } from '@/lib/server-user-utils'
import { getDashboardDataAction } from '@/app/actions/dashboard-actions'
import { VenueOverviewCards } from './components/venue-overview-cards'
import { BookingSummaryWidgets } from './components/booking-summary-widgets'
import { QuickActionButtons } from './components/quick-action-buttons'
import { Skeleton } from '@/components/ui/skeleton'
import { Breadcrumbs } from '@/components/breadcrumbs'
import { PageContainer } from '@/components/page-container'

// Loading component for Suspense
function DashboardSkeleton() {
  return (
    <div className="space-y-6 md:space-y-8">
      <div className="space-y-2">
        <Skeleton className="h-8 w-48 md:w-64" />
        <Skeleton className="h-4 w-full md:w-96" />
      </div>
      
      {/* Quick Actions Skeleton */}
      <Skeleton className="h-32" />
      
      {/* Venue Section Skeleton */}
      <div className="space-y-4">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-64" />
      </div>
      
      {/* Booking Section Skeleton */}
      <div className="space-y-4">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-48" />
      </div>
    </div>
  )
}

// Main Dashboard Component
async function DashboardContent() {
  // Get current user and check permissions
  const { user, isAuthenticated } = await getCurrentUser()
  
  if (!isAuthenticated || !user) {
    redirect('/login')
  }
  
  // Check if user is an owner using the proper utility function
  if (!isOwner(user)) {
    redirect('/venues') // Redirect non-owners to venues page
  }
  
  // Fetch dashboard data
  const dashboardResult = await getDashboardDataAction()
  
  if (!dashboardResult.success || !dashboardResult.data) {
    throw new Error(dashboardResult.error || 'Failed to load dashboard data')
  }
  
  const { venues, bookings } = dashboardResult.data
  
  return (
    <div className="space-y-6 md:space-y-8">
      {/* Standardized Header */}
      <div className="space-y-2">
        <h1 className="text-2xl md:text-3xl font-bold">Dashboard</h1>
        <p className="text-sm md:text-base text-muted-foreground">
          Welcome back! Here&apos;s an overview of your venues and bookings.
        </p>
      </div>
      
      {/* Quick Actions */}
      <QuickActionButtons pendingBookings={bookings.pendingApprovals} />
      
      {/* Your Venues Section */}
      <VenueOverviewCards venueData={venues} />
      
      {/* Recent Bookings Section */}
      <BookingSummaryWidgets bookingData={bookings} />
    </div>
  )
}

// Main Page Component with Suspense
export default function DashboardPage() {
  return (
    <PageContainer>
      {/* Breadcrumbs */}
      <Breadcrumbs className="mb-4 md:mb-6" />
      
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent />
      </Suspense>
    </PageContainer>
  )
}

// Page metadata
export const metadata = {
  title: 'Dashboard - BookThatSpace',
  description: 'Manage your venues and bookings'
} 