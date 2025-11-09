'server-only';

import { User } from '@/lib/types/database';
import { isOwner, isOrganiser } from '@/lib/server-user-utils';
import type { NavigationConfig } from './navigation-utils-client';

/**
 * Server-only navigation utilities
 * Contains functions that depend on server context, authentication, and database access
 */

export type UserRole = 'guest' | 'organiser' | 'owner' | 'hybrid';

export interface NotificationCounts {
  pendingBookingApprovals: number;
  bookingStatusUpdates: number;
}

/**
 * Determine user's navigation role based on their profile
 * Server-only function that uses auth utilities
 */
export function getUserRole(user: User | null): UserRole {
  if (!user) return 'guest';
  
  const hasOwnerRole = isOwner(user);
  const hasOrganiserRole = isOrganiser(user);
  
  if (hasOwnerRole && hasOrganiserRole) return 'hybrid';
  if (hasOwnerRole) return 'owner';
  if (hasOrganiserRole) return 'organiser';
  
  return 'guest';
}

/**
 * Get pending notifications for a user based on their role
 * Server-only function that queries the database
 */
export async function getPendingNotifications(
  userId: string | null, 
  userRole: UserRole
): Promise<NotificationCounts> {
  if (!userId || userRole === 'guest') {
    return {
      pendingBookingApprovals: 0,
      bookingStatusUpdates: 0,
    };
  }

  // TODO: Implement actual queries to get counts
  // For now, return mock data
  const notifications: NotificationCounts = {
    pendingBookingApprovals: 0,
    bookingStatusUpdates: 0,
  };

  // For owners/hybrid users - get pending booking approvals
  if (userRole === 'owner' || userRole === 'hybrid') {
    // TODO: Query bookings table for pending approvals for user's venues
    // Example: SELECT COUNT(*) FROM bookings WHERE venue_id IN (SELECT id FROM venues WHERE owner_id = userId) AND status = 'pending'
    notifications.pendingBookingApprovals = 0;
  }

  // For organisers/hybrid users - get booking status updates
  if (userRole === 'organiser' || userRole === 'hybrid') {
    // TODO: Query bookings table for recent status updates for user's bookings
    // Example: SELECT COUNT(*) FROM bookings WHERE organiser_id = userId AND updated_at > user_last_seen
    notifications.bookingStatusUpdates = 0;
  }

  return notifications;
}

/**
 * Get complete navigation configuration for a user
 * Server-only function that assembles user-specific navigation
 */
