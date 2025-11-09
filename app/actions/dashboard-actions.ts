'use server'

import { createClient } from '@/lib/supabase/server'
import { getCurrentUser } from '@/lib/server-user-utils'

interface VenueData {
  venues: Array<{
    id: number
    name: string
    city: 'blr' | 'hyd'
    hourly_price: number | null
    capacity: number | null
    created_at: string
  }>
  summary: {
    totalVenues: number
    totalRevenuePotential: number
    cityStats: Record<string, number>
  }
}

interface BookingData {
  totalBookings: number
  pendingApprovals: number
  thisMonthBookings: number
  totalRevenue: number
  recentBookings: Array<{
    id: number
    booking_status: 'pending' | 'confirmed' | 'rejected' | 'expired'
    starts_at: string
    total_amount: number | null
    venue: {
      id: number
      name: string
    }
  }>
}

interface DashboardData {
  venues: VenueData
  bookings: BookingData
}

/**
 * Get owner's venues with summary statistics
 */
export async function getOwnerVenuesAction(): Promise<{ success: boolean; data?: VenueData; error?: string }> {
  try {
    // Get current user
    const { user, isAuthenticated } = await getCurrentUser()
    
    if (!isAuthenticated || !user) {
      return { success: false, error: 'You must be logged in to view dashboard' }
    }
    
    const supabase = await createClient()
    
    // Get venues owned by current user
    const { data: venues, error: venuesError } = await supabase
      .from('venues')
      .select('id, name, city, hourly_price, capacity, created_at')
      .eq('owner_id', user.id)
      .order('created_at', { ascending: false })
    
    if (venuesError) {
      throw new Error(`Failed to fetch venues: ${venuesError.message}`)
    }
    
    // Calculate summary statistics
    const totalVenues = venues?.length || 0
    const totalRevenuePotential = venues?.reduce((sum, venue) => 
      sum + (venue.hourly_price || 0), 0
    ) || 0
    
    // Get city distribution
    const cityStats = venues?.reduce((acc, venue) => {
      acc[venue.city] = (acc[venue.city] || 0) + 1
      return acc
    }, {} as Record<string, number>) || {}
    
    return { 
      success: true, 
      data: {
        venues: venues || [],
        summary: {
          totalVenues,
          totalRevenuePotential,
          cityStats
        }
      }
    }
    
  } catch (error) {
    console.error('Get owner venues error:', error)
    
    if (error instanceof Error) {
      return { success: false, error: error.message }
    }
    
    return { success: false, error: 'Failed to fetch venue data' }
  }
}

/**
 * Get booking statistics for owner's venues
 */
export async function getOwnerBookingsSummaryAction(): Promise<{ success: boolean; data?: BookingData; error?: string }> {
  try {
    // Get current user
    const { user, isAuthenticated } = await getCurrentUser()
    
    if (!isAuthenticated || !user) {
      return { success: false, error: 'You must be logged in to view dashboard' }
    }
    
    const supabase = await createClient()
    
    // Get all bookings for venues owned by current user
    const { data: bookings, error: bookingsError } = await supabase
      .from('bookings')
      .select(`
        id,
        booking_status,
        payment_status,
        starts_at,
        total_amount,
        venue_id,
        venues!inner (
          id,
          name,
          owner_id
        )
      `)
      .eq('venues.owner_id', user.id)
      .order('starts_at', { ascending: false })
    
    // Type for the Supabase response
    type BookingWithVenue = {
      id: number
      booking_status: 'pending' | 'confirmed' | 'rejected' | 'expired'
      payment_status: string
      starts_at: string
      total_amount: number | null
      venue_id: number
      venues: Array<{
        id: number
        name: string
        owner_id: string
      }>
    }
    
    if (bookingsError) {
      throw new Error(`Failed to fetch bookings: ${bookingsError.message}`)
    }
    
    if (!bookings) {
      return { 
        success: true, 
        data: {
          totalBookings: 0,
          pendingApprovals: 0,
          thisMonthBookings: 0,
          totalRevenue: 0,
          recentBookings: []
        }
      }
    }
    
    const now = new Date()
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    
    // Calculate summary statistics
    const summary = bookings.reduce((acc, booking) => {
      acc.totalBookings += 1
      
      // Count pending approvals
      if (booking.booking_status === 'pending') {
        acc.pendingApprovals += 1
      }
      
      // Count this month's bookings
      const bookingDate = new Date(booking.starts_at)
      if (bookingDate >= thisMonth) {
        acc.thisMonthBookings += 1
      }
      
      // Calculate total revenue (confirmed bookings only)
      if (booking.booking_status === 'confirmed' && booking.total_amount) {
        acc.totalRevenue += booking.total_amount
      }
      
      return acc
    }, {
      totalBookings: 0,
      pendingApprovals: 0,
      thisMonthBookings: 0,
      totalRevenue: 0
    })
    
    // Get recent bookings (last 5) and transform the data
    const recentBookings = (bookings as BookingWithVenue[])
      .filter(booking => booking.venues && booking.venues.length > 0 && booking.venues[0]) // Filter out bookings without venue data
      .slice(0, 5)
      .map(booking => ({
        id: booking.id,
        booking_status: booking.booking_status,
        starts_at: booking.starts_at,
        total_amount: booking.total_amount,
        venue: {
          id: booking.venues[0].id,
          name: booking.venues[0].name,
        }
      }))
    
    return { 
      success: true, 
      data: {
        ...summary,
        recentBookings
      }
    }
    
  } catch (error) {
    console.error('Get owner bookings summary error:', error)
    
    if (error instanceof Error) {
      return { success: false, error: error.message }
    }
    
    return { success: false, error: 'Failed to fetch booking data' }
  }
}

/**
 * Get complete dashboard data in a single action
 */
export async function getDashboardDataAction(): Promise<{ success: boolean; data?: DashboardData; error?: string }> {
  try {
    // Fetch venues and bookings data in parallel
    const [venuesResult, bookingsResult] = await Promise.all([
      getOwnerVenuesAction(),
      getOwnerBookingsSummaryAction()
    ])
    
    if (!venuesResult.success) {
      return { success: false, error: venuesResult.error }
    }
    
    if (!bookingsResult.success) {
      return { success: false, error: bookingsResult.error }
    }
    
    if (!venuesResult.data || !bookingsResult.data) {
      return { success: false, error: 'Failed to fetch dashboard data' }
    }
    
    return {
      success: true,
      data: {
        venues: venuesResult.data,
        bookings: bookingsResult.data
      }
    }
    
  } catch (error) {
    console.error('Get dashboard data error:', error)
    
    if (error instanceof Error) {
      return { success: false, error: error.message }
    }
    
    return { success: false, error: 'Failed to fetch dashboard data' }
  }
} 