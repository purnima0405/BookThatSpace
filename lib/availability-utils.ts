import { createClient } from '@/lib/supabase/server'
import { format, addMinutes, getDay, parse } from 'date-fns'
import type { 
  ExistingBooking, 
  AvailabilitySlot, 
  DayAvailability 
} from '@/lib/types/availability'

/**
 * Get effective venue hours for a specific date (considering overrides)
 */
export async function getVenueHours(venueId: number, date: Date): Promise<{
  is_open: boolean
  open_time: string | null
  close_time: string | null
}> {
  const supabase = await createClient()
  const dateStr = format(date, 'yyyy-MM-dd')
  const weekday = getDay(date) // 0 = Sunday
  
  console.log('🔍 Debug getVenueHours:', { 
    venueId, 
    dateStr, 
    weekday,
    dateDayName: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][weekday]
  })
  
  // First check for override on this specific date
  const { data: override, error: overrideError } = await supabase
    .from('venue_hours_override')
    .select('is_closed, open_time, close_time')
    .eq('venue_id', venueId)
    .eq('date', dateStr)
    .single()
  
  if (overrideError && overrideError.code !== 'PGRST116') {
    throw new Error(`Failed to fetch venue hours override: ${overrideError.message}`)
  }
  
  // If override exists, use it
  if (override) {
    console.log('📅 Using override hours:', override)
    return {
      is_open: !override.is_closed,
      open_time: override.open_time,
      close_time: override.close_time
    }
  }
  
  // Otherwise, get regular hours for this weekday
  const { data: regularHours, error: hoursError } = await supabase
    .from('venue_hours')
    .select('open_time, close_time')
    .eq('venue_id', venueId)
    .eq('weekday', weekday)
    .single()
  
  if (hoursError && hoursError.code !== 'PGRST116') {
    throw new Error(`Failed to fetch venue hours: ${hoursError.message}`)
  }
  
  console.log('⏰ Regular hours query result:', { 
    regularHours, 
    hoursError: hoursError?.code,
    searchingForWeekday: weekday,
    dateName: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][weekday]
  })
  
  if (!regularHours) {
    console.log('❌ No hours found for venue', venueId, 'on weekday', weekday, 
      `(${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][weekday]})`)
    return {
      is_open: false,
      open_time: null,
      close_time: null
    }
  }
  
  console.log('✅ Found venue hours:', regularHours)
  return {
    is_open: true,
    open_time: regularHours.open_time,
    close_time: regularHours.close_time
  }
}

/**
 * Get existing confirmed bookings for a venue on a specific date
 */
export async function getExistingBookings(venueId: number, date: Date): Promise<ExistingBooking[]> {
  const supabase = await createClient()
  
  // Get bookings that overlap with this date
  const startOfDay = new Date(date)
  startOfDay.setHours(0, 0, 0, 0)
  
  const endOfDay = new Date(date)
  endOfDay.setHours(23, 59, 59, 999)
  
  const { data: bookings, error } = await supabase
    .from('bookings')
    .select('id, venue_id, starts_at, ends_at, booking_status')
    .eq('venue_id', venueId)
    .in('booking_status', ['pending', 'confirmed'])
    .or(`and(starts_at.gte.${startOfDay.toISOString()},starts_at.lt.${endOfDay.toISOString()}),and(ends_at.gt.${startOfDay.toISOString()},ends_at.lte.${endOfDay.toISOString()}),and(starts_at.lte.${startOfDay.toISOString()},ends_at.gte.${endOfDay.toISOString()})`)
  
  if (error) {
    throw new Error(`Failed to fetch existing bookings: ${error.message}`)
  }
  
  return bookings || []
}

/**
 * Generate time slots for a given time range and duration
 */
