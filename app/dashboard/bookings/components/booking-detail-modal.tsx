"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BookingStatusBadge } from "@/app/bookings/components/booking-status-badge"
import { approveBookingAction, rejectBookingAction } from "@/app/actions/booking-actions"
import { useToast } from "@/hooks/use-toast"
import { format } from "date-fns"
import { 
  Calendar, 
  User, 
  MapPin, 
  Building,
  Check,
  X,
  Loader2,
  MessageSquare
} from "lucide-react"

interface BookingDetailModalProps {
  booking: {
    id: number
    booking_status: string
    venue_id: number
    starts_at: string
    ends_at: string
    total_amount: number | null
    payment_status?: string
    expected_guests?: number
    created_at: string
    updated_at?: string
    venue?: {
      name: string
      city: string
      address?: string
      capacity?: number | null
      hourly_price?: number | null
    }
    organiser?: {
      name: string
      email: string
    }
  }
  onClose: () => void
}

export function BookingDetailModal({ booking, onClose }: BookingDetailModalProps) {
  const [isApproving, setIsApproving] = useState(false)
  const [isRejecting, setIsRejecting] = useState(false)
  const { toast } = useToast()

  const isPending = booking.booking_status === 'pending'
  const startDate = new Date(booking.starts_at)
  const endDate = new Date(booking.ends_at)
  const duration = Math.round((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60)) // hours

  const handleApprove = async () => {
    if (isApproving || isRejecting) return
    
    setIsApproving(true)
    try {
      const result = await approveBookingAction(booking.id)
      
      if (result.success) {
        toast({
          title: "Booking Approved",
          description: "The booking has been confirmed successfully.",
        })
        onClose()
        // The page will revalidate automatically
        window.location.reload()
      } else {
        toast({
          title: "Approval Failed",
          description: result.error || "Failed to approve booking",
          variant: "destructive",
        })
      }
    } catch {
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      })
    } finally {
      setIsApproving(false)
    }
  }

  const handleReject = async () => {
    if (isApproving || isRejecting) return
    
    setIsRejecting(true)
    try {
      const result = await rejectBookingAction(booking.id)
      
      if (result.success) {
        toast({
          title: "Booking Rejected",
          description: "The booking request has been rejected.",
        })
        onClose()
        // The page will revalidate automatically
        window.location.reload()
      } else {
        toast({
          title: "Rejection Failed",
          description: result.error || "Failed to reject booking",
          variant: "destructive",
        })
      }
    } catch {
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      })
    } finally {
      setIsRejecting(false)
    }
  }

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>Booking Details</span>
            <BookingStatusBadge status={booking.booking_status as 'pending' | 'confirmed' | 'rejected' | 'expired'} />
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Venue Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building className="w-5 h-5" />
                Venue Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <h3 className="font-semibold text-lg">{booking.venue?.name}</h3>
                <div className="flex items-center gap-2 text-muted-foreground mt-1">
                  <MapPin className="w-4 h-4" />
                  {booking.venue?.address && (
                    <>
                      <span>{booking.venue.address}</span>
                      <span>•</span>
                    </>
                  )}
                  <span>{booking.venue?.city?.toUpperCase()}</span>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-sm">
                {booking.venue?.capacity && (
                  <div>
                    <span className="text-muted-foreground">Capacity:</span>
                    <span className="ml-2 font-medium">{booking.venue.capacity} people</span>
                  </div>
                )}
                {booking.venue?.hourly_price && (
                  <div>
                    <span className="text-muted-foreground">Hourly Rate:</span>
                    <span className="ml-2 font-medium">₹{booking.venue.hourly_price.toLocaleString()}</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Booking Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Booking Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div>
                    <div className="text-sm text-muted-foreground">Date</div>
                    <div className="font-medium">{format(startDate, 'EEEE, MMMM d, yyyy')}</div>
                  </div>
                  
                  <div>
                    <div className="text-sm text-muted-foreground">Time</div>
                    <div className="font-medium">
                      {format(startDate, 'h:mm a')} - {format(endDate, 'h:mm a')}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Duration: {duration} hour{duration !== 1 ? 's' : ''}
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  {booking.total_amount && (
                    <div>
                      <div className="text-sm text-muted-foreground">Total Amount</div>
                      <div className="font-semibold text-lg">₹{booking.total_amount.toLocaleString()}</div>
                    </div>
                  )}
                  
                  {booking.payment_status && (
                    <div>
                      <div className="text-sm text-muted-foreground">Payment Status</div>
                      <div className="font-medium capitalize">{booking.payment_status}</div>
                    </div>
                  )}
                </div>
              </div>

              {booking.expected_guests && (
                <div>
                  <div className="text-sm text-muted-foreground">Expected Guests</div>
                  <div className="font-medium">{booking.expected_guests} people</div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Customer Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                Customer Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-muted-foreground">Name</div>
                  <div className="font-medium">{booking.organiser?.name}</div>
                </div>
                
                <div>
                  <div className="text-sm text-muted-foreground">Email</div>
                  <div className="font-medium">{booking.organiser?.email}</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Additional Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5" />
                Additional Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <div className="text-sm text-muted-foreground">Booking ID</div>
                <div className="font-medium font-mono">#{booking.id}</div>
              </div>
              
              <div>
                <div className="text-sm text-muted-foreground">Request Date</div>
                <div className="font-medium">
                  {format(new Date(booking.created_at), 'MMMM d, yyyy \'at\' h:mm a')}
                </div>
              </div>

              {booking.updated_at && booking.updated_at !== booking.created_at && (
                <div>
                  <div className="text-sm text-muted-foreground">Last Updated</div>
                  <div className="font-medium">
                    {format(new Date(booking.updated_at), 'MMMM d, yyyy \'at\' h:mm a')}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Action Buttons */}
        {isPending && (
          <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t">
            <Button
              onClick={handleApprove}
              disabled={isApproving || isRejecting}
              className="bg-green-600 hover:bg-green-700 text-white flex items-center gap-2 flex-1"
            >
              {isApproving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Check className="w-4 h-4" />
              )}
              {isApproving ? 'Approving...' : 'Approve Booking'}
            </Button>

            <Button
              variant="destructive"
              onClick={handleReject}
              disabled={isApproving || isRejecting}
              className="flex items-center gap-2 flex-1"
            >
              {isRejecting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <X className="w-4 h-4" />
              )}
              {isRejecting ? 'Rejecting...' : 'Reject Booking'}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
} 