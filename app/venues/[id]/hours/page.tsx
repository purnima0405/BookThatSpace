import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { getCurrentUser } from '@/lib/server-user-utils'
import { getVenueHours } from '@/lib/venue-hours-utils'
import { VenueHoursManager } from '@/app/venues/components/venue-hours-manager'
import { Button } from '@/components/ui/button'
import { Breadcrumbs } from '@/components/breadcrumbs'
import { PageContainer } from '@/components/page-container'

interface VenueHoursPageProps {
  params: Promise<{
    id: string
  }>
}

export default async function VenueHoursPage({ params }: VenueHoursPageProps) {
  const { id } = await params
  const supabase = await createClient()
  
  // Fetch venue data and hours in parallel
  const venuePromise = supabase
    .from('venues')
    .select('id, name, owner_id')
    .eq('id', id)
    .single()
  
  const hoursPromise = getVenueHours(parseInt(id))
  
  const [{ data: venue, error }, initialHours] = await Promise.all([
    venuePromise,
    hoursPromise
  ])

  console.log('Venue Hours Page Debug:', { id, venue, error })

  if (error || !venue) {
    console.log('Venue not found:', { id, error })
    notFound()
  }

  // Get current user and check if they're the owner
  const userResponse = await getCurrentUser()
  const user = userResponse?.user
  
  console.log('User Response Debug:', { 
    fullResponse: userResponse,
    user: user,
    isAuthenticated: userResponse?.isAuthenticated,
    userId: user?.id,
    userEmail: user?.email
  })
  
  console.log('User check:', { 
    user: user ? { id: user.id, email: user.email } : null, 
    venueOwnerId: venue.owner_id,
    isOwner: user?.id === venue.owner_id 
  })
  
  if (!user) {
    console.log('No user logged in, redirecting to not found')
    notFound()
  }
  
  if (user.id !== venue.owner_id) {
    console.log('User is not owner of venue, redirecting to not found')
    notFound()
  }

  return (
    <PageContainer>
      {/* Breadcrumbs */}
      <Breadcrumbs className="mb-6" />
      
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-4">
          <Button variant="ghost" size="sm" asChild>
            <Link href={`/venues/${venue.id}`}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Venue
            </Link>
          </Button>
        </div>
        
        <h1 className="text-3xl font-bold mb-2">Manage Opening Hours</h1>
        <p className="text-muted-foreground">
          Set the operating hours for <span className="font-medium">{venue.name}</span>
        </p>
      </div>

      {/* Hours Manager */}
      <VenueHoursManager venueId={venue.id} initialHours={initialHours} />
    </PageContainer>
  )
}

export async function generateMetadata({ params }: VenueHoursPageProps) {
  const { id } = await params
  const supabase = await createClient()
  
  const { data: venue } = await supabase
    .from('venues')
    .select('name')
    .eq('id', id)
    .single()

  if (!venue) {
    return {
      title: 'Venue Not Found'
    }
  }

  return {
    title: `Manage Hours - ${venue.name} - BookThatSpace`,
    description: `Manage opening hours for ${venue.name}`,
  }
} 