'use client'

import { useState } from 'react'
import Link from 'next/link'
import { format } from 'date-fns'
import { MapPin, Users, IndianRupee, Edit, Eye, Clock, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { VenueDeleteModal } from './venue-delete-modal'
import { NoOwnerVenuesEmpty } from '@/components/empty-state'

interface Venue {
  id: number
  name: string
  city: 'blr' | 'hyd'
  hourly_price: number | null
  capacity: number | null
  created_at: string
}

interface OwnerVenueListProps {
  venues: Venue[]
}

export function OwnerVenueList({ venues }: OwnerVenueListProps) {
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [venueToDelete, setVenueToDelete] = useState<Venue | null>(null)

  const cityLabels = {
    'blr': 'Bangalore',
    'hyd': 'Hyderabad'
  }

  const handleDeleteClick = (venue: Venue) => {
    setVenueToDelete(venue)
    setDeleteModalOpen(true)
  }

  const handleDeleteSuccess = () => {
    setDeleteModalOpen(false)
    setVenueToDelete(null)
    // The page will automatically refresh due to revalidatePath in the delete action
  }

  if (venues.length === 0) {
    return <NoOwnerVenuesEmpty />
  }

  return (
    <>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {venues.map((venue) => (
          <Card key={venue.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-4">
              <div className="space-y-2">
                <CardTitle className="text-lg line-clamp-1">{venue.name}</CardTitle>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    <span>{cityLabels[venue.city]}</span>
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    ID #{venue.id}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-4">
              {/* Venue Details */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="space-y-1">
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <IndianRupee className="h-3 w-3" />
                    <span>Price/Hour</span>
                  </div>
                  <div className="font-medium">
                    {venue.hourly_price ? `₹${venue.hourly_price}` : 'Not set'}
                  </div>
                </div>
                
                <div className="space-y-1">
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Users className="h-3 w-3" />
                    <span>Capacity</span>
                  </div>
                  <div className="font-medium">
                    {venue.capacity ? `${venue.capacity} guests` : 'Not set'}
                  </div>
                </div>
              </div>
              
              {/* Created Date */}
              <div className="text-xs text-muted-foreground">
                Created {format(new Date(venue.created_at), 'MMM d, yyyy')}
              </div>
              
              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-2 pt-2">
                <Button variant="outline" size="sm" asChild>
                  <Link href={`/venues/${venue.id}/edit`}>
                    <Edit className="h-3 w-3 mr-1" />
                    Edit
                  </Link>
                </Button>
                
                <Button variant="outline" size="sm" asChild>
                  <Link href={`/venues/${venue.id}/hours`}>
                    <Clock className="h-3 w-3 mr-1" />
                    Hours
                  </Link>
                </Button>
                
                <Button variant="outline" size="sm" asChild>
                  <Link href={`/venues/${venue.id}`}>
                    <Eye className="h-3 w-3 mr-1" />
                    View
                  </Link>
                </Button>
                
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleDeleteClick(venue)}
                  className="text-destructive hover:text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="h-3 w-3 mr-1" />
                  Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Delete Confirmation Modal */}
      <VenueDeleteModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        venue={venueToDelete}
        onSuccess={handleDeleteSuccess}
      />
    </>
  )
} 