import { format, parseISO, differenceInHours, addHours, parse } from 'date-fns'

/**
 * Calculate total booking price based on duration and hourly rate
 */
export function calculateBookingPrice(
  startTime: string | Date, 
  endTime: string | Date, 
  hourlyPrice: number
): number {
  const start = typeof startTime === 'string' ? parseISO(startTime) : startTime
  const end = typeof endTime === 'string' ? parseISO(endTime) : endTime
  
  const durationHours = differenceInHours(end, start)
  return durationHours * hourlyPrice
}

/**
 * Format booking time range for display
 */
export function formatBookingTimeRange(
  startTime: string | Date, 
  endTime: string | Date,
  includeDate: boolean = true
): string {
  const start = typeof startTime === 'string' ? parseISO(startTime) : startTime
  const end = typeof endTime === 'string' ? parseISO(endTime) : endTime
  
  if (includeDate) {
    return `${format(start, 'EEE, MMM d')} • ${format(start, 'h:mm a')} - ${format(end, 'h:mm a')}`
  }
  
  return `${format(start, 'h:mm a')} - ${format(end, 'h:mm a')}`
}

/**
 * Get booking duration in hours
 */
export function getBookingDurationHours(
  startTime: string | Date, 
  endTime: string | Date
): number {
  const start = typeof startTime === 'string' ? parseISO(startTime) : startTime
  const end = typeof endTime === 'string' ? parseISO(endTime) : endTime
  
  return differenceInHours(end, start)
}

/**
 * Format booking duration for display
 */
export function formatBookingDuration(
  startTime: string | Date, 
  endTime: string | Date
): string {
  const durationHours = getBookingDurationHours(startTime, endTime)
  
  if (durationHours === 1) {
    return '1 hour'
  }
  
  return `${durationHours} hours`
}

/**
 * Get booking status display info
 */
export function getBookingStatusInfo(status: string): {
  label: string
  variant: 'default' | 'secondary' | 'destructive' | 'outline'
  description: string
} {
  switch (status) {
    case 'pending':
      return {
        label: 'Pending',
        variant: 'secondary',
        description: 'Waiting for venue owner approval'
      }
    case 'confirmed':
      return {
        label: 'Confirmed',
        variant: 'default',
        description: 'Your booking has been confirmed'
      }
    case 'rejected':
      return {
        label: 'Rejected',
        variant: 'destructive',
        description: 'This booking was not approved'
      }
    case 'expired':
      return {
        label: 'Expired',
        variant: 'outline',
        description: 'This booking request has expired'
      }
    default:
      return {
        label: 'Unknown',
        variant: 'outline',
        description: 'Unknown booking status'
      }
  }
}

/**
 * Generate end time based on start time and duration
 */
export function generateEndTime(startTime: string | Date, durationHours: number): Date {
  const start = typeof startTime === 'string' ? parseISO(startTime) : startTime
  return addHours(start, durationHours)
}

/**
 * Combine date and time into ISO string
 */
export function combineDateAndTime(date: string, time: string): string {
  // Parse the time (HH:MM format) and combine with date
  const timeDate = parse(time, 'HH:mm', new Date(date))
  return timeDate.toISOString()
}

/**
 * Format price for display with Indian Rupee symbol
 */
export function formatPrice(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount)
}

/**
 * Validate if booking time is in the future
 */
export function isBookingTimeValid(startTime: string | Date): boolean {
  const start = typeof startTime === 'string' ? parseISO(startTime) : startTime
  const now = new Date()
  const hoursFromNow = differenceInHours(start, now)
  
  return hoursFromNow >= 2 // Must be at least 2 hours in advance
}

/**
 * Get time slots for a day in HH:MM format
 */
export function generateTimeOptions(
  startHour: number = 6, 
  endHour: number = 23, 
  intervalMinutes: number = 30
): string[] {
  const times: string[] = []
  
  for (let hour = startHour; hour <= endHour; hour++) {
    for (let minute = 0; minute < 60; minute += intervalMinutes) {
      // Don't add times after the end hour
      if (hour === endHour && minute > 0) break
      
      const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
      times.push(timeString)
    }
  }
  
  return times
}

/**
 * Get user display name for booking
 */
export function getBookingContactName(
  contactName?: string,
  userDisplayName?: string
): string {
  return contactName || userDisplayName || 'Guest'
}

/**
 * Truncate text with ellipsis
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength) + '...'
} 