"use client"

import { useState, useMemo } from "react"
import { BookingApprovalCard } from "./booking-approval-card"
import { BookingFilters } from "@/components/shared/booking-filters"
import { BookingDetailModal } from "./booking-detail-modal"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Clock, CheckCircle, XCircle } from "lucide-react"
import { NoOwnerBookingsEmpty } from '@/components/empty-state'

interface OwnerBookingListProps {
  initialBookings: Array<{
    id: number
    booking_status: string
    venue_id: number
    starts_at: string
    ends_at: string
    total_amount: number | null
    expected_guests?: number
    created_at: string
    venue?: {
      name: string
      city: string
    }
    organiser?: {
      name: string
      email: string
    }
  }>
  venues: Array<{
    id: number
    name: string
    city: string
  }>
}

export function OwnerBookingList({ initialBookings, venues }: OwnerBookingListProps) {
  const [selectedStatus, setSelectedStatus] = useState<string>("all")
  const [selectedVenue, setSelectedVenue] = useState<string>("all")
  const [selectedBooking, setSelectedBooking] = useState<typeof initialBookings[0] | null>(null)

  // Filter bookings based on selected filters
  const filteredBookings = useMemo(() => {
    return initialBookings.filter(booking => {
      const statusMatch = selectedStatus === "all" || booking.booking_status === selectedStatus
      const venueMatch = selectedVenue === "all" || booking.venue_id.toString() === selectedVenue
      return statusMatch && venueMatch
    })
  }, [initialBookings, selectedStatus, selectedVenue])

  // Calculate summary statistics
  const summary = useMemo(() => {
    return initialBookings.reduce((acc, booking) => {
      switch (booking.booking_status) {
        case 'pending':
          acc.pending += 1
          break
        case 'confirmed':
          acc.confirmed += 1
          break
        case 'rejected':
          acc.rejected += 1
          break
        case 'expired':
          acc.expired += 1
          break
      }
      acc.total += 1
      return acc
    }, { total: 0, pending: 0, confirmed: 0, rejected: 0, expired: 0 })
  }, [initialBookings])

  const handleViewDetails = (booking: typeof initialBookings[0]) => {
    setSelectedBooking(booking)
  }

  const handleCloseModal = () => {
    setSelectedBooking(null)
  }

  if (initialBookings.length === 0) {
    return <NoOwnerBookingsEmpty />
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">{summary.total}</div>
            <p className="text-xs text-muted-foreground">Total Bookings</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-orange-500" />
              <div className="text-2xl font-bold text-orange-600">{summary.pending}</div>
            </div>
            <p className="text-xs text-muted-foreground">Pending Approval</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <div className="text-2xl font-bold text-green-600">{summary.confirmed}</div>
            </div>
            <p className="text-xs text-muted-foreground">Confirmed</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <XCircle className="w-4 h-4 text-red-500" />
              <div className="text-2xl font-bold text-red-600">{summary.rejected}</div>
            </div>
            <p className="text-xs text-muted-foreground">Rejected</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-gray-600">{summary.expired}</div>
            <p className="text-xs text-muted-foreground">Expired</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
        <BookingFilters
          selectedStatus={selectedStatus}
          onStatusChange={setSelectedStatus}
          selectedVenue={selectedVenue}
          onVenueChange={setSelectedVenue}
          venues={venues}
          variant="owner"
        />

      {/* Booking List */}
      <div className="space-y-4">
        {filteredBookings.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <p className="text-muted-foreground">No bookings match your current filters.</p>
            </CardContent>
          </Card>
        ) : (
          <>
            {summary.pending > 0 && selectedStatus === "all" && (
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-3">
                  <Clock className="w-4 h-4 text-orange-500" />
                  <h3 className="font-semibold text-orange-600">
                    Pending Approval ({summary.pending})
                  </h3>
                  <Badge variant="secondary" className="bg-orange-100 text-orange-800">
                    Requires Action
                  </Badge>
                </div>
                <div className="space-y-3">
                  {initialBookings
                    .filter(booking => booking.booking_status === 'pending')
                    .map(booking => (
                      <BookingApprovalCard
                        key={booking.id}
                        booking={booking}
                        onViewDetails={handleViewDetails}
                      />
                    ))}
                </div>
              </div>
            )}

            {(selectedStatus !== "pending") && (
              <div className="space-y-3">
                {selectedStatus === "all" && summary.pending > 0 && (
                  <h3 className="font-semibold text-muted-foreground mt-8 mb-3">
                    Other Bookings ({summary.total - summary.pending})
                  </h3>
                )}
                {filteredBookings
                  .filter(booking => selectedStatus === "all" ? booking.booking_status !== 'pending' : true)
                  .map(booking => (
                    <BookingApprovalCard
                      key={booking.id}
                      booking={booking}
                      onViewDetails={handleViewDetails}
                    />
                  ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Booking Detail Modal */}
      {selectedBooking && (
        <BookingDetailModal
          booking={selectedBooking}
          onClose={handleCloseModal}
        />
      )}
    </div>
  )
} 