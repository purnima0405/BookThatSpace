export interface VenueHours {
  id: number
  venue_id: number
  weekday: number // 0 = Sunday, 1 = Monday, etc.
  open_time: string // HH:MM format
  close_time: string // HH:MM format
}

export interface VenueHoursOverride {
  id: number
  venue_id: number
  date: string // YYYY-MM-DD format
  is_closed: boolean
  open_time: string | null // HH:MM format
  close_time: string | null // HH:MM format
}

export interface ExistingBooking {
  id: number
  venue_id: number
  starts_at: string // ISO string
  ends_at: string // ISO string
  booking_status: 'pending' | 'confirmed' | 'rejected' | 'expired'
}

export interface AvailabilitySlot {
  start_time: string // ISO string
  end_time: string // ISO string
  is_available: boolean
  conflict_reason?: 'booked' | 'outside_hours' | 'venue_closed'
  price?: number // calculated hourly price for this slot
}

export interface DayAvailability {
  date: string // YYYY-MM-DD format
  is_open: boolean
  open_time: string | null // HH:MM format
  close_time: string | null // HH:MM format
  slots: AvailabilitySlot[]
  total_available_slots: number
}

export interface AvailabilityRequest {
  venue_id: number
  date: string // YYYY-MM-DD format
  slot_duration?: number // minutes, default 60
}

export interface AvailabilityRangeRequest {
  venue_id: number
  start_date: string // YYYY-MM-DD format
  end_date: string // YYYY-MM-DD format
  slot_duration?: number // minutes, default 60
}

export interface TimeSlotRequest {
  venue_id: number
  start_time: string // ISO string
  end_time: string // ISO string
}

export interface AvailabilityResponse {
  venue_id: number
  availability: DayAvailability[]
  generated_at: string // ISO string
}

export interface TimeSlotAvailabilityResponse {
  venue_id: number
  start_time: string
  end_time: string
  is_available: boolean
  conflict_reason?: string
  suggested_alternatives?: AvailabilitySlot[]
}

export interface BookingConflict {
  type: 'booking_overlap' | 'outside_hours' | 'venue_closed'
  message: string
  conflicting_booking_id?: number
  suggested_times?: AvailabilitySlot[]
} 