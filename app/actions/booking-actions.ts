'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { getCurrentUser } from '@/lib/server-user-utils'
import { 
  bookingRequestSchema,
  type BookingRequestInput 
} from '@/app/venues/[id]/book/lib/booking-validations'
import { 
  checkTimeSlotAvailabilityAction 
} from '@/app/actions/availability-actions'
import { calculateBookingPrice } from '@/app/venues/[id]/book/lib/booking-utils'

/**
 * Create a new booking request
 */
export async function createBookingAction(input: BookingRequestInput) {
  try {
    // Server-side validation
    const validatedData = bookingRequestSchema.parse(input)
    
    // Get current user
    const { user, isAuthenticated } = await getCurrentUser()
    
    if (!isAuthenticated || !user) {
      return { success: false, error: 'You must be logged in to make a booking' }
    }
    
    // Create server client
    const supabase = await createClient()
    
    // First, verify the venue exists and get its details
    const { data: venue, error: venueError } = await supabase
      .from('venues')
      .select('id, name, hourly_price, capacity')
      .eq('id', validatedData.venue_id)
      .single()
    
    if (venueError || !venue) {
      return { success: false, error: 'Venue not found' }
    }
    
    // Check if the time slot is still available
    const availabilityCheck = await checkTimeSlotAvailabilityAction({
      venue_id: validatedData.venue_id,
      start_time: validatedData.starts_at,
      end_time: validatedData.ends_at
    })
    
    if (!availabilityCheck.success || !availabilityCheck.data?.is_available) {
      return { 
        success: false, 
        error: 'This time slot is no longer available. Please select a different time.',
        suggested_alternatives: availabilityCheck.data?.suggested_alternatives
      }
    }
    
    // Calculate total amount
    const totalAmount = venue.hourly_price 
      ? calculateBookingPrice(validatedData.starts_at, validatedData.ends_at, venue.hourly_price)
      : 0
    
    // Check capacity if provided
    if (validatedData.expected_guests && venue.capacity && validatedData.expected_guests > venue.capacity) {
      return { 
        success: false, 
        error: `Expected guests (${validatedData.expected_guests}) exceeds venue capacity (${venue.capacity})` 
      }
    }
    
    // Create the booking
    const { data: booking, error: bookingError } = await supabase
      .from('bookings')
      .insert({
        venue_id: validatedData.venue_id,
        organiser_id: user.id,
        starts_at: validatedData.starts_at,
        ends_at: validatedData.ends_at,
        total_amount: totalAmount,
        booking_status: 'pending',
        payment_status: 'unpaid',
        // Store contact and event details in metadata for now
        // In future, we might want separate tables for this
      })
      .select()
      .single()
    
    if (bookingError) {
      // Check if it's a unique constraint violation (booking conflict)
      if (bookingError.code === '23505') {
        return { 
          success: false, 
          error: 'This time slot has been booked by someone else. Please select a different time.' 
        }
      }
      
      throw new Error(`Failed to create booking: ${bookingError.message}`)
    }
    
    if (!booking) {
      throw new Error('Failed to create booking - no data returned')
    }
    
    // TODO: Send email notification to venue owner and organiser
    // TODO: Create booking contact details in separate table
    
    // Revalidate relevant pages
    revalidatePath(`/venues/${validatedData.venue_id}`)
    revalidatePath('/bookings')
    
    // Return success with booking ID for client-side redirect
    return { success: true, bookingId: booking.id, data: booking }
    
  } catch (error) {
    console.error('Create booking error:', error)
    
    if (error instanceof Error) {
      return { success: false, error: error.message }
    }
    
    return { success: false, error: 'Failed to create booking. Please try again.' }
  }
  
  // This should never be reached, but just in case
  return { success: false, error: 'Unknown error occurred' }
}

/**
 * Get booking details by ID
 */
