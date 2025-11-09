import { Suspense } from "react"
import { redirect } from "next/navigation"
import { getCurrentUser, isOwner } from "@/lib/server-user-utils"
import { getOwnerBookingsAction } from "@/app/actions/booking-actions"
import { getOwnerVenuesAction } from "@/app/actions/dashboard-actions"
import { OwnerBookingList } from "./components/owner-booking-list"
import { BookingListSkeleton } from "@/components/shared/booking-list-skeleton"
import { Button } from "@/components/ui/button"
import { Breadcrumbs } from "@/components/breadcrumbs"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { PageContainer } from "@/components/page-container"

async function BookingManagementContent() {
  // Get current user and verify owner role
  const { user, isAuthenticated } = await getCurrentUser()
  
  if (!isAuthenticated || !user) {
    redirect('/auth/login')
  }

  if (!isOwner(user)) {
    redirect('/dashboard')
  }

  // Fetch bookings and venues in parallel
  const [bookingsResult, venuesResult] = await Promise.all([
    getOwnerBookingsAction(),
    getOwnerVenuesAction()
  ])

  if (!bookingsResult.success) {
    throw new Error(bookingsResult.error || 'Failed to load bookings')
  }

  if (!venuesResult.success) {
    throw new Error(venuesResult.error || 'Failed to load venues')
  }

  return (
    <OwnerBookingList 
      initialBookings={bookingsResult.data || []}
      venues={venuesResult.data?.venues || []}
    />
  )
}

export default function BookingManagementPage() {
  return (
    <PageContainer>
      {/* Breadcrumbs */}
      <Breadcrumbs className="mb-4 md:mb-6" />
      
      {/* Back Button - Mobile first, separated from header */}
      <div className="mb-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/dashboard">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Link>
        </Button>
      </div>

      {/* Standardized Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 md:mb-8">
        <div className="space-y-2">
          <h1 className="text-2xl md:text-3xl font-bold">Booking Management</h1>
          <p className="text-sm md:text-base text-muted-foreground">
            Review and manage venue booking requests
          </p>
        </div>
      </div>

      <Suspense fallback={<BookingListSkeleton variant="owner" />}>
        <BookingManagementContent />
      </Suspense>
    </PageContainer>
  )
} 