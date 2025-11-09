import { ArrowLeft, Calendar, Clock, Mail, MapPin, Phone } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { getBookingAction } from '@/app/actions/booking-actions'
import {
  formatBookingDuration,
  formatBookingTimeRange,
  formatPrice,
  getBookingStatusInfo
} from '@/app/venues/[id]/book/lib/booking-utils'
import { ProtectedRoute } from '@/components/protected-route'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Breadcrumbs } from '@/components/breadcrumbs'
import { PageContainer } from '@/components/page-container'

interface BookingPageProps {
  params: Promise<{ id: string }>
}

export default async function BookingPage({ params }: BookingPageProps) {
  const { id } = await params
  const bookingId = parseInt(id)
  
  if (isNaN(bookingId)) {
    notFound()
  }

  const result = await getBookingAction(bookingId)

  if (!result.success || !result.data) {
    notFound()
  }

  const booking = result.data
  const venue = booking.venue
  const statusInfo = getBookingStatusInfo(booking.booking_status)

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-background">
        <PageContainer>
          {/* Breadcrumbs */}
          <Breadcrumbs className="mb-6" />
          
          {/* Header */}
          <div className="mb-8">
            <Button asChild variant="ghost" className="mb-4">
              <Link href={venue ? `/venues/${venue.id}` : '/venues'}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to venue
              </Link>
            </Button>
            
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <h1 className="text-3xl font-bold">Booking Confirmation</h1>
                <Badge variant={statusInfo.variant}>
                  {statusInfo.label}
                </Badge>
              </div>
              <p className="text-muted-foreground">
                {statusInfo.description}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Booking Details */}
            <Card>
              <CardHeader>
                <CardTitle>Booking Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Venue Information */}
                {venue && (
                  <div className="space-y-2">
                    <h3 className="font-semibold text-lg">{venue.name}</h3>
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <MapPin className="h-4 w-4" />
                      <span>{venue.address}</span>
                    </div>
                  </div>
                )}

                <Separator />

                {/* Date & Time */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">
                      {formatBookingTimeRange(booking.starts_at, booking.ends_at)}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">
                      Duration: {formatBookingDuration(booking.starts_at, booking.ends_at)}
                    </span>
                  </div>
                </div>

                <Separator />

                {/* Pricing */}
                {booking.total_amount && (
                  <div className="space-y-2">
                    <div className="flex justify-between font-semibold">
                      <span>Total Amount</span>
                      <span>{formatPrice(booking.total_amount)}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Payment Status: {booking.payment_status}
                    </p>
                  </div>
                )}

                <Separator />

                {/* Booking ID */}
                <div className="space-y-1">
                  <p className="text-sm font-medium">Booking ID</p>
                  <p className="text-sm text-muted-foreground font-mono">#{booking.id}</p>
                </div>
              </CardContent>
            </Card>

            {/* Next Steps & Actions */}
            <div className="space-y-6">
              {/* Status-specific information */}
              {booking.booking_status === 'pending' && (
                <Card>
                  <CardHeader>
                    <CardTitle>What happens next?</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="space-y-2">
                      <p className="text-sm">
                        {`1. We've sent your booking request to the venue owner`}
                      </p>
                      <p className="text-sm">
                        2. The owner will review and respond within 24 hours
                      </p>
                      <p className="text-sm">
                        {`3. You'll receive an email notification once approved`}
                      </p>
                      <p className="text-sm">
                        4. Payment will be processed after confirmation
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {booking.booking_status === 'confirmed' && (
                <Card>
                  <CardHeader>
                    <CardTitle>Your booking is confirmed!</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="space-y-2">
                      <p className="text-sm">
                        ✅ Your booking has been approved by the venue owner
                      </p>
                      <p className="text-sm">
                        📧 A confirmation email has been sent to you
                      </p>
                      <p className="text-sm">
                        💳 Please proceed with payment to secure your booking
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {booking.booking_status === 'rejected' && (
                <Card>
                  <CardHeader>
                    <CardTitle>Booking not approved</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-sm text-muted-foreground">
                      The venue owner was unable to accommodate your booking request. 
                      Please try selecting a different date or time.
                    </p>
                    {venue && (
                      <Button asChild>
                        <Link href={`/venues/${venue.id}/book`}>
                          Try different dates
                        </Link>
                      </Button>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Support Contact */}
              <Card>
                <CardHeader>
                  <CardTitle>Need Help?</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-3">
                    If you have any questions about your booking, please contact us.
                  </p>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <Mail className="h-4 w-4" />
                      <span>support@bookthatspace.com</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Phone className="h-4 w-4" />
                      <span>+91 XXXXX XXXXX</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </PageContainer>
      </div>
    </ProtectedRoute>
  )
}

// Generate metadata for SEO
export async function generateMetadata({ params }: BookingPageProps) {
  const { id } = await params
  const bookingId = parseInt(id)
  
  if (isNaN(bookingId)) {
    return {
      title: 'Booking Not Found',
    }
  }

  return {
    title: `Booking #${bookingId} - BookThatSpace`,
    description: 'View your booking details and confirmation status.',
  }
} 