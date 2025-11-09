import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { VenueEditForm } from '@/app/venues/components/venue-edit-form'
import { Breadcrumbs } from '@/components/breadcrumbs'
import { PageContainer } from '@/components/page-container'

interface VenueEditPageProps {
  params: Promise<{
    id: string
  }>
}

export default async function VenueEditPage({ params }: VenueEditPageProps) {
  const { id } = await params
  const supabase = await createClient()
  
  // Get current user
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect('/login')
  }
  
  // Fetch venue data
  const { data: venue, error } = await supabase
    .from('venues')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !venue) {
    notFound()
  }

  // Check if user is the owner
  if (venue.owner_id !== user.id) {
    redirect('/venues')
  }

  return (
    <PageContainer variant="narrow">
      {/* Breadcrumbs */}
      <Breadcrumbs className="mb-6" />
      
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Edit Your Space</h1>
        <p className="text-muted-foreground mt-2">
          Update your venue information to attract more bookings
        </p>
      </div>

      <VenueEditForm venue={venue} />
    </PageContainer>
  )
}

export async function generateMetadata({ params }: VenueEditPageProps) {
  const { id } = await params
  const supabase = await createClient()
  
  const { data: venue } = await supabase
    .from('venues')
    .select('name')
    .eq('id', id)
    .single()

  return {
    title: venue ? `Edit ${venue.name} - BookThatSpace` : 'Edit Venue'
  }
} 