export function generateTimeSlots(
  date: Date, 
  openTime: string, 
  closeTime: string, 
  slotDuration: number = 60
): Date[] {
  const slots: Date[] = []
  
  // Parse open and close times - handle both HH:mm and HH:mm:ss formats
  const normalizeTime = (timeStr: string) => {
    // If time includes seconds (HH:mm:ss), strip them to HH:mm
    return timeStr.length > 5 ? timeStr.substring(0, 5) : timeStr
  }
  
  const normalizedOpenTime = normalizeTime(openTime)
  const normalizedCloseTime = normalizeTime(closeTime)
  
  const openDateTime = parse(normalizedOpenTime, 'HH:mm', date)
  const closeDateTime = parse(normalizedCloseTime, 'HH:mm', date)
  
  console.log('🕐 Time slot generation:', {
    originalOpenTime: openTime,
    originalCloseTime: closeTime,
    normalizedOpenTime,
    normalizedCloseTime,
    openDateTime: openDateTime.toISOString(),
    closeDateTime: closeDateTime.toISOString(),
    isValidOpen: !isNaN(openDateTime.getTime()),
    isValidClose: !isNaN(closeDateTime.getTime())
  })
  
  // Validate parsed times
  if (isNaN(openDateTime.getTime()) || isNaN(closeDateTime.getTime())) {
    console.error('❌ Invalid time format:', { openTime, closeTime })
    return []
  }
  
  let currentSlot = openDateTime
  
  // Generate slots until we can't fit another full slot before closing
  while (addMinutes(currentSlot, slotDuration) <= closeDateTime) {
    slots.push(new Date(currentSlot))
    currentSlot = addMinutes(currentSlot, slotDuration)
  }
  
  console.log('📅 Generated time slots:', {
    totalSlots: slots.length,
    firstSlot: slots[0]?.toISOString(),
    lastSlot: slots[slots.length - 1]?.toISOString()
  })
  
  return slots
}

/**
 * Check if a time slot is available (no conflicts with existing bookings)
 */
export function isTimeSlotAvailable(
  slotStart: Date, 
  slotEnd: Date, 
  existingBookings: ExistingBooking[]
): { is_available: boolean; conflict_reason?: string; conflicting_booking_id?: number } {
  for (const booking of existingBookings) {
    const bookingStart = new Date(booking.starts_at)
    const bookingEnd = new Date(booking.ends_at)
    
    // Check for overlap
    if (
      (slotStart >= bookingStart && slotStart < bookingEnd) ||
      (slotEnd > bookingStart && slotEnd <= bookingEnd) ||
      (slotStart <= bookingStart && slotEnd >= bookingEnd)
    ) {
      return {
        is_available: false,
        conflict_reason: 'booked',
        conflicting_booking_id: booking.id
      }
    }
  }
  
  return { is_available: true }
}

/**
 * Calculate availability for a specific date
 */
export async function calculateDayAvailability(
  venueId: number, 
  date: Date, 
  slotDuration: number = 60,
  hourlyPrice?: number
): Promise<DayAvailability> {
  // Get venue hours for this date
  const venueHours = await getVenueHours(venueId, date)
  
  if (!venueHours.is_open || !venueHours.open_time || !venueHours.close_time) {
    return {
      date: format(date, 'yyyy-MM-dd'),
      is_open: false,
      open_time: null,
      close_time: null,
      slots: [],
      total_available_slots: 0
    }
  }
  
  // Get existing bookings
  const existingBookings = await getExistingBookings(venueId, date)
  
  // Generate time slots
  const timeSlots = generateTimeSlots(date, venueHours.open_time, venueHours.close_time, slotDuration)
  
  // Check availability for each slot
  const slots: AvailabilitySlot[] = timeSlots.map(slotStart => {
    const slotEnd = addMinutes(slotStart, slotDuration)
    const availability = isTimeSlotAvailable(slotStart, slotEnd, existingBookings)
    
    return {
      start_time: slotStart.toISOString(),
      end_time: slotEnd.toISOString(),
      is_available: availability.is_available,
      conflict_reason: availability.is_available ? undefined : 'booked',
      price: hourlyPrice && availability.is_available ? hourlyPrice : undefined
    }
  })
  
  return {
    date: format(date, 'yyyy-MM-dd'),
    is_open: true,
    open_time: venueHours.open_time,
    close_time: venueHours.close_time,
    slots,
    total_available_slots: slots.filter(slot => slot.is_available).length
  }
}

/**
 * Get venue details including hourly price
 */
export async function getVenueDetails(venueId: number): Promise<{
  id: number
  name: string
  hourly_price: number | null
}> {
  const supabase = await createClient()
  
  const { data: venue, error } = await supabase
    .from('venues')
    .select('id, name, hourly_price')
    .eq('id', venueId)
    .single()
  
  if (error) {
    throw new Error(`Failed to fetch venue details: ${error.message}`)
  }
  
  if (!venue) {
    throw new Error('Venue not found')
  }
  
  return venue
} 