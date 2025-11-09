import { createClient } from '@/lib/supabase/server';
import { User, UserRole } from '@/lib/types/database';

/**
 * Get current user from server-side (for Server Components)
 */
export async function getCurrentUser(): Promise<{ user: User | null; isAuthenticated: boolean }> {
  try {
    const supabase = await createClient();
    
    // Get auth user
    const { data: { user: authUser }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !authUser) {
      return { user: null, isAuthenticated: false };
    }

    // Get profile data
    const { data: profile, error: profileError } = await supabase
      .from('users')
      .select('*')
      .eq('id', authUser.id)
      .single();

    if (profileError || !profile) {
      return { user: null, isAuthenticated: false };
    }

    return { user: profile, isAuthenticated: true };
  } catch (error) {
    console.error('Error getting current user:', error);
    return { user: null, isAuthenticated: false };
  }
}

/**
 * Server-side utility functions for role checking
 * These are identical to client-side versions but can be used in server components
 */

/**
 * Check if user has a specific role (server-side version)
 */
export function hasRole(user: User | null, role: UserRole): boolean {
  if (!user || !user.roles) return false;
  return user.roles.includes(role);
}

/**
 * Check if user is an owner (server-side version)
 */
export function isOwner(user: User | null): boolean {
  return hasRole(user, 'owner');
}

/**
 * Check if user is an organiser (server-side version)
 */
export function isOrganiser(user: User | null): boolean {
  return hasRole(user, 'organiser');
}

/**
 * Get user's display name (server-side version)
 */
export function getUserDisplayName(user: User | null): string {
  if (!user) return 'Guest';
  return user.name || user.email || 'User';
}

/**
 * Check if user can access owner features (server-side version)
 */
export function canAccessOwnerFeatures(user: User | null): boolean {
  return isOwner(user);
}

/**
 * Check if user can edit a venue (server-side version)
 */
export function canEditVenue(user: User | null, venueOwnerId: string): boolean {
  if (!user || !isOwner(user)) return false;
  return user.id === venueOwnerId;
}

/**
 * Check if user can view/manage a booking (server-side version)
 */
export function canManageBooking(user: User | null, booking: { organiser_id: string; venue_id?: number }, venueOwnerId?: string): boolean {
  if (!user) return false;
  
  // Organiser can manage their own bookings
  if (booking.organiser_id === user.id) return true;
  
  // Venue owner can manage bookings for their venues
  if (venueOwnerId && isOwner(user) && user.id === venueOwnerId) return true;
  
  return false;
} 