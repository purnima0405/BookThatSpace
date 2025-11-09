'use client'

import { useState, useEffect } from 'react'
import { DayPicker } from 'react-day-picker'
import { format, addDays, parseISO, addHours } from 'date-fns'
import { CalendarIcon, Clock, Loader2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

import { calculateAvailabilityAction } from '@/app/actions/availability-actions'
import { combineDateAndTime } from '@/app/venues/[id]/book/lib/booking-utils'
import type { DayAvailability } from '@/lib/types/availability'

interface TimeSlotPickerProps {
  venueId: number
  onTimeSlotSelected: (startTime: string, endTime: string) => void
}

export default function TimeSlotPicker({ 
  venueId, 
  onTimeSlotSelected
}: TimeSlotPickerProps) {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [selectedTime, setSelectedTime] = useState<string>('')
  const [selectedDuration, setSelectedDuration] = useState<string>('2')
  const [dayAvailability, setDayAvailability] = useState<DayAvailability | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Load availability when date changes
  useEffect(() => {
    loadAvailability(selectedDate)
  }, [selectedDate, venueId]) // eslint-disable-line react-hooks/exhaustive-deps

  // Update time slot when user selections change
  useEffect(() => {
    if (selectedTime && selectedDuration && selectedDate) {
      const startTime = combineDateAndTime(format(selectedDate, 'yyyy-MM-dd'), selectedTime)
      const endTime = addHours(parseISO(startTime), parseInt(selectedDuration)).toISOString()
      onTimeSlotSelected(startTime, endTime)
    }
  }, [selectedTime, selectedDuration, selectedDate, onTimeSlotSelected])

  const loadAvailability = async (date: Date) => {
    setIsLoading(true)
    setError(null)

    try {
      const result = await calculateAvailabilityAction({
        venue_id: venueId,
        date: format(date, 'yyyy-MM-dd'),
        slot_duration: 60 // 1-hour slots for display
      })

      if (result.success && result.data?.availability?.[0]) {
        setDayAvailability(result.data.availability[0])
      } else {
        setError(result.error || 'Failed to load availability')
        setDayAvailability(null)
      }
    } catch (err) {
      console.error('Availability loading error:', err)
      setError('Failed to load availability')
      setDayAvailability(null)
    } finally {
      setIsLoading(false)
    }
  }

  const getAvailableTimeOptions = (): string[] => {
    if (!dayAvailability || !dayAvailability.is_open) return []

    const duration = parseInt(selectedDuration)
    const availableSlots = dayAvailability.slots.filter(slot => slot.is_available)
    
    // Generate time options based on available slots
    const timeOptions: string[] = []
    
    for (const slot of availableSlots) {
      const slotStart = parseISO(slot.start_time)
      const timeStr = format(slotStart, 'HH:mm')
      
      // Check if we can fit the selected duration starting from this time
      const endTime = addHours(slotStart, duration)
      const isValidDuration = availableSlots.some(s => 
        parseISO(s.end_time) >= endTime
      )
      
      if (isValidDuration && !timeOptions.includes(timeStr)) {
        timeOptions.push(timeStr)
      }
    }
    
    return timeOptions.sort()
  }

  const availableTimeOptions = getAvailableTimeOptions()

  // Calendar date validation
  const disabledDays = {
    before: new Date(), // Disable past dates
    after: addDays(new Date(), 90) // Limit to 90 days in advance
  }

  return (
    <div className="space-y-6">
      {/* Date Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarIcon className="h-5 w-5" />
            Select Date
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex justify-center">
            <DayPicker
              mode="single"
              selected={selectedDate}
              onSelect={(date: Date | undefined) => date && setSelectedDate(date)}
              disabled={disabledDays}
              className="rounded-md border"
            />
          </div>
          
          {selectedDate && (
            <div className="mt-4 p-3 bg-muted rounded-md">
              <p className="text-sm font-medium">
                Selected: {format(selectedDate, 'EEEE, MMMM d, yyyy')}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Time & Duration Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Select Time & Duration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {isLoading && (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin" />
              <span className="ml-2">Loading availability...</span>
            </div>
          )}

          {error && (
            <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md">
              {error}
            </div>
          )}

          {!isLoading && !error && dayAvailability && (
            <>
              {!dayAvailability.is_open ? (
                <div className="text-center py-8">
                  <Badge variant="secondary" className="mb-2">Closed</Badge>
                  <p className="text-sm text-muted-foreground">
                    This venue is closed on the selected date
                  </p>
                </div>
              ) : availableTimeOptions.length === 0 ? (
                <div className="text-center py-8">
                  <Badge variant="destructive" className="mb-2">Fully Booked</Badge>
                  <p className="text-sm text-muted-foreground">
                    No available time slots for the selected date and duration
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Duration Selection */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Duration</label>
                    <Select value={selectedDuration} onValueChange={setSelectedDuration}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select duration" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1 hour</SelectItem>
                        <SelectItem value="2">2 hours</SelectItem>
                        <SelectItem value="3">3 hours</SelectItem>
                        <SelectItem value="4">4 hours</SelectItem>
                        <SelectItem value="6">6 hours</SelectItem>
                        <SelectItem value="8">8 hours</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Time Selection */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Start Time</label>
                    <Select value={selectedTime} onValueChange={setSelectedTime}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select start time" />
                      </SelectTrigger>
                      <SelectContent>
                        {availableTimeOptions.map((time) => (
                          <SelectItem key={time} value={time}>
                            {format(parseISO(`2000-01-01T${time}:00`), 'h:mm a')}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Venue Hours Info */}
                  <div className="p-3 bg-muted rounded-md">
                    <p className="text-sm text-muted-foreground">
                      Venue hours: {dayAvailability.open_time} - {dayAvailability.close_time}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {dayAvailability.total_available_slots} available time slots
                    </p>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Selection Summary */}
      {selectedTime && selectedDuration && selectedDate && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center space-y-2">
              <Badge variant="default" className="mb-2">Selected Time Slot</Badge>
              <p className="font-medium">
                {format(selectedDate, 'EEE, MMM d')} • {' '}
                {format(parseISO(`2000-01-01T${selectedTime}:00`), 'h:mm a')} - {' '}
                {format(
                  addHours(parseISO(`2000-01-01T${selectedTime}:00`), parseInt(selectedDuration)), 
                  'h:mm a'
                )}
              </p>
              <p className="text-sm text-muted-foreground">
                Duration: {selectedDuration} {selectedDuration === '1' ? 'hour' : 'hours'}
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
} 