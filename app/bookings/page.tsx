import { Suspense } from "react"
import { redirect } from "next/navigation"
import { getCurrentUser } from "@/lib/server-user-utils"
import { getUserBookingsAction, getBookingsSummaryAction } from "@/app/actions/booking-actions"
import { BookingListClient } from "./components/booking-list-client"
import { BookingListSkeleton } from "@/components/shared/booking-list-skeleton"
import { Button } from "@/components/ui/button"
import { CalendarPlus } from "lucide-react"
import Link from "next/link"
import { PageContainer } from "@/components/page-container"

async function BookingListContent() {
  // Get current user
  const { user, isAuthenticated } = await getCurrentUser()
  
  if (!isAuthenticated || !user) {
    redirect('/auth/login')
  }

  // Fetch bookings and summary in parallel
  const [bookingsResult, summaryResult] = await Promise.all([
    getUserBookingsAction(),
    getBookingsSummaryAction()
  ])

  if (!bookingsResult.success) {
    throw new Error(bookingsResult.error || 'Failed to load bookings')
  }

  if (!summaryResult.success) {
    throw new Error(summaryResult.error || 'Failed to load booking summary')
  }

  return (
    <BookingListClient 
      initialBookings={bookingsResult.data || []}
      summary={summaryResult.data || {
        total: 0,
        pending: 0,
        confirmed: 0,
        rejected: 0,
        expired: 0,
        upcoming: 0,
        totalSpent: 0
      }}
    />
  )
}

export default function BookingsPage() {
  return (
    <PageContainer>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">My Bookings</h1>
          <p className="text-muted-foreground mt-1">
            Manage your venue bookings and requests
          </p>
        </div>
        
        <Button asChild>
          <Link href="/venues">
            <CalendarPlus className="w-4 h-4 mr-2" />
            Book a Venue
          </Link>
        </Button>
      </div>

      <Suspense fallback={<BookingListSkeleton />}>
        <BookingListContent />
      </Suspense>
    </PageContainer>
  )
} 