export async function getBookingAction(bookingId: number) {
  try {
    if (!bookingId || bookingId <= 0) {
      throw new Error('Invalid booking ID')
    }
    
    // Get current user
    const { user, isAuthenticated } = await getCurrentUser()
    
    if (!isAuthenticated || !user) {
      return { success: false, error: 'You must be logged in to view this booking' }
    }
    
    const supabase = await createClient()
    
    // Get booking with venue details
    const { data: booking, error: bookingError } = await supabase
      .from('bookings')
      .select(`
        *,
        venue:venues (
          id,
          name,
          description,
          city,
          address,
          hourly_price,
          capacity,
          owner_id
        )
      `)
      .eq('id', bookingId)
      .single()
    
    if (bookingError || !booking) {
      return { success: false, error: 'Booking not found' }
    }
    
    // Check if user has access to this booking
    // (either they made the booking or they own the venue)
    const hasAccess = booking.organiser_id === user.id || 
                     (booking.venue && booking.venue.owner_id === user.id)
    
    if (!hasAccess) {
      return { success: false, error: 'You do not have access to this booking' }
    }
    
    return { success: true, data: booking }
    
  } catch (error) {
    console.error('Get booking error:', error)
    
    if (error instanceof Error) {
      return { success: false, error: error.message }
    }
    
    return { success: false, error: 'Failed to fetch booking details' }
  }
}

/**
 * Cancel a booking (only by the organiser)
 */
export async function cancelBookingAction(bookingId: number) {
  try {
    if (!bookingId || bookingId <= 0) {
      throw new Error('Invalid booking ID')
    }
    
    // Get current user
    const { user, isAuthenticated } = await getCurrentUser()
    
    if (!isAuthenticated || !user) {
      return { success: false, error: 'You must be logged in to cancel a booking' }
    }
    
    const supabase = await createClient()
    
    // Get the booking to verify ownership and status
    const { data: booking, error: fetchError } = await supabase
      .from('bookings')
      .select('id, organiser_id, booking_status, venue_id')
      .eq('id', bookingId)
      .single()
    
    if (fetchError || !booking) {
      return { success: false, error: 'Booking not found' }
    }
    
    // Check if user owns this booking
    if (booking.organiser_id !== user.id) {
      return { success: false, error: 'You can only cancel your own bookings' }
    }
    
    // Check if booking can be cancelled
    if (booking.booking_status !== 'pending' && booking.booking_status !== 'confirmed') {
      return { success: false, error: 'This booking cannot be cancelled' }
    }
    
    // Update booking status to expired (we use expired to indicate cancelled)
    const { error: updateError } = await supabase
      .from('bookings')
      .update({ 
        booking_status: 'expired',
        updated_at: new Date().toISOString()
      })
      .eq('id', bookingId)
    
    if (updateError) {
      throw new Error(`Failed to cancel booking: ${updateError.message}`)
    }
    
    // TODO: Send cancellation email notification
    
    // Revalidate relevant pages
    revalidatePath(`/venues/${booking.venue_id}`)
    revalidatePath('/bookings')
    revalidatePath(`/bookings/${bookingId}`)
    
    return { success: true, message: 'Booking cancelled successfully' }
    
  } catch (error) {
    console.error('Cancel booking error:', error)
    
    if (error instanceof Error) {
      return { success: false, error: error.message }
    }
    
    return { success: false, error: 'Failed to cancel booking' }
  }
}

/**
 * Get all bookings for the current user with optional filtering
 */
export async function getUserBookingsAction(filters?: {
  status?: string
  venue_id?: number
  limit?: number
  offset?: number
}) {
  try {
    // Get current user
    const { user, isAuthenticated } = await getCurrentUser()
    
    if (!isAuthenticated || !user) {
      return { success: false, error: 'You must be logged in to view your bookings' }
    }
    
    const supabase = await createClient()
    
    // Build query
    let query = supabase
      .from('bookings')
      .select(`
        *,
        venue:venues (
          id,
          name,
          city,
          address,
          hourly_price,
          capacity,
          owner_id
        )
      `)
      .eq('organiser_id', user.id)
      .order('starts_at', { ascending: false })
    
    // Apply filters
    if (filters?.status && filters.status !== 'all') {
      query = query.eq('booking_status', filters.status)
    }
    
    if (filters?.venue_id) {
      query = query.eq('venue_id', filters.venue_id)
    }
    
    if (filters?.limit) {
      query = query.limit(filters.limit)
    }
    
    if (filters?.offset) {
      query = query.range(filters.offset, filters.offset + (filters.limit || 10) - 1)
    }
    
    const { data: bookings, error: bookingsError } = await query
    
    if (bookingsError) {
      throw new Error(`Failed to fetch bookings: ${bookingsError.message}`)
    }
    
    return { success: true, data: bookings || [] }
    
  } catch (error) {
    console.error('Get user bookings error:', error)
    
    if (error instanceof Error) {
      return { success: false, error: error.message }
    }
    
    return { success: false, error: 'Failed to fetch your bookings' }
  }
}

