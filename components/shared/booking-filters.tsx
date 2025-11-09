"use client"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Filter, Building } from "lucide-react"

interface BookingFiltersProps {
  selectedStatus: string
  onStatusChange: (status: string) => void
  selectedVenue?: string
  onVenueChange?: (venueId: string) => void
  venues?: Array<{
    id: number
    name: string
    city: string
  }>
  className?: string
  variant?: 'user' | 'owner'
}

export function BookingFilters({ 
  selectedStatus, 
  onStatusChange,
  selectedVenue,
  onVenueChange,
  venues = [],
  className,
  variant = 'user'
}: BookingFiltersProps) {
  const statusOptions = variant === 'owner' 
    ? [
        { value: "all", label: "All Status" },
        { value: "pending", label: "Pending Approval" },
        { value: "confirmed", label: "Confirmed" },
        { value: "rejected", label: "Rejected" },
        { value: "expired", label: "Expired" },
      ]
    : [
        { value: "all", label: "All Bookings" },
        { value: "pending", label: "Pending Approval" },
        { value: "confirmed", label: "Confirmed" },
        { value: "rejected", label: "Rejected" },
        { value: "expired", label: "Cancelled" },
      ]

  const showVenueFilter = variant === 'owner' && venues.length > 0

  return (
    <div className={`flex flex-col sm:flex-row items-start sm:items-center gap-4 ${className}`}>
      <div className="flex items-center gap-2">
        <Filter className="w-4 h-4 text-muted-foreground" />
        <span className="text-sm font-medium">Filter by:</span>
      </div>
      
      <div className="flex flex-col sm:flex-row gap-3">
        <Select value={selectedStatus} onValueChange={onStatusChange}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Select status" />
          </SelectTrigger>
          <SelectContent>
            {statusOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {showVenueFilter && onVenueChange && (
          <Select value={selectedVenue || "all"} onValueChange={onVenueChange}>
            <SelectTrigger className="w-56">
              <Building className="w-4 h-4 mr-2" />
              <SelectValue placeholder="All venues" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Venues</SelectItem>
              {venues.map((venue) => (
                <SelectItem key={venue.id} value={venue.id.toString()}>
                  {venue.name} ({venue.city.toUpperCase()})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>
    </div>
  )
}
