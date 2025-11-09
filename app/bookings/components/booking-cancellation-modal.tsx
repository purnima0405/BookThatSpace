"use client"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertTriangle, Calendar, Clock } from "lucide-react"
import { format } from "date-fns"

interface BookingCancellationModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  booking: {
    id: number
    starts_at: string
    ends_at: string
    venue?: {
      name: string
    } | null
  } | null
  isLoading?: boolean
}

export function BookingCancellationModal({
  isOpen,
  onClose,
  onConfirm,
  booking,
  isLoading = false
}: BookingCancellationModalProps) {
  if (!booking) return null

  const startTime = new Date(booking.starts_at)
  const now = new Date()
  const hoursUntilStart = (startTime.getTime() - now.getTime()) / (1000 * 60 * 60)

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            Cancel Booking
          </DialogTitle>
          <DialogDescription>
            Are you sure you want to cancel this booking? This action cannot be undone.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Booking Details */}
          <div className="bg-muted/50 p-4 rounded-lg space-y-2">
            <h4 className="font-medium">{booking.venue?.name}</h4>
            <div className="flex items-center text-sm text-muted-foreground">
              <Calendar className="w-4 h-4 mr-2" />
              {format(startTime, 'MMM dd, yyyy')}
            </div>
            <div className="flex items-center text-sm text-muted-foreground">
              <Clock className="w-4 h-4 mr-2" />
              {format(startTime, 'h:mm a')} - {format(new Date(booking.ends_at), 'h:mm a')}
            </div>
          </div>

          {/* Cancellation Policy Warning */}
          {hoursUntilStart < 24 && (
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <strong>Short Notice Cancellation:</strong> You are cancelling with less than 24 hours notice. 
                {`Please check the venue's cancellation policy for any applicable fees.`}
              </AlertDescription>
            </Alert>
          )}

          <div className="text-sm text-muted-foreground">
            <p>
              <strong>Please note:</strong> Cancellation policies may vary by venue. 
              {`Refunds for confirmed bookings depend on the individual venue's policy and timing of cancellation.`}
            </p>
          </div>
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Keep Booking
          </Button>
          <Button 
            variant="destructive" 
            onClick={onConfirm}
            disabled={isLoading}
          >
            {isLoading ? "Cancelling..." : "Cancel Booking"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
} 