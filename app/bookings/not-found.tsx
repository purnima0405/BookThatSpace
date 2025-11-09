import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Calendar, Search, ArrowLeft } from 'lucide-react'

export default function BookingNotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-background to-muted/20">
      <Card className="max-w-md w-full text-center">
        <CardHeader className="pb-4">
          <div className="mx-auto mb-4 text-6xl">📅</div>
          <CardTitle className="text-2xl">Booking Not Found</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">
            {`The booking you're looking for doesn't exist or you don't have access to view it.`}
          </p>
          
          <div className="space-y-3 pt-4">
            <Button asChild className="w-full">
              <Link href="/bookings">
                <Calendar className="w-4 h-4 mr-2" />
                My Bookings
              </Link>
            </Button>
            
            <Button asChild variant="outline" className="w-full">
              <Link href="/venues">
                <Search className="w-4 h-4 mr-2" />
                Book a Venue
              </Link>
            </Button>
            
            <Button 
              variant="ghost" 
              onClick={() => window.history.back()}
              className="w-full"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Go Back
            </Button>
          </div>
          
          <div className="pt-4 border-t">
            <p className="text-xs text-muted-foreground">
              Looking for a specific booking?{' '}
              <Link href="/bookings" className="text-primary hover:underline">
                Check your bookings
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
} 