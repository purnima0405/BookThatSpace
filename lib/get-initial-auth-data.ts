import { createClient } from '@/lib/supabase/server';
import { 
  getUserNavigationConfig, 
  getPendingNotifications, 
  getUserRole
} from '@/lib/navigation-utils-server';
import type { AuthData } from '@/lib/actions/auth';

/**
 * Get initial auth data for Server Components (SSR)
 * This function should be called in layouts or pages that need auth data
 */
export async function getInitialAuthData(): Promise<AuthData> {
  try {
    const supabase = await createClient();
    
    const { data: { user: authUser }, error: authError } = await supabase.auth.getUser();
    
    console.log('🔍 Auth check:', { authUser: !!authUser, authError });
    
    if (authError || !authUser) {
      console.log('❌ No auth user, returning guest config');
      const guestConfig = await getUserNavigationConfig(null);
      return {
        user: null,
        userRole: 'guest',
        navigationConfig: guestConfig,
        notifications: { pendingBookingApprovals: 0, bookingStatusUpdates: 0 },
      };
    }

    console.log('✅ Auth user found:', authUser.id);

    const { data: profile, error: profileError } = await supabase
      .from('users')
      .select('*')
      .eq('id', authUser.id)
      .single();

    console.log('👤 Profile query result:', { 
      profile: !!profile, 
      profileError,
      profileId: profile?.id,
      profileRoles: profile?.roles 
    });

    if (profileError || !profile) {
      console.log('❌ Profile error or not found, returning guest config');
      const guestConfig = await getUserNavigationConfig(null);
      return {
        user: null,
        userRole: 'guest',
        navigationConfig: guestConfig,
        notifications: { pendingBookingApprovals: 0, bookingStatusUpdates: 0 },
      };
    }

    const userRole = getUserRole(profile);
    console.log('🎭 User role determined:', userRole);
    
    const notifications = await getPendingNotifications(profile.id, userRole);
    const navigationConfig = await getUserNavigationConfig(profile, notifications);

    console.log('🧭 Navigation config created:', { 
      userRole: navigationConfig.userRole,
      primaryLinksCount: navigationConfig.primaryLinks.length,
      authMenuLinksCount: navigationConfig.authMenuLinks.length 
    });

    return {
      user: profile,
      userRole,
      navigationConfig,
      notifications,
    };
  } catch (error) {
    console.error('❌ Error getting initial auth data:', error);
    const guestConfig = await getUserNavigationConfig(null);
    return {
      user: null,
      userRole: 'guest',
      navigationConfig: guestConfig,
      notifications: { pendingBookingApprovals: 0, bookingStatusUpdates: 0 },
    };
  }
} 