'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { CalendarIcon, Clock, Users, MapPin, IndianRupee } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'

import { createBookingAction } from '@/app/actions/booking-actions'
import { 
  bookingRequestSchema, 
  type BookingRequestInput 
} from '@/app/venues/[id]/book/lib/booking-validations'
import { 
  formatBookingTimeRange, 
  formatBookingDuration, 
  formatPrice, 
  calculateBookingPrice 
} from '@/app/venues/[id]/book/lib/booking-utils'
import type { Venue } from '@/lib/types/database'

interface BookingFormProps {
  venue: Venue
  selectedStartTime: string // ISO string
  selectedEndTime: string // ISO string
  userEmail?: string
  userName?: string
}

export default function BookingForm({ 
  venue, 
  selectedStartTime, 
  selectedEndTime,
  userEmail,
  userName 
}: BookingFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const router = useRouter()

  const totalAmount = venue.hourly_price 
    ? calculateBookingPrice(selectedStartTime, selectedEndTime, venue.hourly_price)
    : 0

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<BookingRequestInput>({
    resolver: zodResolver(bookingRequestSchema),
    defaultValues: {
      venue_id: venue.id,
      starts_at: selectedStartTime,
      ends_at: selectedEndTime,
      contact_email: userEmail || '',
      contact_name: userName || '',
      contact_phone: '',
      special_requests: '',
      event_type: '',
      expected_guests: undefined,
    },
  })

  const onSubmit = async (data: BookingRequestInput) => {
    setIsSubmitting(true)
    setSubmitError(null)

    try {
      const result = await createBookingAction(data)
      
      if (!result.success) {
        setSubmitError(result.error || 'Failed to create booking')
        return
      }
      
      // Success - redirect to booking confirmation page
      if (result.bookingId) {
        router.push(`/bookings/${result.bookingId}`)
      } else {
        // Fallback to bookings list if no booking ID
        router.push('/bookings')
      }
    } catch (error) {
      console.error('Booking submission error:', error)
      setSubmitError('An unexpected error occurred. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Booking Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Booking Summary</CardTitle>
          <CardDescription>Review your booking details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Venue Info */}
          <div className="space-y-2">
            <h3 className="font-semibold">{venue.name}</h3>
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4" />
              <span>{venue.address}</span>
            </div>
          </div>

          <Separator />

          {/* Time & Duration */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <CalendarIcon className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">
                {formatBookingTimeRange(selectedStartTime, selectedEndTime)}
              </span>
            </div>
            
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">
                Duration: {formatBookingDuration(selectedStartTime, selectedEndTime)}
              </span>
            </div>
          </div>

          <Separator />

          {/* Pricing */}
          {venue.hourly_price && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Hourly Rate</span>
                <span>{formatPrice(venue.hourly_price)}</span>
              </div>
              <div className="flex justify-between font-semibold">
                <span>Total Amount</span>
                <div className="flex items-center gap-1">
                  <IndianRupee className="h-4 w-4" />
                  <span>{formatPrice(totalAmount)}</span>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                Payment will be handled after booking confirmation
              </p>
            </div>
          )}

          {/* Capacity */}
          {venue.capacity && (
            <>
              <Separator />
              <div className="flex items-center gap-2 text-sm">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span>Max capacity: {venue.capacity} people</span>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Booking Form */}
      <Card>
        <CardHeader>
          <CardTitle>Contact Information</CardTitle>
          <CardDescription>Please provide your contact details</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Contact Name */}
            <div className="space-y-2">
              <Label htmlFor="contact_name">Full Name *</Label>
              <Input
                id="contact_name"
                {...register('contact_name')}
                placeholder="Enter your full name"
                disabled={isSubmitting}
              />
              {errors.contact_name && (
                <p className="text-sm text-red-600">{errors.contact_name.message}</p>
              )}
            </div>

            {/* Contact Email */}
            <div className="space-y-2">
              <Label htmlFor="contact_email">Email Address *</Label>
              <Input
                id="contact_email"
                type="email"
                {...register('contact_email')}
                placeholder="Enter your email address"
                disabled={isSubmitting}
              />
              {errors.contact_email && (
                <p className="text-sm text-red-600">{errors.contact_email.message}</p>
              )}
            </div>

            {/* Contact Phone */}
            <div className="space-y-2">
              <Label htmlFor="contact_phone">Phone Number *</Label>
              <Input
                id="contact_phone"
                type="tel"
                {...register('contact_phone')}
                placeholder="Enter your 10-digit mobile number"
                disabled={isSubmitting}
              />
              {errors.contact_phone && (
                <p className="text-sm text-red-600">{errors.contact_phone.message}</p>
              )}
            </div>

            {/* Event Type */}
            <div className="space-y-2">
              <Label htmlFor="event_type">Event Type</Label>
              <Input
                id="event_type"
                {...register('event_type')}
                placeholder="e.g., Corporate Meeting, Birthday Party"
                disabled={isSubmitting}
              />
              {errors.event_type && (
                <p className="text-sm text-red-600">{errors.event_type.message}</p>
              )}
            </div>

            {/* Expected Guests */}
            <div className="space-y-2">
              <Label htmlFor="expected_guests">Expected Guests</Label>
              <Input
                id="expected_guests"
                type="number"
                {...register('expected_guests')}
                placeholder="Number of people attending"
                min={1}
                max={venue.capacity || 10000}
                disabled={isSubmitting}
              />
              {errors.expected_guests && (
                <p className="text-sm text-red-600">{errors.expected_guests.message}</p>
              )}
            </div>

            {/* Special Requests */}
            <div className="space-y-2">
              <Label htmlFor="special_requests">Special Requests</Label>
              <Textarea
                id="special_requests"
                {...register('special_requests')}
                placeholder="Any special requirements or requests..."
                rows={3}
                disabled={isSubmitting}
              />
              {errors.special_requests && (
                <p className="text-sm text-red-600">{errors.special_requests.message}</p>
              )}
            </div>

            {/* Submit Error */}
            {submitError && (
              <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md">
                {submitError}
              </div>
            )}

            {/* Submit Button */}
            <Button 
              type="submit" 
              className="w-full" 
              disabled={isSubmitting}
              size="lg"
            >
              {isSubmitting ? 'Creating Booking...' : 'Request Booking'}
            </Button>

            <p className="text-xs text-muted-foreground text-center">
              Your booking request will be sent to the venue owner for approval.
              {`You'll receive a confirmation email once approved.`}
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  )
} 