import Link from 'next/link'
import { Plus, Settings, Calendar, BarChart3 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

interface QuickActionButtonsProps {
  pendingBookings: number
}

export function QuickActionButtons({ pendingBookings }: QuickActionButtonsProps) {
  const actions = [
    {
      href: '/venues/create',
      icon: Plus,
      label: 'Add New Venue',
      description: 'List a new space to earn more',
      variant: 'default' as const
    },
    {
      href: '/dashboard/bookings',
      icon: Calendar,
      label: 'Manage Bookings',
      description: pendingBookings > 0 
        ? `${pendingBookings} pending approval${pendingBookings === 1 ? '' : 's'}`
        : 'Review all booking requests',
      variant: pendingBookings > 0 ? 'destructive' as const : 'outline' as const,
      urgent: pendingBookings > 0
    },
    {
      href: '/dashboard/venues',
      icon: Settings,
      label: 'Manage Venues',
      description: 'Edit your venue details',
      variant: 'outline' as const
    },
    {
      href: '/dashboard/analytics',
      icon: BarChart3,
      label: 'View Analytics',
      description: 'Track your performance',
      variant: 'outline' as const
    }
  ]

  return (
    <Card>
      <CardContent className="p-6">
        <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          {actions.map((action) => {
            const Icon = action.icon
            
            return (
              <Button
                key={action.label}
                asChild
                variant={action.variant}
                className="h-auto p-4 justify-start"
              >
                <Link href={action.href}>
                  <div className="flex items-center gap-3 w-full">
                    <div className="flex-shrink-0">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="flex-1 text-left">
                      <div className="font-medium flex items-center gap-2">
                        {action.label}
                        {action.urgent && (
                          <span className="h-2 w-2 bg-red-500 rounded-full"></span>
                        )}
                      </div>
                      <div className="text-sm opacity-80">
                        {action.description}
                      </div>
                    </div>
                  </div>
                </Link>
              </Button>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
} 