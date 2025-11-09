'use client'


import Link from 'next/link'
import { format } from 'date-fns'
import { MapPin, Users, IndianRupee, Edit, ArrowLeft, Calendar, Clock } from 'lucide-react'
import { Venue, VenueHours } from '@/lib/types/database'
import { VenueHoursDisplay } from './venue-hours-display'

import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { PageContainer } from '@/components/page-container'

interface VenueDetailClientProps {
  venue: Venue
  venueHours: VenueHours[]
  isOwner: boolean
}

export function VenueDetailClient({ venue, venueHours, isOwner }: VenueDetailClientProps) {
  // Parse amenities - handle both string[] and JSON string cases
  const amenities = (() => {
    if (!venue.amenities) return []
    
    // If it's already an array, use it directly
    if (Array.isArray(venue.amenities)) {
      return venue.amenities
    }
    
    // If it's a string, try to parse it
    try {
      const parsed = typeof venue.amenities === 'string' 
        ? JSON.parse(venue.amenities) 
        : venue.amenities
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  })()
  
  // City display mapping
  const cityLabels = {
    'blr': 'Bangalore',
    'hyd': 'Hyderabad'
  }

  return (
    <PageContainer>
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-4">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/venues">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Venues
            </Link>
          </Button>
          {isOwner && (
            <>
              <Button variant="outline" size="sm" asChild>
                <Link href={`/venues/${venue.id}/edit`}>
                  <Edit className="h-4 w-4 mr-2" />
                  Edit Venue
                </Link>
              </Button>
              <Button variant="outline" size="sm" asChild>
                <Link href={`/venues/${venue.id}/hours`}>
                  <Clock className="h-4 w-4 mr-2" />
                  Manage Hours
                </Link>
              </Button>
            </>
          )}
        </div>
        
        <h1 className="text-3xl font-bold mb-2">{venue.name}</h1>
        <div className="flex items-center gap-2 text-muted-foreground">
          <MapPin className="h-4 w-4" />
          <span>{cityLabels[venue.city]}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Image Gallery Placeholder */}
          <Card>
            <CardContent className="p-0">
              <div className="w-full h-96 bg-gradient-to-br from-primary/20 via-primary/10 to-primary/5 flex items-center justify-center rounded-lg">
                <div className="text-center text-muted-foreground">
                  <div className="text-8xl mb-4">🏢</div>
                  <p className="text-lg">Photos coming soon</p>
                  <p className="text-sm">Image upload feature will be added in Phase 9</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Description */}
          {venue.description && (
            <Card>
              <CardHeader>
                <CardTitle>About This Space</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">
                  {venue.description}
                </p>
              </CardContent>
            </Card>
          )}

          {/* Opening Hours */}
          <VenueHoursDisplay hours={venueHours} />

          {/* Address */}
          {venue.address && (
            <Card>
              <CardHeader>
                <CardTitle>Location</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-start gap-2">
                  <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="font-medium">{cityLabels[venue.city]}</p>
                    <p className="text-muted-foreground mt-1">{venue.address}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Amenities */}
          {amenities.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Amenities</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {amenities.map((amenity: string) => (
                    <Badge key={amenity} variant="secondary">
                      {amenity}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Booking Card */}
          <Card>
            <CardHeader>
              <CardTitle>Book This Space</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Price */}
              {venue.hourly_price && (
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Price per hour</span>
                  <div className="flex items-center gap-1 text-xl font-bold">
                    <IndianRupee className="h-5 w-5" />
                    <span>{venue.hourly_price}</span>
                  </div>
                </div>
              )}
              
              {/* Capacity */}
              {venue.capacity && (
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Capacity</span>
                  <div className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    <span>Up to {venue.capacity} people</span>
                  </div>
                </div>
              )}
              
              <Separator />
              
              {/* Book Now Button */}
              <Button className="w-full" size="lg" asChild>
                <Link href={`/venues/${venue.id}/book`}>
                  <Calendar className="h-4 w-4 mr-2" />
                  Book Now
                </Link>
              </Button>
              
              <p className="text-xs text-muted-foreground text-center">
                Select a time slot to create your booking request
              </p>
            </CardContent>
          </Card>

          {/* Quick Info */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Listed</span>
                <span>{format(new Date(venue.created_at), 'MMM d, yyyy')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Last updated</span>
                <span>{format(new Date(venue.updated_at), 'MMM d, yyyy')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Venue ID</span>
                <span className="font-mono text-sm">#{venue.id}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </PageContainer>
  )
} 