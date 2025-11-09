'use client'

import { VenueHours, WEEKDAYS } from '@/lib/types/database'
import { formatTimeRange, getHoursForDay } from '@/lib/venue-hours-shared-utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Clock } from 'lucide-react'

interface VenueHoursDisplayProps {
  hours: VenueHours[]
  className?: string
}

export function VenueHoursDisplay({ hours, className }: VenueHoursDisplayProps) {
  if (!hours || hours.length === 0) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Opening Hours
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">No opening hours set</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Opening Hours
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {WEEKDAYS.map((day) => {
            const dayHours = getHoursForDay(hours, day.value)
            
            return (
              <div key={day.value} className="flex justify-between items-center">
                <span className="font-medium">{day.label}</span>
                <span className="text-muted-foreground">
                  {dayHours 
                    ? formatTimeRange(dayHours.open_time, dayHours.close_time)
                    : 'Closed'
                  }
                </span>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
} 