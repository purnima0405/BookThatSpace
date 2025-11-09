import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { getCurrentUser, isOwner } from '@/lib/server-user-utils'
import { getDashboardDataAction } from '@/app/actions/dashboard-actions'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Breadcrumbs } from '@/components/breadcrumbs'
import { PageContainer } from '@/components/page-container'
import { 
  Building2, 
  MapPin, 
  IndianRupee, 
  Calendar, 
  TrendingUp, 
  AlertCircle,
  BarChart3
} from 'lucide-react'
import { format } from 'date-fns'

// Loading component for Suspense
function AnalyticsSkeleton() {
  return (
    <div className="space-y-6 md:space-y-8">
      <div className="space-y-2">
        <Skeleton className="h-8 w-48 md:w-64" />
        <Skeleton className="h-4 w-full md:w-96" />
      </div>
      
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      </div>
    </div>
  )
}

const cityLabels = {
  'blr': 'Bangalore',
  'hyd': 'Hyderabad'
}

// Main Analytics Component
async function AnalyticsContent() {
  // Get current user and check permissions
  const { user, isAuthenticated } = await getCurrentUser()
  
  if (!isAuthenticated || !user) {
    redirect('/auth/login')
  }
  
  // Check if user is an owner
  if (!isOwner(user)) {
    redirect('/dashboard')
  }
  
  // Fetch dashboard data
  const dashboardResult = await getDashboardDataAction()
  
  if (!dashboardResult.success || !dashboardResult.data) {
    throw new Error(dashboardResult.error || 'Failed to load analytics data')
  }
  
  const { venues, bookings } = dashboardResult.data
  
  return (
    <div className="space-y-6 md:space-y-8">
      {/* Standardized Header */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-6 w-6 md:h-8 md:w-8" />
          <h1 className="text-2xl md:text-3xl font-bold">Analytics</h1>
        </div>
        <p className="text-sm md:text-base text-muted-foreground">
          Track your venue performance and booking insights
        </p>
      </div>
      
      {/* Venue Analytics */}
      <div className="space-y-6">
        <div>
          <h2 className="text-xl md:text-2xl font-semibold mb-4">Venue Statistics</h2>
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
            {/* Total Venues */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Venues
                </CardTitle>
                <Building2 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{venues.summary.totalVenues}</div>
                {venues.summary.totalVenues > 0 && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Across {Object.keys(venues.summary.cityStats).length} city(ies)
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Revenue Potential */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Hourly Revenue Potential
                </CardTitle>
                <IndianRupee className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  ₹{venues.summary.totalRevenuePotential.toLocaleString()}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Combined hourly rates
                </p>
              </CardContent>
            </Card>

            {/* City Distribution */}
            <Card className="sm:col-span-2 md:col-span-1">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Locations
                </CardTitle>
                <MapPin className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(venues.summary.cityStats).map(([city, count]) => (
                    <Badge key={city} variant="secondary" className="text-xs">
                      {cityLabels[city as keyof typeof cityLabels]}: {count}
                    </Badge>
                  ))}
                  {Object.keys(venues.summary.cityStats).length === 0 && (
                    <span className="text-sm text-muted-foreground">No venues yet</span>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Booking Analytics */}
        <div>
          <h2 className="text-xl md:text-2xl font-semibold mb-4">Booking Statistics</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* Pending Approvals - Highlighted */}
            <Card className={bookings.pendingApprovals > 0 ? 'border-yellow-200 bg-yellow-50/50 dark:border-yellow-800 dark:bg-yellow-900/10' : ''}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Pending Approvals
                </CardTitle>
                <AlertCircle className={`h-4 w-4 ${bookings.pendingApprovals > 0 ? 'text-yellow-600' : 'text-muted-foreground'}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{bookings.pendingApprovals}</div>
                {bookings.pendingApprovals > 0 && (
                  <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-1">
                    Requires attention
                  </p>
                )}
              </CardContent>
            </Card>

            {/* This Month */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  This Month
                </CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{bookings.thisMonthBookings}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  Bookings in {format(new Date(), 'MMMM')}
                </p>
              </CardContent>
            </Card>

            {/* Total Bookings */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Bookings
                </CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{bookings.totalBookings}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  All time bookings
                </p>
              </CardContent>
            </Card>

            {/* Total Revenue */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Revenue
                </CardTitle>
                <IndianRupee className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  ₹{bookings.totalRevenue.toLocaleString()}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Confirmed bookings
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

// Main Page Component with Suspense
export default function AnalyticsPage() {
  return (
    <PageContainer>
      {/* Breadcrumbs */}
      <Breadcrumbs className="mb-4 md:mb-6" />
      
      <Suspense fallback={<AnalyticsSkeleton />}>
        <AnalyticsContent />
      </Suspense>
    </PageContainer>
  )
}

// Page metadata
export const metadata = {
  title: 'Analytics - BookThatSpace',
  description: 'Track your venue performance and booking insights'
} 