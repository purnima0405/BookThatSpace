import { format } from 'date-fns'
import { getQuickAvailabilitySummaryAction } from '@/app/actions/availability-actions'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

interface AvailabilityPreviewProps {
  venueId: number
}

export default async function AvailabilityPreview({ venueId }: AvailabilityPreviewProps) {
  const result = await getQuickAvailabilitySummaryAction(venueId)
  
  if (!result.success || !result.data) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Availability</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Unable to load availability information.
          </p>
        </CardContent>
      </Card>
    )
  }
  
  const { availability } = result.data
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Availability (Next 7 Days)</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {availability.map((day) => (
          <div key={day.date} className="flex items-center justify-between">
            <div className="flex flex-col">
              <span className="font-medium">
                {format(new Date(day.date), 'EEE, MMM d')}
              </span>
              {day.is_open && day.open_time && day.close_time && (
                <span className="text-sm text-muted-foreground">
                  {day.open_time} - {day.close_time}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {!day.is_open ? (
                <Badge variant="secondary">Closed</Badge>
              ) : day.total_available_slots === 0 ? (
                <Badge variant="destructive">Fully Booked</Badge>
              ) : (
                <Badge variant="default" className="bg-green-500">
                  {day.total_available_slots} slots available
                </Badge>
              )}
            </div>
          </div>
        ))}
        <div className="pt-2 border-t">
          <p className="text-sm text-muted-foreground">
            {`Showing 1-hour time slots. Select "Book Now" to see detailed availability and booking options.`}
          </p>
        </div>
      </CardContent>
    </Card>
  )
} 