import Link from "next/link"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { BookingStatusBadge } from "./booking-status-badge"
import { MapPin, Calendar, Clock, Users, IndianRupee, Eye, X } from "lucide-react"
import { format } from "date-fns"
import type { Booking } from "@/lib/types/database"

interface BookingCardProps {
  booking: Booking & {
    venue: {
      id: number
      name: string
      city: string
      address: string
      hourly_price: number | null
      capacity: number | null
      owner_id: string
    } | null
  }
  onCancel?: (bookingId: number) => void
  isLoading?: boolean
}

export function BookingCard({ booking, onCancel, isLoading = false }: BookingCardProps) {
  const startTime = new Date(booking.starts_at)
  const endTime = new Date(booking.ends_at)
  const now = new Date()
  const isUpcoming = startTime > now
  const canCancel = (booking.booking_status === 'pending' || booking.booking_status === 'confirmed') && isUpcoming

  // Calculate duration in hours
  const durationMs = endTime.getTime() - startTime.getTime()
  const durationHours = durationMs / (1000 * 60 * 60)

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="font-semibold text-lg mb-1">
              {booking.venue?.name || 'Venue'}
            </h3>
            <div className="flex items-center text-sm text-muted-foreground mb-2">
              <MapPin className="w-4 h-4 mr-1" />
              {booking.venue?.city}
            </div>
          </div>
          <BookingStatusBadge status={booking.booking_status} />
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Date and Time */}
        <div className="flex items-center space-x-4 text-sm">
          <div className="flex items-center">
            <Calendar className="w-4 h-4 mr-2 text-muted-foreground" />
            <span>{format(startTime, 'MMM dd, yyyy')}</span>
          </div>
          <div className="flex items-center">
            <Clock className="w-4 h-4 mr-2 text-muted-foreground" />
            <span>
              {format(startTime, 'h:mm a')} - {format(endTime, 'h:mm a')}
            </span>
          </div>
        </div>

        {/* Duration and Price */}
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center space-x-4">
            <span className="text-muted-foreground">
              Duration: {durationHours}h
            </span>
            {booking.venue?.capacity && (
              <div className="flex items-center">
                <Users className="w-4 h-4 mr-1 text-muted-foreground" />
                <span className="text-muted-foreground">Up to {booking.venue.capacity}</span>
              </div>
            )}
          </div>
          {booking.total_amount && (
            <div className="flex items-center font-medium">
              <IndianRupee className="w-4 h-4 mr-1" />
              {booking.total_amount.toLocaleString('en-IN')}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex justify-between items-center pt-2 border-t">
          <Button asChild variant="outline" size="sm">
            <Link href={`/bookings/${booking.id}`}>
              <Eye className="w-4 h-4 mr-2" />
              View Details
            </Link>
          </Button>
          
          {canCancel && onCancel && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onCancel(booking.id)}
              disabled={isLoading}
              className="text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              <X className="w-4 h-4 mr-2" />
              Cancel
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
} 