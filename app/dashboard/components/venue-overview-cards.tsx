import Link from 'next/link'
import { Building2, Plus } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

interface VenueData {
  venues: Array<{
    id: number
    name: string
    city: 'blr' | 'hyd'
    hourly_price: number | null
    capacity: number | null
    created_at: string
  }>
  summary: {
    totalVenues: number
    totalRevenuePotential: number
    cityStats: Record<string, number>
  }
}

interface VenueOverviewCardsProps {
  venueData: VenueData
}

const cityLabels = {
  'blr': 'Bangalore',
  'hyd': 'Hyderabad'
}

export function VenueOverviewCards({ venueData }: VenueOverviewCardsProps) {
  const { venues } = venueData

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Your Venues</h2>
        <Button asChild>
          <Link href="/venues/create">
            <Plus className="h-4 w-4 mr-2" />
            Add Venue
          </Link>
        </Button>
      </div>

      {/* All Venues */}
      {venues.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">All Your Venues</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {venues.map((venue) => (
                <div
                  key={venue.id}
                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="space-y-1">
                    <h4 className="font-medium">{venue.name}</h4>
                    <div className="flex items-center gap-3 text-sm text-muted-foreground">
                      <span>{cityLabels[venue.city]}</span>
                      {venue.hourly_price && (
                        <span>₹{venue.hourly_price}/hour</span>
                      )}
                      {venue.capacity && (
                        <span>Up to {venue.capacity} guests</span>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/venues/${venue.id}/edit`}>Edit</Link>
                    </Button>
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/venues/${venue.id}`}>View</Link>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {venues.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <Building2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No venues yet</h3>
            <p className="text-muted-foreground mb-6">
              Start earning by listing your first space
            </p>
            <Button asChild>
              <Link href="/venues/create">
                <Plus className="h-4 w-4 mr-2" />
                List Your First Venue
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
} 