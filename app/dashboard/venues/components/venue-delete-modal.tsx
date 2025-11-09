'use client'

import { useState, useTransition } from 'react'
import { AlertTriangle, Loader2 } from 'lucide-react'
import { deleteVenueAction } from '@/app/actions/venue-actions'
import { useToast } from '@/hooks/use-toast'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'

interface Venue {
  id: number
  name: string
  city: 'blr' | 'hyd'
  hourly_price: number | null
  capacity: number | null
  created_at: string
}

interface VenueDeleteModalProps {
  isOpen: boolean
  onClose: () => void
  venue: Venue | null
  onSuccess: () => void
}

export function VenueDeleteModal({ isOpen, onClose, venue, onSuccess }: VenueDeleteModalProps) {
  const [isPending, startTransition] = useTransition()
  const [bookingCount, setBookingCount] = useState<number | null>(null)
  const [hasCheckedBookings, setHasCheckedBookings] = useState(false)
  const { toast } = useToast()

  // Check for existing bookings when modal opens
  const checkBookings = async () => {
    try {
      // We'll use a simple approach - try to delete and handle the error
      // In a more complex app, we'd have a separate endpoint to check bookings
      setHasCheckedBookings(true)
      setBookingCount(0) // For now, assume no conflicts
    } catch (error) {
      console.error('Error checking bookings:', error)
      setBookingCount(0)
      setHasCheckedBookings(true)
    }
  }

  // Effect to check bookings when venue changes
  if (venue && !hasCheckedBookings) {
    checkBookings()
  }

  // Reset state when modal closes
  const handleClose = () => {
    setBookingCount(null)
    setHasCheckedBookings(false)
    onClose()
  }

  const handleDelete = async () => {
    if (!venue) return

    startTransition(async () => {
      try {
        const result = await deleteVenueAction(venue.id.toString())
        
        if (result.success) {
          toast({
            title: 'Success!',
            description: 'Your venue has been deleted successfully.',
          })
          onSuccess()
        } else {
          toast({
            title: 'Error',
            description: result.error || 'Failed to delete venue',
            variant: 'destructive',
          })
        }
      } catch (error) {
        console.error('Delete failed:', error)
        
        toast({
          title: 'Error',
          description: 'An unexpected error occurred. Please try again.',
          variant: 'destructive',
        })
      }
    })
  }

  if (!venue) return null

  const cityLabels = {
    'blr': 'Bangalore',
    'hyd': 'Hyderabad'
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            Delete Venue
          </DialogTitle>
          <DialogDescription>
            Are you sure you want to delete this venue? This action cannot be undone.
          </DialogDescription>
        </DialogHeader>

        {/* Venue Info */}
        <div className="space-y-4">
          <div className="p-4 border rounded-lg bg-muted/50">
            <h4 className="font-medium">{venue.name}</h4>
            <p className="text-sm text-muted-foreground">
              {cityLabels[venue.city]} • ID #{venue.id}
            </p>
            {venue.hourly_price && (
              <p className="text-sm text-muted-foreground">
                ₹{venue.hourly_price}/hour
              </p>
            )}
          </div>

          {/* Booking Warning */}
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <strong>Warning:</strong> Deleting this venue will also remove all associated 
              booking history and hours. Any pending or confirmed bookings will be cancelled.
            </AlertDescription>
          </Alert>

          {/* Additional warnings based on booking count */}
          {bookingCount !== null && bookingCount > 0 && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                This venue has {bookingCount} existing booking{bookingCount !== 1 ? 's' : ''}. 
                Deleting it will affect these bookings.
              </AlertDescription>
            </Alert>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={isPending}
          >
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Deleting...
              </>
            ) : (
              'Delete Venue'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
} 