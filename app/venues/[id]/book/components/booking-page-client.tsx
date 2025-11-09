'use client'

import { useState } from 'react'
import TimeSlotPicker from '@/app/venues/[id]/book/components/time-slot-picker'
import BookingForm from '@/app/venues/[id]/book/components/booking-form'
import type { Venue } from '@/lib/types/database'

interface BookingPageClientProps {
  venue: Venue
  userEmail?: string
  userName?: string
}

export default function BookingPageClient({ 
  venue, 
  userEmail, 
  userName 
}: BookingPageClientProps) {
  const [selectedStartTime, setSelectedStartTime] = useState<string>('')
  const [selectedEndTime, setSelectedEndTime] = useState<string>('')

  const handleTimeSlotSelected = (startTime: string, endTime: string) => {
    setSelectedStartTime(startTime)
    setSelectedEndTime(endTime)
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Time Slot Selection */}
      <div>
        <TimeSlotPicker
          venueId={venue.id}
          onTimeSlotSelected={handleTimeSlotSelected}
        />
      </div>

      {/* Booking Form */}
      <div>
        {selectedStartTime && selectedEndTime ? (
          <BookingForm
            venue={venue}
            selectedStartTime={selectedStartTime}
            selectedEndTime={selectedEndTime}
            userEmail={userEmail}
            userName={userName}
          />
        ) : (
          <div className="flex items-center justify-center h-64 border-2 border-dashed border-gray-300 rounded-lg">
            <div className="text-center">
              <p className="text-lg font-medium text-muted-foreground mb-2">
                Select a time slot
              </p>
              <p className="text-sm text-muted-foreground">
                Choose your preferred date and time to continue with booking
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
} 