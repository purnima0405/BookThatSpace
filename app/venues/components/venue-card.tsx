import Link from 'next/link'
import { MapPin, Users, IndianRupee } from 'lucide-react'
import { Venue } from '@/lib/types/database'

import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

interface VenueCardProps {
  venue: Venue
}

export function VenueCard({ venue }: VenueCardProps) {
  // Amenities are now consistently stored as string[] arrays
  const amenities = venue.amenities || []
  
  // City display mapping
  const cityLabels: Record<string, string> = {
    'blr': 'Bangalore',
    'hyd': 'Hyderabad'
  }

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      <CardHeader className="p-0">
        {/* Image placeholder - will be replaced with actual images later */}
        <div className="w-full h-48 bg-gradient-to-br from-primary/20 via-primary/10 to-primary/5 flex items-center justify-center">
          <div className="text-center text-muted-foreground">
            <div className="text-6xl mb-2">🏢</div>
            <p className="text-sm">Photo coming soon</p>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="p-4">
        <div className="space-y-3">
          {/* Venue Name */}
          <h3 className="font-semibold text-lg line-clamp-1">
            {venue.name}
          </h3>
          
          {/* Location */}
          <div className="flex items-center gap-1 text-muted-foreground text-sm">
            <MapPin className="h-4 w-4" />
            <span>{cityLabels[venue.city] || venue.city}</span>
          </div>
          
          {/* Description */}
          {venue.description && (
            <p className="text-sm text-muted-foreground line-clamp-2">
              {venue.description}
            </p>
          )}
          
          {/* Capacity and Price */}
          <div className="flex items-center justify-between text-sm">
            {venue.capacity && (
              <div className="flex items-center gap-1 text-muted-foreground">
                <Users className="h-4 w-4" />
                <span>Up to {venue.capacity} people</span>
              </div>
            )}
            {venue.hourly_price && (
              <div className="flex items-center gap-1 font-semibold">
                <IndianRupee className="h-4 w-4" />
                <span>{venue.hourly_price}/hr</span>
              </div>
            )}
          </div>
          
          {/* Amenities */}
          {amenities.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {amenities.slice(0, 3).map((amenity: string) => (
                <Badge key={amenity} variant="secondary" className="text-xs">
                  {amenity}
                </Badge>
              ))}
              {amenities.length > 3 && (
                <Badge variant="outline" className="text-xs">
                  +{amenities.length - 3} more
                </Badge>
              )}
            </div>
          )}
        </div>
      </CardContent>
      
      <CardFooter className="p-4 pt-0">
        <Button asChild className="w-full">
          <Link href={`/venues/${venue.id}`}>
            View Details
          </Link>
        </Button>
      </CardFooter>
    </Card>
  )
} 