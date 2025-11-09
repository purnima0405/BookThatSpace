'use server'

import { createClient } from '@/lib/supabase/server'
import { getCurrentUser } from '@/lib/server-user-utils'
import { CreateVenueFormData, createVenueSchema } from '@/lib/validations/venue'
import { revalidatePath } from 'next/cache'

/**
 * Create a new venue
 */
export async function createVenueAction(formData: CreateVenueFormData) {
  try {
    // Server-side validation
    const validatedData = createVenueSchema.parse(formData)
    
    // Get current user
    const { user, isAuthenticated } = await getCurrentUser()
    
    if (!isAuthenticated || !user) {
      return { success: false, error: 'You must be logged in to create a venue' }
    }
    
    // Create server client
    const supabase = await createClient()
    
    // Insert venue
    const { data: venue, error: venueError } = await supabase
      .from('venues')
      .insert([
        {
          owner_id: user.id,
          name: validatedData.name,
          description: validatedData.description,
          city: validatedData.city,
          address: validatedData.address,
          hourly_price: validatedData.hourly_price,
          capacity: validatedData.capacity,
          amenities: validatedData.amenities,
        }
      ])
      .select()
      .single()

    if (venueError) {
      // Handle specific database errors
      if (venueError.code === '23505') {
        return { success: false, error: 'A venue with this name already exists' }
      }
      
      throw new Error(`Failed to create venue: ${venueError.message}`)
    }

    if (!venue) {
      throw new Error('Failed to create venue - no data returned')
    }

    // Revalidate relevant pages
    revalidatePath('/venues')
    revalidatePath('/dashboard')
    revalidatePath('/dashboard/venues')
    revalidatePath(`/venues/${venue.id}`)
    
    return { success: true, data: venue }
    
  } catch (error) {
    console.error('Create venue error:', error)
    
    if (error instanceof Error) {
      // Handle validation errors
      if (error.message.includes('validation')) {
        return { success: false, error: 'Please check your input and try again' }
      }
      return { success: false, error: error.message }
    }
    
    return { success: false, error: 'Failed to create venue. Please try again.' }
  }
}

export async function updateVenueAction(
  venueId: string,
  formData: CreateVenueFormData
) {
  try {
    // Server-side validation
    const validatedData = createVenueSchema.parse(formData)
    
    // Create server client (with service role for auth)
    const supabase = await createClient()
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      throw new Error('Unauthorized')
    }
    
    // Verify venue ownership before update
    const { data: existingVenue, error: fetchError } = await supabase
      .from('venues')
      .select('owner_id')
      .eq('id', venueId)
      .single()
    
    if (fetchError || !existingVenue) {
      throw new Error('Venue not found')
    }
    
    if (existingVenue.owner_id !== user.id) {
      throw new Error('You can only edit your own venues')
    }
    
    // Perform the update
    const { data: updatedVenue, error: updateError } = await supabase
      .from('venues')
      .update({
        name: validatedData.name,
        description: validatedData.description,
        city: validatedData.city,
        address: validatedData.address,
        hourly_price: validatedData.hourly_price,
        capacity: validatedData.capacity,
        amenities: validatedData.amenities,
        updated_at: new Date().toISOString(),
      })
      .eq('id', venueId)
      .select()
      .single()
    
    if (updateError) {
      throw new Error(`Failed to update venue: ${updateError.message}`)
    }
    
    // Revalidate relevant pages to update cached data
    revalidatePath(`/venues/${venueId}`)
    revalidatePath('/venues')
    revalidatePath('/dashboard')
    revalidatePath('/dashboard/venues')
    
    return { success: true, venue: updatedVenue }
    
  } catch (error) {
    console.error('Venue update error:', error)
    
    if (error instanceof Error) {
      return { success: false, error: error.message }
    }
    
    return { success: false, error: 'Failed to update venue' }
  }
}

export async function deleteVenueAction(venueId: string) {
  try {
    const supabase = await createClient()
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      throw new Error('Unauthorized')
    }
    
    // Verify venue ownership before deletion
    const { data: existingVenue, error: fetchError } = await supabase
      .from('venues')
      .select('owner_id')
      .eq('id', venueId)
      .single()
    
    if (fetchError || !existingVenue) {
      throw new Error('Venue not found')
    }
    
    if (existingVenue.owner_id !== user.id) {
      throw new Error('You can only delete your own venues')
    }
    
    // Perform the deletion
    const { error: deleteError } = await supabase
      .from('venues')
      .delete()
      .eq('id', venueId)
    
    if (deleteError) {
      throw new Error(`Failed to delete venue: ${deleteError.message}`)
    }
    
    // Revalidate and redirect
    revalidatePath('/venues')
    revalidatePath('/dashboard')
    revalidatePath('/dashboard/venues')
    
    return { success: true }
    
  } catch (error) {
    console.error('Venue deletion error:', error)
    
    if (error instanceof Error) {
      return { success: false, error: error.message }
    }
    
    return { success: false, error: 'Failed to delete venue' }
  }
} 