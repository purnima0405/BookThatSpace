import Link from 'next/link'
import { format } from 'date-fns'
import { Calendar, Clock } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

interface BookingData {
  totalBookings: number
  pendingApprovals: number
  thisMonthBookings: number
  totalRevenue: number
  recentBookings: Array<{
    id: number
    booking_status: 'pending' | 'confirmed' | 'rejected' | 'expired'
    starts_at: string
    total_amount: number | null
    venue: {
      id: number
      name: string
    }
  }>
}

interface BookingSummaryWidgetsProps {
  bookingData: BookingData
}

const statusColors = {
  pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
  confirmed: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  rejected: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  expired: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
}

export function BookingSummaryWidgets({ bookingData }: BookingSummaryWidgetsProps) {
  const { totalBookings, recentBookings } = bookingData

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Recent Bookings</h2>
        <Button variant="outline" asChild>
          <Link href="/dashboard/bookings">Manage All Bookings</Link>
        </Button>
      </div>

      {/* Recent Activity */}
      {recentBookings.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Recent Booking Activity</CardTitle>
              <Button variant="outline" size="sm" asChild>
                <Link href="/dashboard/bookings">View All</Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentBookings.slice(0, 4).map((booking) => (
                <div
                  key={booking.id}
                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium">{booking.venue.name}</h4>
                      <Badge 
                        variant="secondary" 
                        className={`text-xs ${statusColors[booking.booking_status]}`}
                      >
                        {booking.booking_status}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {format(new Date(booking.starts_at), 'MMM dd, yyyy • h:mm a')}
                      </div>
                      {booking.total_amount && (
                        <span>₹{booking.total_amount.toLocaleString()}</span>
                      )}
                    </div>
                  </div>
                  {booking.booking_status === 'pending' && (
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/dashboard/bookings`}>Review</Link>
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {totalBookings === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No bookings yet</h3>
            <p className="text-muted-foreground mb-6">
              Your booking requests will appear here once customers start booking your venues
            </p>
            <Button variant="outline" asChild>
              <Link href="/venues">View Your Venues</Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
} 