'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import Link from 'next/link'
import { LucideIcon } from 'lucide-react'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description: string
  actionLabel?: string
  actionHref?: string
  onAction?: () => void
  className?: string
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
  className = ""
}: EmptyStateProps) {
  return (
    <Card className={`border-dashed ${className}`}>
      <CardContent className="p-8 text-center">
        <div className="mx-auto mb-4 w-16 h-16 bg-muted rounded-full flex items-center justify-center">
          <Icon className="w-8 h-8 text-muted-foreground" />
        </div>
        
        <h3 className="font-semibold text-lg mb-2">{title}</h3>
        <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
          {description}
        </p>
        
        {(actionLabel && (actionHref || onAction)) && (
          <div>
            {actionHref ? (
              <Button asChild>
                <Link href={actionHref}>
                  {actionLabel}
                </Link>
              </Button>
            ) : (
              <Button onClick={onAction}>
                {actionLabel}
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// Specific empty states for common scenarios
import { Building, Calendar, Search, Users } from 'lucide-react'

export function NoVenuesEmpty() {
  return (
    <EmptyState
      icon={Building}
      title="No venues found"
      description="We couldn't find any venues matching your criteria. Try adjusting your search or browse all available venues."
      actionLabel="Browse All Venues"
      actionHref="/venues"
    />
  )
}

export function NoBookingsEmpty() {
  return (
    <EmptyState
      icon={Calendar}
      title="No bookings yet"
      description="You haven't made any venue bookings yet. Start by browsing available venues and making your first booking."
      actionLabel="Book a Venue"
      actionHref="/venues"
    />
  )
}

export function NoSearchResultsEmpty({ onClearSearch }: { onClearSearch?: () => void }) {
  return (
    <EmptyState
      icon={Search}
      title="No results found"
      description="We couldn't find any venues matching your search. Try different keywords or clear your search to see all venues."
      actionLabel="Clear Search"
      onAction={onClearSearch}
    />
  )
}

export function NoOwnerVenuesEmpty() {
  return (
    <EmptyState
      icon={Building}
      title="No venues listed"
      description="You haven't listed any venues yet. Start earning by listing your first space on our platform."
      actionLabel="List Your First Venue"
      actionHref="/venues/create"
    />
  )
}

export function NoOwnerBookingsEmpty() {
  return (
    <EmptyState
      icon={Users}
      title="No booking requests"
      description="You don't have any booking requests yet. Once customers discover your venues, their booking requests will appear here."
      actionLabel="Manage Venues"
      actionHref="/dashboard/venues"
    />
  )
} 