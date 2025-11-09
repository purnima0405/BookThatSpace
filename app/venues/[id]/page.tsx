import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getVenueHours } from '@/lib/venue-hours-utils'
import { VenueDetailClient } from '@/app/venues/components/venue-detail-client'

interface VenuePageProps {
  params: Promise<{
    id: string
  }>
}

export default async function VenuePage({ params }: VenuePageProps) {
  const { id } = await params
  const supabase = await createClient()
  
  // Fetch venue data
  const { data: venue, error } = await supabase
    .from('venues')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !venue) {
    notFound()
  }

  // Fetch venue hours
  const venueHours = await getVenueHours(venue.id)

  // Get current user to check if they're the owner
  const { data: { user } } = await supabase.auth.getUser()
  const isOwner = user?.id === venue.owner_id

  return <VenueDetailClient venue={venue} venueHours={venueHours} isOwner={isOwner} />
}

export async function generateMetadata({ params }: VenuePageProps) {
  const { id } = await params
  const supabase = await createClient()
  
  const { data: venue } = await supabase
    .from('venues')
    .select('name, description')
    .eq('id', id)
    .single()

  if (!venue) {
    return {
      title: 'Venue Not Found'
    }
  }

  return {
    title: `${venue.name} - BookThatSpace`,
    description: venue.description || `Book ${venue.name} for your next event`,
  }
} 