import { createClient } from '@/lib/supabase/server'
import { VenueHours, VenueHoursFormData } from '@/lib/types/database'

export async function getVenueHours(venueId: number): Promise<VenueHours[]> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('venue_hours')
    .select('*')
    .eq('venue_id', venueId)
    .order('weekday')
  
  if (error) {
    console.error('Error fetching venue hours:', error)
    throw new Error(error.message)
  }
  
  return data || []
}

export async function createVenueHours(venueId: number, hoursData: VenueHoursFormData): Promise<VenueHours> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('venue_hours')
    .insert({
      venue_id: venueId,
      weekday: hoursData.weekday,
      open_time: hoursData.open_time,
      close_time: hoursData.close_time
    })
    .select()
    .single()
  
  if (error) {
    console.error('Error creating venue hours:', error)
    throw new Error(error.message)
  }
  
  return data
}

export async function updateVenueHours(hoursId: number, hoursData: Partial<VenueHoursFormData>): Promise<VenueHours> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('venue_hours')
    .update(hoursData)
    .eq('id', hoursId)
    .select()
    .single()
  
  if (error) {
    console.error('Error updating venue hours:', error)
    throw new Error(error.message)
  }
  
  return data
}

export async function deleteVenueHours(hoursId: number): Promise<void> {
  const supabase = await createClient()
  
  const { error } = await supabase
    .from('venue_hours')
    .delete()
    .eq('id', hoursId)
  
  if (error) {
    console.error('Error deleting venue hours:', error)
    throw new Error(error.message)
  }
}

export async function deleteAllVenueHours(venueId: number): Promise<void> {
  const supabase = await createClient()
  
  const { error } = await supabase
    .from('venue_hours')
    .delete()
    .eq('venue_id', venueId)
  
  if (error) {
    console.error('Error deleting all venue hours:', error)
    throw new Error(error.message)
  }
}

// Re-export shared utilities for convenience
export { formatTimeRange, isVenueOpenOnDay, getHoursForDay } from '@/lib/venue-hours-shared-utils' 