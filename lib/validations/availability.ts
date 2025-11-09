import { z } from 'zod'

// Date validation helper
const dateStringSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, {
  message: 'Date must be in YYYY-MM-DD format'
})

// ISO datetime validation helper
const isoDateTimeSchema = z.string().datetime({
  message: 'Must be a valid ISO datetime string'
})

// Venue ID validation
const venueIdSchema = z.coerce.number().positive({
  message: 'Venue ID must be a positive number'
})

// Slot duration validation (15 min to 8 hours)
const slotDurationSchema = z.coerce.number().min(15).max(480).optional().default(60)

export const availabilityRequestSchema = z.object({
  venue_id: venueIdSchema,
  date: dateStringSchema,
  slot_duration: slotDurationSchema,
})

export const availabilityRangeRequestSchema = z.object({
  venue_id: venueIdSchema,
  start_date: dateStringSchema,
  end_date: dateStringSchema,
  slot_duration: slotDurationSchema,
}).refine((data) => {
  const startDate = new Date(data.start_date)
  const endDate = new Date(data.end_date)
  return startDate <= endDate
}, {
  message: 'Start date must be before or equal to end date',
  path: ['end_date']
}).refine((data) => {
  const startDate = new Date(data.start_date)
  const endDate = new Date(data.end_date)
  const diffDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))
  return diffDays <= 30
}, {
  message: 'Date range cannot exceed 30 days',
  path: ['end_date']
})

export const timeSlotRequestSchema = z.object({
  venue_id: venueIdSchema,
  start_time: isoDateTimeSchema,
  end_time: isoDateTimeSchema,
}).refine((data) => {
  const startTime = new Date(data.start_time)
  const endTime = new Date(data.end_time)
  return startTime < endTime
}, {
  message: 'Start time must be before end time',
  path: ['end_time']
}).refine((data) => {
  const startTime = new Date(data.start_time)
  const endTime = new Date(data.end_time)
  const diffHours = (endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60)
  return diffHours <= 12
}, {
  message: 'Booking duration cannot exceed 12 hours',
  path: ['end_time']
}).refine((data) => {
  const startTime = new Date(data.start_time)
  const endTime = new Date(data.end_time)
  const diffMinutes = (endTime.getTime() - startTime.getTime()) / (1000 * 60)
  return diffMinutes >= 60
}, {
  message: 'Booking duration must be at least 1 hour',
  path: ['end_time']
})

// Export types for use in actions
export type AvailabilityRequestInput = z.infer<typeof availabilityRequestSchema>
export type AvailabilityRangeRequestInput = z.infer<typeof availabilityRangeRequestSchema>
export type TimeSlotRequestInput = z.infer<typeof timeSlotRequestSchema> 