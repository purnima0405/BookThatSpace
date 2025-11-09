import { Suspense } from 'react'
import { createClient } from '@/lib/supabase/server'
import { Venue } from '@/lib/types/database'
import { VenueSearchClient } from '@/app/venues/components/venue-search-client'
import { VenueListSkeleton } from '@/app/venues/components/venue-list-skeleton'
import { PageContainer } from '@/components/page-container'

// Revalidate venue data every 5 minutes (300 seconds)
export const revalidate = 300

interface VenuesPageProps {
  searchParams: Promise<{
    city?: string
    search?: string
  }>
}

async function getVenues(city?: string, search?: string): Promise<Venue[]> {
  const supabase = await createClient()
  
  let query = supabase
    .from('venues')
    .select('*')
    .order('created_at', { ascending: false })

  // Apply city filter if specified
  if (city && city !== 'all') {
    query = query.eq('city', city)
  }

  // Apply search filter if specified
  if (search) {
    query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%,address.ilike.%${search}%`)
  }

  const { data, error } = await query

  if (error) {
    console.error('Error fetching venues:', error)
    throw new Error('Failed to load venues')
  }

  return data || []
}

export default async function VenuesPage({ searchParams }: VenuesPageProps) {
  const { city, search } = await searchParams
  
  try {
    const venues = await getVenues(city, search)

    return (
      <PageContainer>
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Find Your Perfect Space</h1>
          <p className="text-muted-foreground">
            Discover amazing venues for your next event in Bangalore and Hyderabad
          </p>
        </div>

        <Suspense fallback={<VenueListSkeleton />}>
          <VenueSearchClient initialVenues={venues} initialCity={city} initialSearch={search} />
        </Suspense>
      </PageContainer>
    )
  } catch {
    return (
      <PageContainer>
        <div className="text-center py-12">
          <div className="bg-destructive/10 text-destructive rounded-lg p-6 inline-block">
            <h3 className="font-semibold mb-2">Error Loading Venues</h3>
            <p className="mb-4">Failed to load venues. Please try again later.</p>
          </div>
        </div>
      </PageContainer>
    )
  }
} 