export async function getUserNavigationConfig(
  user: User | null,
  notifications?: NotificationCounts
): Promise<NavigationConfig> {
  const userRole = getUserRole(user);
  
  // Get notifications if not provided
  const notificationCounts = notifications || await getPendingNotifications(user?.id || null, userRole);
  
  switch (userRole) {
    case 'guest':
      return {
        userRole,
        primaryLinks: [
          {
            href: '/venues',
            label: 'Browse Venues',
            isPrimary: true,
          },
        ],
        secondaryLinks: [
          {
            href: '/auth/login',
            label: 'Sign In',
            isSecondary: true,
          },
          {
            href: '/auth/sign-up',
            label: 'Sign Up',
            isSecondary: true,
          },
        ],
        authMenuLinks: [],
        mobilePrimaryAction: {
          href: '/venues',
          label: 'Browse Venues',
          isPrimary: true,
        },
      };

    case 'organiser':
      return {
        userRole,
        primaryLinks: [
          {
            href: '/venues',
            label: 'Browse Venues',
            isPrimary: true,
          },
          {
            href: '/bookings',
            label: 'My Bookings',
            isPrimary: true,
            showBadge: notificationCounts.bookingStatusUpdates > 0,
            badgeCount: notificationCounts.bookingStatusUpdates,
            badgeColor: 'blue',
            tooltip: notificationCounts.bookingStatusUpdates > 0 
              ? `${notificationCounts.bookingStatusUpdates} booking update${notificationCounts.bookingStatusUpdates === 1 ? '' : 's'}`
              : undefined,
          },
        ],
        secondaryLinks: [
          {
            href: '/venues/create',
            label: 'List Your Space',
            isSecondary: true,
          },
        ],
        authMenuLinks: [
          {
            href: '/profile',
            label: 'Account Settings',
          },
          {
            href: '/help',
            label: 'Help/Support',
          },
        ],
        mobilePrimaryAction: {
          href: '/venues',
          label: 'Browse Venues',
          isPrimary: true,
        },
      };

    case 'owner':
      return {
        userRole,
        primaryLinks: [
          {
            href: '/dashboard',
            label: 'Dashboard',
            isPrimary: true,
            showBadge: notificationCounts.pendingBookingApprovals > 0,
            badgeCount: notificationCounts.pendingBookingApprovals,
            badgeColor: 'red',
            tooltip: notificationCounts.pendingBookingApprovals > 0 
              ? `${notificationCounts.pendingBookingApprovals} booking${notificationCounts.pendingBookingApprovals === 1 ? '' : 's'} need approval`
              : undefined,
          },
        ],
        secondaryLinks: [
          {
            href: '/venues',
            label: 'Browse Venues',
            isSecondary: true,
          },
        ],
        authMenuLinks: [
          {
            href: '/profile',
            label: 'Account Settings',
          },
          {
            href: '/help',
            label: 'Help/Support',
          },
        ],
        mobilePrimaryAction: {
          href: '/dashboard',
          label: 'Dashboard',
          isPrimary: true,
          showBadge: notificationCounts.pendingBookingApprovals > 0,
          badgeCount: notificationCounts.pendingBookingApprovals,
          badgeColor: 'red',
          tooltip: notificationCounts.pendingBookingApprovals > 0 
            ? `${notificationCounts.pendingBookingApprovals} booking${notificationCounts.pendingBookingApprovals === 1 ? '' : 's'} need approval`
            : undefined,
        },
      };

    case 'hybrid':
      return {
        userRole,
        primaryLinks: [
          {
            href: '/dashboard',
            label: 'Dashboard',
            isPrimary: true,
            showBadge: notificationCounts.pendingBookingApprovals > 0,
            badgeCount: notificationCounts.pendingBookingApprovals,
            badgeColor: 'red',
            tooltip: notificationCounts.pendingBookingApprovals > 0 
              ? `${notificationCounts.pendingBookingApprovals} booking${notificationCounts.pendingBookingApprovals === 1 ? '' : 's'} need approval`
              : undefined,
          },
        ],
        secondaryLinks: [
          {
            href: '/venues',
            label: 'Browse Venues',
            isSecondary: true,
          },
        ],
        authMenuLinks: [
          {
            href: '/bookings',
            label: 'My Bookings',
            showBadge: notificationCounts.bookingStatusUpdates > 0,
            badgeCount: notificationCounts.bookingStatusUpdates,
            badgeColor: 'blue',
            tooltip: notificationCounts.bookingStatusUpdates > 0 
              ? `${notificationCounts.bookingStatusUpdates} booking update${notificationCounts.bookingStatusUpdates === 1 ? '' : 's'}`
              : undefined,
          },
          {
            href: '/profile',
            label: 'Account Settings',
          },
          {
            href: '/help',
            label: 'Help/Support',
          },
        ],
        mobilePrimaryAction: {
          href: '/dashboard',
          label: 'Dashboard',
          isPrimary: true,
          showBadge: notificationCounts.pendingBookingApprovals > 0,
          badgeCount: notificationCounts.pendingBookingApprovals,
          badgeColor: 'red',
          tooltip: notificationCounts.pendingBookingApprovals > 0 
            ? `${notificationCounts.pendingBookingApprovals} booking${notificationCounts.pendingBookingApprovals === 1 ? '' : 's'} need approval`
            : undefined,
        },
      };

    default:
      // Fallback to guest config
      return {
        userRole: 'guest',
        primaryLinks: [
          {
            href: '/venues',
            label: 'Browse Venues',
            isPrimary: true,
          },
        ],
        secondaryLinks: [
          {
            href: '/auth/login',
            label: 'Sign In',
            isSecondary: true,
          },
          {
            href: '/auth/sign-up',
            label: 'Sign Up',
            isSecondary: true,
          },
        ],
        authMenuLinks: [],
        mobilePrimaryAction: {
          href: '/venues',
          label: 'Browse Venues',
          isPrimary: true,
        },
      };
  }
} 