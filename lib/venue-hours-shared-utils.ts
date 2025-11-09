import { VenueHours } from '@/lib/types/database'

// Utility function to format hours for display
export function formatTimeRange(openTime: string, closeTime: string): string {
  return `${openTime} - ${closeTime}`
}

// Utility function to check if venue is open on a specific day
export function isVenueOpenOnDay(hours: VenueHours[], weekday: number): boolean {
  return hours.some(h => h.weekday === weekday)
}

// Get opening hours for a specific day
export function getHoursForDay(hours: VenueHours[], weekday: number): VenueHours | null {
  return hours.find(h => h.weekday === weekday) || null
} 