/**
 * Get booking summary statistics for the current user
 */
export async function getBookingsSummaryAction() {
  try {
    // Get current user
    const { user, isAuthenticated } = await getCurrentUser()
    
    if (!isAuthenticated || !user) {
      return { success: false, error: 'You must be logged in to view booking summary' }
    }
    
    const supabase = await createClient()
    
    // Get all bookings for the user
    const { data: bookings, error: bookingsError } = await supabase
      .from('bookings')
      .select('booking_status, starts_at, total_amount')
      .eq('organiser_id', user.id)
    
    if (bookingsError) {
      throw new Error(`Failed to fetch booking summary: ${bookingsError.message}`)
    }
    
    if (!bookings) {
      return { 
        success: true, 
        data: { 
          total: 0, 
          pending: 0, 
          confirmed: 0, 
          rejected: 0, 
          expired: 0,
          upcoming: 0,
          totalSpent: 0
        } 
      }
    }
    
    const now = new Date()
    
    // Calculate summary statistics
    const summary = bookings.reduce((acc, booking) => {
      // Count by status
      if (booking.booking_status === 'pending') acc.pending += 1
      else if (booking.booking_status === 'confirmed') acc.confirmed += 1
      else if (booking.booking_status === 'rejected') acc.rejected += 1
      else if (booking.booking_status === 'expired') acc.expired += 1
      
      acc.total += 1
      
      // Count upcoming bookings (confirmed bookings in the future)
      if (booking.booking_status === 'confirmed' && new Date(booking.starts_at) > now) {
        acc.upcoming += 1
      }
      
      // Calculate total spent (confirmed bookings only)
      if (booking.booking_status === 'confirmed' && booking.total_amount) {
        acc.totalSpent += booking.total_amount
      }
      
      return acc
    }, {
      total: 0,
      pending: 0,
      confirmed: 0,
      rejected: 0,
      expired: 0,
      upcoming: 0,
      totalSpent: 0
    })
    
    return { success: true, data: summary }
    
  } catch (error) {
    console.error('Get bookings summary error:', error)
    
    if (error instanceof Error) {
      return { success: false, error: error.message }
    }
    
    return { success: false, error: 'Failed to fetch booking summary' }
  }
}

/**
 * Get all bookings for venues owned by the current user
 */
export async function getOwnerBookingsAction(filters?: {
  status?: string
  venue_id?: number
  limit?: number
  offset?: number
}) {
  try {
    // Get current user
    const { user, isAuthenticated } = await getCurrentUser()
    
    if (!isAuthenticated || !user) {
      return { success: false, error: 'You must be logged in to view bookings' }
    }
    
    const supabase = await createClient()
    
    // Build query for bookings on venues owned by current user
    let query = supabase
      .from('bookings')
      .select(`
        *,
        venue:venues!inner (
          id,
          name,
          city,
          address,
          hourly_price,
          capacity,
          owner_id
        ),
        organiser:users!organiser_id (
          id,
          name,
          email
        )
      `)
      .eq('venue.owner_id', user.id)
      .order('created_at', { ascending: false })
    
    // Apply filters
    if (filters?.status && filters.status !== 'all') {
      query = query.eq('booking_status', filters.status)
    }
    
    if (filters?.venue_id) {
      query = query.eq('venue_id', filters.venue_id)
    }
    
    if (filters?.limit) {
      query = query.limit(filters.limit)
    }
    
    if (filters?.offset) {
      query = query.range(filters.offset, filters.offset + (filters.limit || 10) - 1)
    }
    
    const { data: bookings, error: bookingsError } = await query
    
    if (bookingsError) {
      throw new Error(`Failed to fetch bookings: ${bookingsError.message}`)
    }
    
    return { success: true, data: bookings || [] }
    
  } catch (error) {
    console.error('Get owner bookings error:', error)
    
    if (error instanceof Error) {
      return { success: false, error: error.message }
    }
    
    return { success: false, error: 'Failed to fetch bookings' }
  }
}

/**
 * Approve a pending booking (owner only)
 */
