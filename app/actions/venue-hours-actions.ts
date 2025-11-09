'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { getCurrentUser } from '@/lib/server-user-utils'
import { VenueHours, VenueHoursFormData } from '@/lib/types/database'
import { z } from 'zod'

// Validation schema
const venueHoursSchema = z.object({
  weekday: z.number().min(0).max(6),
  open_time: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format'),
  close_time: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format'),
})

/**
 * Get venue hours for a specific venue
 */
export async function getVenueHoursAction(venueId: number): Promise<{
  success: boolean;
  data?: VenueHours[];
  error?: string;
}> {
  try {
    if (!venueId || venueId <= 0) {
      throw new Error('Invalid venue ID')
    }

    const supabase = await createClient()
    
    const { data, error } = await supabase
      .from('venue_hours')
      .select('*')
      .eq('venue_id', venueId)
      .order('weekday')
    
    if (error) {
      throw new Error(`Failed to fetch venue hours: ${error.message}`)
    }
    
    return { success: true, data: data || [] }
    
  } catch (error) {
    console.error('Get venue hours error:', error)
    
    if (error instanceof Error) {
      return { success: false, error: error.message }
    }
    
    return { success: false, error: 'Failed to fetch venue hours' }
  }
}

/**
 * Create venue hours
 */
export async function createVenueHoursAction(
  venueId: number, 
  hoursData: VenueHoursFormData
): Promise<{
  success: boolean;
  data?: VenueHours;
  error?: string;
}> {
  try {
    if (!venueId || venueId <= 0) {
      throw new Error('Invalid venue ID')
    }

    // Validate input data
    const validatedData = venueHoursSchema.parse(hoursData)

    // Get current user
    const { user, isAuthenticated } = await getCurrentUser()
    
    if (!isAuthenticated || !user) {
      return { success: false, error: 'You must be logged in to manage venue hours' }
    }

    const supabase = await createClient()

    // Verify venue ownership
    const { data: venue, error: venueError } = await supabase
      .from('venues')
      .select('owner_id')
      .eq('id', venueId)
      .single()

    if (venueError || !venue) {
      return { success: false, error: 'Venue not found' }
    }

    if (venue.owner_id !== user.id) {
      return { success: false, error: 'You can only manage hours for your own venues' }
    }
    
    const { data, error } = await supabase
      .from('venue_hours')
      .insert({
        venue_id: venueId,
        weekday: validatedData.weekday,
        open_time: validatedData.open_time,
        close_time: validatedData.close_time
      })
      .select()
      .single()
    
    if (error) {
      // Check for unique constraint violation (same weekday for same venue)
      if (error.code === '23505') {
        return { success: false, error: 'Hours already exist for this day. Please update the existing hours instead.' }
      }
      throw new Error(`Failed to create venue hours: ${error.message}`)
    }
    
    // Revalidate related pages
    revalidatePath(`/venues/${venueId}`)
    revalidatePath(`/venues/${venueId}/hours`)
    
    return { success: true, data }
    
  } catch (error) {
    console.error('Create venue hours error:', error)
    
    if (error instanceof z.ZodError) {
      return { success: false, error: error.errors[0].message }
    }
    
    if (error instanceof Error) {
      return { success: false, error: error.message }
    }
    
    return { success: false, error: 'Failed to create venue hours' }
  }
}

/**
 * Update venue hours
 */
export async function updateVenueHoursAction(
  hoursId: number, 
  hoursData: Partial<VenueHoursFormData>
): Promise<{
  success: boolean;
  data?: VenueHours;
  error?: string;
}> {
  try {
    if (!hoursId || hoursId <= 0) {
      throw new Error('Invalid hours ID')
    }

    // Validate input data (partial validation)
    const validationData: Partial<VenueHoursFormData> = {}
    if (hoursData.weekday !== undefined) validationData.weekday = hoursData.weekday
    if (hoursData.open_time !== undefined) validationData.open_time = hoursData.open_time
    if (hoursData.close_time !== undefined) validationData.close_time = hoursData.close_time

    if (Object.keys(validationData).length > 0) {
      const validatedData = venueHoursSchema.partial().parse(validationData)
      Object.assign(hoursData, validatedData)
    }

    // Get current user
    const { user, isAuthenticated } = await getCurrentUser()
    
    if (!isAuthenticated || !user) {
      return { success: false, error: 'You must be logged in to manage venue hours' }
    }

    const supabase = await createClient()

    // Get existing hours and verify ownership
    const { data: existingHours, error: fetchError } = await supabase
      .from('venue_hours')
      .select(`
        *,
        venue:venues (
          owner_id
        )
      `)
      .eq('id', hoursId)
      .single()

    if (fetchError || !existingHours) {
      return { success: false, error: 'Venue hours not found' }
    }

    const venue = existingHours.venue as unknown as { owner_id: string }
    if (!venue || venue.owner_id !== user.id) {
      return { success: false, error: 'You can only manage hours for your own venues' }
    }
    
    const { data, error } = await supabase
      .from('venue_hours')
      .update(hoursData)
      .eq('id', hoursId)
      .select()
      .single()
    
    if (error) {
      throw new Error(`Failed to update venue hours: ${error.message}`)
    }
    
    // Revalidate related pages
    revalidatePath(`/venues/${existingHours.venue_id}`)
    revalidatePath(`/venues/${existingHours.venue_id}/hours`)
    
    return { success: true, data }
    
  } catch (error) {
    console.error('Update venue hours error:', error)
    
    if (error instanceof z.ZodError) {
      return { success: false, error: error.errors[0].message }
    }
    
    if (error instanceof Error) {
      return { success: false, error: error.message }
    }
    
    return { success: false, error: 'Failed to update venue hours' }
  }
}

/**
 * Delete venue hours
 */
export async function deleteVenueHoursAction(hoursId: number): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    if (!hoursId || hoursId <= 0) {
      throw new Error('Invalid hours ID')
    }

    // Get current user
    const { user, isAuthenticated } = await getCurrentUser()
    
    if (!isAuthenticated || !user) {
      return { success: false, error: 'You must be logged in to manage venue hours' }
    }

    const supabase = await createClient()

    // Get existing hours and verify ownership
    const { data: existingHours, error: fetchError } = await supabase
      .from('venue_hours')
      .select(`
        venue_id,
        venue:venues (
          owner_id
        )
      `)
      .eq('id', hoursId)
      .single()

    if (fetchError || !existingHours) {
      return { success: false, error: 'Venue hours not found' }
    }

    const venue = existingHours.venue as unknown as { owner_id: string }
    if (!venue || venue.owner_id !== user.id) {
      return { success: false, error: 'You can only manage hours for your own venues' }
    }
    
    const { error } = await supabase
      .from('venue_hours')
      .delete()
      .eq('id', hoursId)
    
    if (error) {
      throw new Error(`Failed to delete venue hours: ${error.message}`)
    }
    
    // Revalidate related pages
    revalidatePath(`/venues/${existingHours.venue_id}`)
    revalidatePath(`/venues/${existingHours.venue_id}/hours`)
    
    return { success: true }
    
  } catch (error) {
    console.error('Delete venue hours error:', error)
    
    if (error instanceof Error) {
      return { success: false, error: error.message }
    }
    
    return { success: false, error: 'Failed to delete venue hours' }
  }
} 