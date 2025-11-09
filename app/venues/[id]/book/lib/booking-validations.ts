import { z } from 'zod'

// Venue ID validation
const venueIdSchema = z.coerce.number().positive({
  message: 'Venue ID must be a positive number'
})

// ISO datetime validation helper
const isoDateTimeSchema = z.string().datetime({
  message: 'Must be a valid ISO datetime string'
})

// Phone number validation (Indian format)
const phoneSchema = z.string()
  .regex(/^[6-9]\d{9}$/, {
    message: 'Please enter a valid 10-digit mobile number'
  })
  .or(z.string().regex(/^(\+91)?[6-9]\d{9}$/, {
    message: 'Please enter a valid mobile number'
  }))

// Name validation
const nameSchema = z.string()
  .min(2, { message: 'Name must be at least 2 characters' })
  .max(50, { message: 'Name must not exceed 50 characters' })
  .regex(/^[a-zA-Z\s]+$/, { message: 'Name can only contain letters and spaces' })

// Email validation
const emailSchema = z.string()
  .email({ message: 'Please enter a valid email address' })
  .max(100, { message: 'Email must not exceed 100 characters' })

// Booking request validation schema
export const bookingRequestSchema = z.object({
  venue_id: venueIdSchema,
  starts_at: isoDateTimeSchema,
  ends_at: isoDateTimeSchema,
  contact_name: nameSchema,
  contact_email: emailSchema,
  contact_phone: phoneSchema,
  special_requests: z.string()
    .max(500, { message: 'Special requests must not exceed 500 characters' })
    .optional(),
  event_type: z.string()
    .min(2, { message: 'Event type must be at least 2 characters' })
    .max(100, { message: 'Event type must not exceed 100 characters' })
    .optional(),
  expected_guests: z.coerce.number()
    .positive({ message: 'Expected guests must be a positive number' })
    .max(10000, { message: 'Expected guests seems unrealistic' })
    .optional(),
}).refine((data) => {
  const startTime = new Date(data.starts_at)
  const endTime = new Date(data.ends_at)
  return startTime < endTime
}, {
  message: 'Start time must be before end time',
  path: ['ends_at']
}).refine((data) => {
  const startTime = new Date(data.starts_at)
  const endTime = new Date(data.ends_at)
  const diffHours = (endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60)
  return diffHours <= 12
}, {
  message: 'Booking duration cannot exceed 12 hours',
  path: ['ends_at']
}).refine((data) => {
  const startTime = new Date(data.starts_at)
  const endTime = new Date(data.ends_at)
  const diffMinutes = (endTime.getTime() - startTime.getTime()) / (1000 * 60)
  return diffMinutes >= 60
}, {
  message: 'Booking duration must be at least 1 hour',
  path: ['ends_at']
}).refine((data) => {
  const startTime = new Date(data.starts_at)
  const now = new Date()
  const hoursFromNow = (startTime.getTime() - now.getTime()) / (1000 * 60 * 60)
  return hoursFromNow >= 2
}, {
  message: 'Booking must be at least 2 hours in advance',
  path: ['starts_at']
})

// Time slot selection validation (for the picker component)
export const timeSlotSelectionSchema = z.object({
  venue_id: venueIdSchema,
  selected_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'Date must be in YYYY-MM-DD format'
  }),
  start_time: z.string().regex(/^\d{2}:\d{2}$/, {
    message: 'Time must be in HH:MM format'
  }),
  duration_hours: z.coerce.number()
    .min(1, { message: 'Duration must be at least 1 hour' })
    .max(12, { message: 'Duration cannot exceed 12 hours' })
})

// Guest booking info validation (for logged-in users)
export const guestBookingInfoSchema = z.object({
  special_requests: z.string()
    .max(500, { message: 'Special requests must not exceed 500 characters' })
    .optional(),
  event_type: z.string()
    .min(2, { message: 'Event type must be at least 2 characters' })
    .max(100, { message: 'Event type must not exceed 100 characters' })
    .optional(),
  expected_guests: z.coerce.number()
    .positive({ message: 'Expected guests must be a positive number' })
    .max(10000, { message: 'Expected guests seems unrealistic' })
    .optional(),
})

// Export types for use in components and actions
export type BookingRequestInput = z.infer<typeof bookingRequestSchema>
export type TimeSlotSelectionInput = z.infer<typeof timeSlotSelectionSchema>
export type GuestBookingInfoInput = z.infer<typeof guestBookingInfoSchema> 