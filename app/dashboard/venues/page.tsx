import { redirect } from 'next/navigation'
import { Suspense } from 'react'
import { getCurrentUser, isOwner } from '@/lib/server-user-utils'
import { getOwnerVenuesAction } from '@/app/actions/dashboard-actions'
import { OwnerVenueList } from './components/owner-venue-list'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Breadcrumbs } from '@/components/breadcrumbs'
import { Plus, BarChart3 } from 'lucide-react'
import Link from 'next/link'
import { PageContainer } from '@/components/page-container'

// Loading component for Suspense
function VenueManagementSkeleton() {
  return (
    <div className="space-y-6 md:space-y-8">
      <div className="space-y-2">
        <Skeleton className="h-8 w-48 md:w-64" />
        <Skeleton className="h-4 w-full md:w-96" />
      </div>
      
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[...Array(6)].map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6 space-y-4">
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-20" />
              <div className="flex gap-2 pt-2">
                <Skeleton className="h-8 w-16" />
                <Skeleton className="h-8 w-16" />
                <Skeleton className="h-8 w-16" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

// Main Venue Management Component
async function VenueManagementContent() {
  // Get current user and check permissions
  const { user, isAuthenticated } = await getCurrentUser()
  
  if (!isAuthenticated || !user) {
    redirect('/login')
  }
  
  // Check if user is an owner
  if (!isOwner(user)) {
    redirect('/venues')
  }
  
  // Fetch venue data
  const venuesResult = await getOwnerVenuesAction()
  
  if (!venuesResult.success || !venuesResult.data) {
    throw new Error(venuesResult.error || 'Failed to load venues')
  }
  
  const { venues, summary } = venuesResult.data
  
  return (
    <div className="space-y-6">
      {/* Standardized Header */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <h1 className="text-2xl md:text-3xl font-bold">My Venues</h1>
            <p className="text-sm md:text-base text-muted-foreground">
              Manage your {summary.totalVenues} venue{summary.totalVenues !== 1 ? 's' : ''} and track their performance
            </p>
          </div>
          <div className="flex gap-2 self-start sm:self-auto">
            <Button variant="outline" asChild>
              <Link href="/dashboard/analytics">
                <BarChart3 className="h-4 w-4 mr-2" />
                Analytics
              </Link>
            </Button>
            <Button asChild>
              <Link href="/venues/create">
                <Plus className="h-4 w-4 mr-2" />
                Add New Venue
              </Link>
            </Button>
          </div>
        </div>
        
        {/* Quick Stats */}
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          <Card>
            <CardContent className="p-4">
              <div className="text-2xl font-bold">{summary.totalVenues}</div>
              <p className="text-sm text-muted-foreground">Total Venues</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="text-2xl font-bold">₹{summary.totalRevenuePotential.toLocaleString()}</div>
              <p className="text-sm text-muted-foreground">Revenue Potential/Hour</p>
            </CardContent>
          </Card>
          <Card className="sm:col-span-2 md:col-span-1">
            <CardContent className="p-4">
              <div className="text-2xl font-bold">
                {Object.keys(summary.cityStats).length}
              </div>
              <p className="text-sm text-muted-foreground">Cities</p>
            </CardContent>
          </Card>
        </div>
      </div>
      
      {/* Venues List */}
      <OwnerVenueList venues={venues} />
    </div>
  )
}

export default function VenueManagementPage() {
  return (
    <PageContainer>
      {/* Breadcrumbs */}
      <Breadcrumbs className="mb-4 md:mb-6" />
      
      <Suspense fallback={<VenueManagementSkeleton />}>
        <VenueManagementContent />
      </Suspense>
    </PageContainer>
  )
}

export const metadata = {
  title: 'My Venues - BookThatSpace',
  description: 'Manage your venues and track their performance'
} 