export async function approveBookingAction(bookingId: number) {
  try {
    if (!bookingId || bookingId <= 0) {
      throw new Error('Invalid booking ID')
    }
    
    // Get current user
    const { user, isAuthenticated } = await getCurrentUser()
    
    if (!isAuthenticated || !user) {
      return { success: false, error: 'You must be logged in to approve bookings' }
    }
    
    const supabase = await createClient()
    
    // Get the booking with venue details to verify ownership
    const { data: booking, error: fetchError } = await supabase
      .from('bookings')
      .select(`
        id,
        booking_status,
        venue_id,
        starts_at,
        ends_at,
        venue:venues (
          id,
          owner_id,
          name
        )
      `)
      .eq('id', bookingId)
      .single()
    
    if (fetchError || !booking) {
      return { success: false, error: 'Booking not found' }
    }
    
    // Check if user owns the venue
    const venue = booking.venue as unknown as { owner_id: string }
    if (!venue || venue.owner_id !== user.id) {
      return { success: false, error: 'You can only approve bookings for your own venues' }
    }
    
    // Check if booking is still pending
    if (booking.booking_status !== 'pending') {
      return { success: false, error: 'Only pending bookings can be approved' }
    }
    
    // Check if booking time is still in the future
    const now = new Date()
    const bookingStart = new Date(booking.starts_at)
    if (bookingStart <= now) {
      return { success: false, error: 'Cannot approve bookings that have already started' }
    }
    
    // Update booking status to confirmed
    const { error: updateError } = await supabase
      .from('bookings')
      .update({ 
        booking_status: 'confirmed',
        updated_at: new Date().toISOString()
      })
      .eq('id', bookingId)
    
    if (updateError) {
      throw new Error(`Failed to approve booking: ${updateError.message}`)
    }
    
    // TODO: Send confirmation email notification in Phase 6
    
    // Revalidate relevant pages
    revalidatePath('/dashboard')
    revalidatePath('/dashboard/bookings')
    revalidatePath(`/venues/${booking.venue_id}`)
    revalidatePath(`/bookings/${bookingId}`)
    
    return { success: true, message: 'Booking approved successfully' }
    
  } catch (error) {
    console.error('Approve booking error:', error)
    
    if (error instanceof Error) {
      return { success: false, error: error.message }
    }
    
    return { success: false, error: 'Failed to approve booking' }
  }
}

/**
 * Reject a pending booking (owner only)
 */
export async function rejectBookingAction(bookingId: number) {
  try {
    if (!bookingId || bookingId <= 0) {
      throw new Error('Invalid booking ID')
    }
    
    // Get current user
    const { user, isAuthenticated } = await getCurrentUser()
    
    if (!isAuthenticated || !user) {
      return { success: false, error: 'You must be logged in to reject bookings' }
    }
    
    const supabase = await createClient()
    
    // Get the booking with venue details to verify ownership
    const { data: booking, error: fetchError } = await supabase
      .from('bookings')
      .select(`
        id,
        booking_status,
        venue_id,
        venue:venues (
          id,
          owner_id,
          name
        )
      `)
      .eq('id', bookingId)
      .single()
    
    if (fetchError || !booking) {
      return { success: false, error: 'Booking not found' }
    }
    
    // Check if user owns the venue
    const venue = booking.venue as unknown as { owner_id: string }
    if (!venue || venue.owner_id !== user.id) {
      return { success: false, error: 'You can only reject bookings for your own venues' }
    }
    
    // Check if booking is still pending
    if (booking.booking_status !== 'pending') {
      return { success: false, error: 'Only pending bookings can be rejected' }
    }
    
    // Update booking status to rejected
    const { error: updateError } = await supabase
      .from('bookings')
      .update({ 
        booking_status: 'rejected',
        updated_at: new Date().toISOString()
      })
      .eq('id', bookingId)
    
    if (updateError) {
      throw new Error(`Failed to reject booking: ${updateError.message}`)
    }
    
    // TODO: Send rejection email notification in Phase 6
    
    // Revalidate relevant pages
    revalidatePath('/dashboard')
    revalidatePath('/dashboard/bookings')
    revalidatePath(`/venues/${booking.venue_id}`)
    revalidatePath(`/bookings/${bookingId}`)
    
    return { success: true, message: 'Booking rejected successfully' }
    
  } catch (error) {
    console.error('Reject booking error:', error)
    
    if (error instanceof Error) {
      return { success: false, error: error.message }
    }
    
    return { success: false, error: 'Failed to reject booking' }
  }
} 