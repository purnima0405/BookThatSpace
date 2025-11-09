import { VenueListSkeleton } from '@/app/venues/components/venue-list-skeleton'
import { PageContainer } from '@/components/page-container'

export default function VenuesLoading() {
  return (
    <PageContainer>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Find Your Perfect Space</h1>
        <p className="text-muted-foreground">
          Discover amazing venues for your next event in Bangalore and Hyderabad
        </p>
      </div>

      {/* Search and Filters Skeleton */}
      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <div className="flex-1">
          <div className="h-10 bg-muted rounded-md animate-pulse" />
        </div>
        <div className="sm:w-48">
          <div className="h-10 bg-muted rounded-md animate-pulse" />
        </div>
      </div>

      {/* Results Header Skeleton */}
      <div className="flex justify-between items-center mb-6">
        <div className="h-5 w-32 bg-muted rounded animate-pulse" />
        <div className="h-9 w-20 bg-muted rounded animate-pulse" />
      </div>

      <VenueListSkeleton />
    </PageContainer>
  )
} 