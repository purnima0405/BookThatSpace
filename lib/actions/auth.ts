'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { 
  getUserNavigationConfig, 
  getPendingNotifications, 
  getUserRole,
  type NotificationCounts,
  type UserRole
} from '@/lib/navigation-utils-server';
import type { NavigationConfig } from '@/lib/navigation-utils-client';
import type { User } from '@/lib/types/database';

export interface AuthData {
  user: User | null;
  userRole: UserRole;
  navigationConfig: NavigationConfig | null;
  notifications: NotificationCounts;
}

/**
 * Get current user data and navigation config from server
 * This should only be called from Server Components
 */
export async function getCurrentUserData(): Promise<AuthData> {
  try {
    const supabase = await createClient();
    
    const { data: { user: authUser }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !authUser) {
      const guestConfig = await getUserNavigationConfig(null);
      return {
        user: null,
        userRole: 'guest',
        navigationConfig: guestConfig,
        notifications: { pendingBookingApprovals: 0, bookingStatusUpdates: 0 },
      };
    }

    const { data: profile, error: profileError } = await supabase
      .from('users')
      .select('*')
      .eq('id', authUser.id)
      .single();

    if (profileError || !profile) {
      const guestConfig = await getUserNavigationConfig(null);
      return {
        user: null,
        userRole: 'guest',
        navigationConfig: guestConfig,
        notifications: { pendingBookingApprovals: 0, bookingStatusUpdates: 0 },
      };
    }

    const userRole = getUserRole(profile);
    const notifications = await getPendingNotifications(profile.id, userRole);
    const navigationConfig = await getUserNavigationConfig(profile, notifications);

    return {
      user: profile,
      userRole,
      navigationConfig,
      notifications,
    };
  } catch (error) {
    console.error('Error getting current user data:', error);
    const guestConfig = await getUserNavigationConfig(null);
    return {
      user: null,
      userRole: 'guest',
      navigationConfig: guestConfig,
      notifications: { pendingBookingApprovals: 0, bookingStatusUpdates: 0 },
    };
  }
}

/**
 * Refresh notification counts for the current user
 * Returns simplified data for client components
 */
export async function refreshNotificationCounts(): Promise<{
  success: boolean;
  data?: NotificationCounts;
  error?: string;
}> {
  try {
    const supabase = await createClient();
    
    const { data: { user: authUser }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !authUser) {
      return { 
        success: true, 
        data: { pendingBookingApprovals: 0, bookingStatusUpdates: 0 } 
      };
    }

    const { data: profile, error: profileError } = await supabase
      .from('users')
      .select('*')
      .eq('id', authUser.id)
      .single();

    if (profileError || !profile) {
      return { 
        success: true, 
        data: { pendingBookingApprovals: 0, bookingStatusUpdates: 0 } 
      };
    }

    const userRole = getUserRole(profile);
    const notifications = await getPendingNotifications(profile.id, userRole);
    
    return { success: true, data: notifications };
  } catch (error) {
    console.error('Error refreshing notification counts:', error);
    return { 
      success: false, 
      error: 'Failed to refresh notifications',
      data: { pendingBookingApprovals: 0, bookingStatusUpdates: 0 } 
    };
  }
}

/**
 * Get fresh auth data for client components
 * Returns simplified data structure safe for client-server communication
 */
export async function refreshAuthData(): Promise<{
  success: boolean;
  data?: {
    user: User | null;
    userRole: UserRole;
    navigationConfig: NavigationConfig | null;
    notifications: NotificationCounts;
  };
  error?: string;
}> {
  try {
    const authData = await getCurrentUserData();
    return { success: true, data: authData };
  } catch (error) {
    console.error('Error refreshing auth data:', error);
    return { 
      success: false, 
      error: 'Failed to refresh auth data' 
    };
  }
}

/**
 * Sign out the current user
 */
export async function signOutUser(): Promise<void> {
  try {
    const supabase = await createClient();
    await supabase.auth.signOut();
    revalidatePath('/', 'layout');
    redirect('/');
  } catch (error) {
    console.error('Error signing out:', error);
    throw error;
  }
} 