'use server'

import {
  calculateDayAvailability,
  getExistingBookings,
  getVenueDetails,
  isTimeSlotAvailable
} from '@/lib/availability-utils'
import type {
  AvailabilityResponse,
  TimeSlotAvailabilityResponse
} from '@/lib/types/availability'
import {
  availabilityRangeRequestSchema,
  availabilityRequestSchema,
  timeSlotRequestSchema,
  type AvailabilityRangeRequestInput,
  type AvailabilityRequestInput,
  type TimeSlotRequestInput
} from '@/lib/validations/availability'
import { addDays, format } from 'date-fns'
import { revalidatePath } from 'next/cache'

/**
 * Calculate availability for a specific venue and date
 */
export async function calculateAvailabilityAction(input: AvailabilityRequestInput) {
  try {
    // Server-side validation
    const validatedData = availabilityRequestSchema.parse(input)
    
    // Get venue details (also validates venue exists)
    const venue = await getVenueDetails(validatedData.venue_id)
    
    // Calculate availability for the requested date
    const date = new Date(validatedData.date)
    const availability = await calculateDayAvailability(
      validatedData.venue_id,
      date,
      validatedData.slot_duration,
      venue.hourly_price || undefined
    )
    
    const response: AvailabilityResponse = {
      venue_id: validatedData.venue_id,
      availability: [availability],
      generated_at: new Date().toISOString()
    }
    
    return { success: true, data: response }
    
  } catch (error) {
    console.error('Calculate availability error:', error)
    
    if (error instanceof Error) {
      return { success: false, error: error.message }
    }
    
    return { success: false, error: 'Failed to calculate availability' }
  }
}

/**
 * Check if a specific time slot is available
 */
export async function checkTimeSlotAvailabilityAction(input: TimeSlotRequestInput) {
  try {
    // Server-side validation
    const validatedData = timeSlotRequestSchema.parse(input)
    
    // Get venue details (validates venue exists)
    const venue = await getVenueDetails(validatedData.venue_id)
    
    // Parse the requested time slot
    const startTime = new Date(validatedData.start_time)
    const endTime = new Date(validatedData.end_time)
    
    // Get existing bookings for the date
    const existingBookings = await getExistingBookings(validatedData.venue_id, startTime)
    
    // Check availability
    const availability = isTimeSlotAvailable(startTime, endTime, existingBookings)
    
    let suggestedAlternatives = undefined
    if (!availability.is_available) {
      // If not available, calculate alternatives for the same date
      try {
        const dayAvailability = await calculateDayAvailability(
          validatedData.venue_id,
          startTime,
          60, // Default 1-hour slots for suggestions
          venue.hourly_price || undefined
        )
        suggestedAlternatives = dayAvailability.slots
          .filter(slot => slot.is_available)
          .slice(0, 5) // Limit to 5 suggestions
      } catch (suggestionError) {
        console.warn('Failed to generate suggestions:', suggestionError)
      }
    }
    
    const response: TimeSlotAvailabilityResponse = {
      venue_id: validatedData.venue_id,
      start_time: validatedData.start_time,
      end_time: validatedData.end_time,
      is_available: availability.is_available,
      conflict_reason: availability.conflict_reason,
      suggested_alternatives: suggestedAlternatives
    }
    
    return { success: true, data: response }
    
  } catch (error) {
    console.error('Check time slot availability error:', error)
    
    if (error instanceof Error) {
      return { success: false, error: error.message }
    }
    
    return { success: false, error: 'Failed to check time slot availability' }
  }
}

/**
 * Get availability for a date range (multiple days)
 */
export async function getVenueAvailabilityAction(input: AvailabilityRangeRequestInput) {
  try {
    // Server-side validation
    const validatedData = availabilityRangeRequestSchema.parse(input)
    
    // Get venue details (validates venue exists)
    const venue = await getVenueDetails(validatedData.venue_id)
    
    // Generate array of dates in the range
    const startDate = new Date(validatedData.start_date)
    const endDate = new Date(validatedData.end_date)
    const dates: Date[] = []
    
    let currentDate = startDate
    while (currentDate <= endDate) {
      dates.push(new Date(currentDate))
      currentDate = addDays(currentDate, 1)
    }
    
    // Calculate availability for each date
    const availabilityPromises = dates.map(date => 
      calculateDayAvailability(
        validatedData.venue_id,
        date,
        validatedData.slot_duration,
        venue.hourly_price || undefined
      )
    )
    
    const availability = await Promise.all(availabilityPromises)
    
    const response: AvailabilityResponse = {
      venue_id: validatedData.venue_id,
      availability,
      generated_at: new Date().toISOString()
    }
    
    // Revalidate relevant pages (venue detail page where availability might be shown)
    revalidatePath(`/venues/${validatedData.venue_id}`)
    
    return { success: true, data: response }
    
  } catch (error) {
    console.error('Get venue availability error:', error)
    
    if (error instanceof Error) {
      return { success: false, error: error.message }
    }
    
    return { success: false, error: 'Failed to get venue availability' }
  }
}

/**
 * Get quick availability summary for a venue (next 7 days)
 */
export async function getQuickAvailabilitySummaryAction(venueId: number) {
  try {
    if (!venueId || venueId <= 0) {
      throw new Error('Invalid venue ID')
    }
    
    // Get venue details (validates venue exists)
    await getVenueDetails(venueId)
    
    // Get availability for the next 7 days
    const today = new Date()
    const nextWeek = addDays(today, 6)
    
    const input = {
      venue_id: venueId,
      start_date: format(today, 'yyyy-MM-dd'),
      end_date: format(nextWeek, 'yyyy-MM-dd'),
      slot_duration: 60
    }
    
    return await getVenueAvailabilityAction(input)
    
  } catch (error) {
    console.error('Quick availability summary error:', error)
    
    if (error instanceof Error) {
      return { success: false, error: error.message }
    }
    
    return { success: false, error: 'Failed to get availability summary' }
  }
} 