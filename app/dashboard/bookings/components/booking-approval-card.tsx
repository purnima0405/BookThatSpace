"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { BookingStatusBadge } from "@/app/bookings/components/booking-status-badge"
import { approveBookingAction, rejectBookingAction } from "@/app/actions/booking-actions"
import { useToast } from "@/hooks/use-toast"
import { format } from "date-fns"
import { 
  Calendar, 
  Clock, 
  User, 
  Mail, 
  MapPin, 
  Users, 
  IndianRupee,
  Eye,
  Check,
  X,
  Loader2
} from "lucide-react"

interface BookingApprovalCardProps {
  booking: {
    id: number
    booking_status: string
    venue_id: number
    starts_at: string
    ends_at: string
    total_amount: number | null
    expected_guests?: number
    created_at: string
    venue?: {
      name: string
      city: string
    }
    organiser?: {
      name: string
      email: string
    }
  }
  onViewDetails: (booking: {
    id: number
    booking_status: string
    venue_id: number
    starts_at: string
    ends_at: string
    total_amount: number | null
    expected_guests?: number
    created_at: string
    venue?: {
      name: string
      city: string
    }
    organiser?: {
      name: string
      email: string
    }
  }) => void
}

export function BookingApprovalCard({ booking, onViewDetails }: BookingApprovalCardProps) {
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
        // The page will revalidate automatically due to revalidatePath in the action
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
        // The page will revalidate automatically due to revalidatePath in the action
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
    <Card className={`${isPending ? 'border-orange-200 bg-orange-50/30' : ''}`}>
      <CardContent className="p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Booking Details */}
          <div className="flex-1 space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold text-lg">{booking.venue?.name}</h3>
                <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {booking.venue?.city?.toUpperCase()}
                  </div>
                  <BookingStatusBadge status={booking.booking_status as 'pending' | 'confirmed' | 'rejected' | 'expired'} />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                  <span className="font-medium">
                    {format(startDate, 'MMM d, yyyy')}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-muted-foreground" />
                  <span>
                    {format(startDate, 'h:mm a')} - {format(endDate, 'h:mm a')}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <span>Duration: {duration} hour{duration !== 1 ? 's' : ''}</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-muted-foreground" />
                  <span className="font-medium">{booking.organiser?.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-muted-foreground" />
                  <span className="text-muted-foreground">{booking.organiser?.email}</span>
                </div>
                {booking.expected_guests && (
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-muted-foreground" />
                    <span className="text-muted-foreground">
                      {booking.expected_guests} guests
                    </span>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                {booking.total_amount && (
                  <div className="flex items-center gap-2">
                    <IndianRupee className="w-4 h-4 text-muted-foreground" />
                    <span className="font-semibold">
                      ₹{booking.total_amount.toLocaleString()}
                    </span>
                  </div>
                )}
                <div className="text-xs text-muted-foreground">
                  Requested {format(new Date(booking.created_at), 'MMM d, h:mm a')}
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row lg:flex-col gap-2 lg:w-32">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onViewDetails(booking)}
              className="flex items-center gap-2"
            >
              <Eye className="w-4 h-4" />
              Details
            </Button>

            {isPending && (
              <>
                <Button
                  size="sm"
                  onClick={handleApprove}
                  disabled={isApproving || isRejecting}
                  className="bg-green-600 hover:bg-green-700 text-white flex items-center gap-2"
                >
                  {isApproving ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Check className="w-4 h-4" />
                  )}
                  {isApproving ? 'Approving...' : 'Approve'}
                </Button>

                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleReject}
                  disabled={isApproving || isRejecting}
                  className="flex items-center gap-2"
                >
                  {isRejecting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <X className="w-4 h-4" />
                  )}
                  {isRejecting ? 'Rejecting...' : 'Reject'}
                </Button>
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
} 