'use client';

import { User, UserRole } from '@/lib/types/database';

/**
 * Check if user has a specific role
 */
export function hasRole(user: User | null, role: UserRole): boolean {
  if (!user || !user.roles) return false;
  return user.roles.includes(role);
}

/**
 * Check if user is an owner (has venues)
 */
export function isOwner(user: User | null): boolean {
  return hasRole(user, 'owner');
}

/**
 * Check if user is an organiser
 */
export function isOrganiser(user: User | null): boolean {
  return hasRole(user, 'organiser');
}

/**
 * Get user's display name (fallback to email)
 */
export function getUserDisplayName(user: User | null): string {
  if (!user) return 'Guest';
  return user.name || user.email || 'User';
}

/**
 * Check if user can access owner features
 */
export function canAccessOwnerFeatures(user: User | null): boolean {
  return isOwner(user);
}

/**
 * Check if user can edit a venue (must be the owner)
 */
export function canEditVenue(user: User | null, venueOwnerId: string): boolean {
  if (!user || !isOwner(user)) return false;
  return user.id === venueOwnerId;
}

/**
 * Check if user can view/manage a booking
 */
export function canManageBooking(user: User | null, booking: { organiser_id: string; venue_id?: number }, venueOwnerId?: string): boolean {
  if (!user) return false;
  
  // Organiser can manage their own bookings
  if (booking.organiser_id === user.id) return true;
  
  // Venue owner can manage bookings for their venues
  if (venueOwnerId && isOwner(user) && user.id === venueOwnerId) return true;
  
  return false;
} 