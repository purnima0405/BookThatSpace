import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CalendarDays, Clock, CheckCircle, IndianRupee } from "lucide-react"

interface BookingsSummaryProps {
  summary: {
    total: number
    pending: number
    confirmed: number
    rejected: number
    expired: number
    upcoming: number
    totalSpent: number
  }
}

export function BookingsSummary({ summary }: BookingsSummaryProps) {
  const summaryCards = [
    {
      title: "Upcoming Bookings",
      value: summary.upcoming,
      icon: CalendarDays,
      description: "Confirmed future bookings",
      className: "text-blue-600"
    },
    {
      title: "Pending Approval",
      value: summary.pending,
      icon: Clock,
      description: "Awaiting venue approval",
      className: "text-yellow-600"
    },
    {
      title: "Total Confirmed",
      value: summary.confirmed,
      icon: CheckCircle,
      description: "All confirmed bookings",
      className: "text-green-600"
    },
    {
      title: "Total Spent",
      value: `₹${summary.totalSpent.toLocaleString('en-IN')}`,
      icon: IndianRupee,
      description: "On confirmed bookings",
      className: "text-purple-600"
    }
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
      {summaryCards.map((card) => {
        const Icon = card.icon
        return (
          <Card key={card.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {card.title}
              </CardTitle>
              <Icon className={`h-4 w-4 ${card.className}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{card.value}</div>
              <p className="text-xs text-muted-foreground">
                {card.description}
              </p>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
} 