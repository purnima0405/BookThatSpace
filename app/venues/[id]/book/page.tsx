import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

import { createClient } from '@/lib/supabase/server'
import { getCurrentUser, getUserDisplayName } from '@/lib/server-user-utils'
import { ProtectedRoute } from '@/components/protected-route'
import { Button } from '@/components/ui/button'
import { Breadcrumbs } from '@/components/breadcrumbs'
import { PageContainer } from '@/components/page-container'
import BookingPageClient from './components/booking-page-client'

interface BookingPageProps {
  params: Promise<{ id: string }>
}

export default async function BookingPage({ params }: BookingPageProps) {
  const { id } = await params
  
  // Verify venue exists and get venue details
  const supabase = await createClient()
  
  const { data: venue, error } = await supabase
    .from('venues')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !venue) {
    notFound()
  }

  // Get current user for form prefilling
  const { user } = await getCurrentUser()
  const userDisplayName = user ? getUserDisplayName(user) : undefined

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-background">
        <PageContainer>
          {/* Breadcrumbs */}
          <Breadcrumbs className="mb-6" />
          
          {/* Header */}
          <div className="mb-8">
            <Button asChild variant="ghost" className="mb-4">
              <Link href={`/venues/${venue.id}`}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to venue
              </Link>
            </Button>
            
            <div className="space-y-2">
              <h1 className="text-3xl font-bold">Book {venue.name}</h1>
              <p className="text-muted-foreground">
                Select your preferred date and time to request a booking
              </p>
            </div>
          </div>

          {/* Booking Interface */}
          <Suspense fallback={<BookingPageSkeleton />}>
            <BookingPageClient
              venue={venue}
              userEmail={user?.email || undefined}
              userName={userDisplayName}
            />
          </Suspense>
        </PageContainer>
      </div>
    </ProtectedRoute>
  )
}

function BookingPageSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Time Slot Picker Skeleton */}
      <div className="space-y-6">
        <div className="h-64 bg-gray-200 rounded-lg animate-pulse" />
        <div className="h-48 bg-gray-200 rounded-lg animate-pulse" />
      </div>
      
      {/* Booking Form Skeleton */}
      <div className="space-y-6">
        <div className="h-96 bg-gray-200 rounded-lg animate-pulse" />
        <div className="h-96 bg-gray-200 rounded-lg animate-pulse" />
      </div>
    </div>
  )
}

// Generate metadata for SEO
export async function generateMetadata({ params }: BookingPageProps) {
  const { id } = await params
  
  const supabase = await createClient()
  
  const { data: venue } = await supabase
    .from('venues')
    .select('name, description, city')
    .eq('id', id)
    .single()

  if (!venue) {
    return {
      title: 'Venue Not Found',
    }
  }

  const cityLabels = {
    'blr': 'Bangalore',
    'hyd': 'Hyderabad'
  }

  return {
    title: `Book ${venue.name} - BookThatSpace`,
    description: `Book ${venue.name} in ${cityLabels[venue.city as keyof typeof cityLabels] || venue.city}. ${venue.description || 'Reserve your space for meetings, events, and gatherings.'}`,
  }
} 