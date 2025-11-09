"use client"

import { useState, useTransition, useOptimistic } from "react"
import { BookingCard } from "./booking-card"
import { BookingFilters } from "@/components/shared/booking-filters"
import { BookingsSummary } from "./bookings-summary"
import { cancelBookingAction } from "@/app/actions/booking-actions"
import { useToast } from "@/hooks/use-toast"
import { Card, CardContent } from "@/components/ui/card"
import { CalendarOff } from "lucide-react"
import { NoBookingsEmpty } from "@/components/empty-state"
import type { Booking } from "@/lib/types/database"

interface BookingListClientProps {
  initialBookings: (Booking & {
    venue: {
      id: number
      name: string
      city: string
      address: string
      hourly_price: number | null
      capacity: number | null
      owner_id: string
    } | null
  })[]
  summary: {
    total: number
    pending: number
    confirmed: number
    rejected: number
    expired: number
    upcoming: number
    totalSpent: number
  }
}

export function BookingListClient({ initialBookings, summary }: BookingListClientProps) {
  const [selectedStatus, setSelectedStatus] = useState("all")
  const [isPending, startTransition] = useTransition()
  const { toast } = useToast()

  // Optimistic updates for cancellations
  const [optimisticBookings, setOptimisticBookings] = useOptimistic(
    initialBookings,
    (state, bookingId: number) => 
      state.map(booking => 
        booking.id === bookingId 
          ? { ...booking, booking_status: 'expired' as const }
          : booking
      )
  )

  // Filter bookings based on selected status
  const filteredBookings = optimisticBookings.filter(booking => {
    if (selectedStatus === "all") return true
    return booking.booking_status === selectedStatus
  })

  const handleCancelBooking = async (bookingId: number) => {
    startTransition(async () => {
      // Optimistically update the UI
      setOptimisticBookings(bookingId)
      
      try {
        const result = await cancelBookingAction(bookingId)
        
        if (result.success) {
          toast({
            title: "Booking Cancelled",
            description: "Your booking has been cancelled successfully.",
          })
        } else {
          // Revert optimistic update on error
          throw new Error(result.error || "Failed to cancel booking")
        }
      } catch (error) {
        toast({
          title: "Cancellation Failed",
          description: error instanceof Error ? error.message : "Failed to cancel booking. Please try again.",
          variant: "destructive"
        })
        // The page will revalidate and show the correct state
        window.location.reload()
      }
    })
  }

  const handleClearFilters = () => {
    setSelectedStatus("all")
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <BookingsSummary summary={summary} />

      {/* Filters */}
      <BookingFilters
        selectedStatus={selectedStatus}
        onStatusChange={setSelectedStatus}
        variant="user"
      />

      {/* Bookings List */}
      {filteredBookings.length === 0 ? (
        <div className="py-8">
          {initialBookings.length === 0 ? (
            <NoBookingsEmpty />
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <CalendarOff className="w-12 h-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No {selectedStatus} bookings</h3>
                <p className="text-muted-foreground text-center max-w-md mb-4">
                  No bookings match the selected filter. Try selecting a different status.
                </p>
                <button 
                  onClick={handleClearFilters}
                  className="text-primary hover:underline text-sm"
                >
                  Show all bookings
                </button>
              </CardContent>
            </Card>
          )}
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredBookings.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              onCancel={handleCancelBooking}
              isLoading={isPending}
            />
          ))}
        </div>
      )}
    </div>
  )
} 