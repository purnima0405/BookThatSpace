'use server'

import { createClient } from '@/lib/supabase/server'
import { VenueHours, VenueHoursFormData } from '@/lib/types/database'
import { revalidatePath } from 'next/cache'

export async function createVenueHoursAction(venueId: number, formData: VenueHoursFormData): Promise<VenueHours> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('venue_hours')
    .insert({
      venue_id: venueId,
      weekday: formData.weekday,
      open_time: formData.open_time,
      close_time: formData.close_time
    })
    .select()
    .single()
  
  if (error) {
    console.error('Error creating venue hours:', error)
    throw new Error(error.message)
  }
  
  // Revalidate the venue hours page
  revalidatePath(`/venues/${venueId}/hours`)
  revalidatePath(`/venues/${venueId}`)
  
  return data
}

export async function updateVenueHoursAction(hoursId: number, venueId: number, formData: Partial<VenueHoursFormData>): Promise<VenueHours> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('venue_hours')
    .update(formData)
    .eq('id', hoursId)
    .select()
    .single()
  
  if (error) {
    console.error('Error updating venue hours:', error)
    throw new Error(error.message)
  }
  
  // Revalidate the venue hours page
  revalidatePath(`/venues/${venueId}/hours`)
  revalidatePath(`/venues/${venueId}`)
  
  return data
}

export async function deleteVenueHoursAction(hoursId: number, venueId: number): Promise<void> {
  const supabase = await createClient()
  
  const { error } = await supabase
    .from('venue_hours')
    .delete()
    .eq('id', hoursId)
  
  if (error) {
    console.error('Error deleting venue hours:', error)
    throw new Error(error.message)
  }
  
  // Revalidate the venue hours page
  revalidatePath(`/venues/${venueId}/hours`)
  revalidatePath(`/venues/${venueId}`)
} 