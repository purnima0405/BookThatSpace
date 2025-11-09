'use client';

import { createContext, useState, useEffect, useContext, ReactNode, useCallback, useTransition } from 'react';
import { User } from '@/lib/types/database';
import { createClient } from '@/lib/supabase/client';
import { getUserDisplayName, isOwner, isOrganiser } from '@/lib/client-user-utils';
import type { NavigationConfig } from '@/lib/navigation-utils-client';
import type { NotificationCounts, UserRole } from '@/lib/navigation-utils-server';
import { 
  refreshAuthData, 
  refreshNotificationCounts, 
  signOutUser,
  type AuthData 
} from '@/lib/actions/auth';

type AuthContextType = {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isOwner: boolean;
  isOrganiser: boolean;
  displayName: string;
  userRole: UserRole;
  navigationConfig: NavigationConfig | null;
  notifications: NotificationCounts;
  refreshUser: () => Promise<void>;
  refreshNotifications: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: true,
  isAuthenticated: false,
  isOwner: false,
  isOrganiser: false,
  displayName: 'Guest',
  userRole: 'guest',
  navigationConfig: null,
  notifications: {
    pendingBookingApprovals: 0,
    bookingStatusUpdates: 0,
  },
  refreshUser: async () => {},
  refreshNotifications: async () => {},
  signOut: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ 
  children,
  initialUserData
}: { 
  children: ReactNode;
  initialUserData: AuthData | null;
}) {
  const [user, setUser] = useState<User | null>(initialUserData?.user || null);
  const [userRole, setUserRole] = useState<UserRole>(initialUserData?.userRole || 'guest');
  const [navigationConfig, setNavigationConfig] = useState<NavigationConfig | null>(
    initialUserData?.navigationConfig || null
  );
  const [notifications, setNotifications] = useState<NotificationCounts>(
    initialUserData?.notifications || { pendingBookingApprovals: 0, bookingStatusUpdates: 0 }
  );
  const [isLoading, setIsLoading] = useState(false);
  const [isPending, startTransition] = useTransition();

  const refreshUser = useCallback(async () => {
    setIsLoading(true);
    startTransition(async () => {
      try {
        const result = await refreshAuthData();
        if (result.success && result.data) {
          setUser(result.data.user);
          setUserRole(result.data.userRole);
          setNavigationConfig(result.data.navigationConfig);
          setNotifications(result.data.notifications);
        } else {
          console.error('Failed to refresh auth data:', result.error);
          // Reset to guest state on error
          setUser(null);
          setUserRole('guest');
          setNavigationConfig(null);
          setNotifications({ pendingBookingApprovals: 0, bookingStatusUpdates: 0 });
        }
      } catch (error) {
        console.error('Error refreshing user:', error);
        // Reset to guest state on error
        setUser(null);
        setUserRole('guest');
        setNavigationConfig(null);
        setNotifications({ pendingBookingApprovals: 0, bookingStatusUpdates: 0 });
      } finally {
        setIsLoading(false);
      }
    });
  }, []);

  const refreshNotifications = useCallback(async () => {
    if (!user) return;
    
    startTransition(async () => {
      try {
        const result = await refreshNotificationCounts();
        if (result.success && result.data) {
          setNotifications(result.data);
        } else {
          console.error('Failed to refresh notifications:', result.error);
        }
      } catch (error) {
        console.error('Error refreshing notifications:', error);
      }
    });
  }, [user]);

  const signOut = useCallback(async () => {
    setIsLoading(true);
    startTransition(async () => {
      try {
        await signOutUser();
        // Note: signOutUser now handles the redirect, so we don't need to manually reset state
        // The auth state change listener will handle the cleanup
      } catch (error) {
        console.error('Error signing out:', error);
        // Manual cleanup in case of error
        setUser(null);
        setUserRole('guest');
        setNavigationConfig(null);
        setNotifications({ pendingBookingApprovals: 0, bookingStatusUpdates: 0 });
      } finally {
        setIsLoading(false);
      }
    });
  }, []);



  useEffect(() => {
    const supabase = createClient();

    // Listen for auth changes on the client
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event) => {
        if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
          await refreshUser();
        } else if (event === 'SIGNED_OUT') {
          setUser(null);
          setUserRole('guest');
          setNavigationConfig(null);
          setNotifications({ pendingBookingApprovals: 0, bookingStatusUpdates: 0 });
        }
      }
    );

    return () => subscription.unsubscribe();
  }, [refreshUser]);

  // Set up real-time notification updates (only when user is authenticated)
  useEffect(() => {
    if (!user) return;

    // Poll for notification updates every 30 seconds
    const interval = setInterval(() => {
      refreshNotifications();
    }, 30000);

    return () => clearInterval(interval);
  }, [user, refreshNotifications]);

  const loading = isLoading || isPending;

  return (
    <AuthContext.Provider value={{ 
      user,
      isLoading: loading,
      isAuthenticated: !!user,
      isOwner: isOwner(user),
      isOrganiser: isOrganiser(user),
      displayName: getUserDisplayName(user),
      userRole,
      navigationConfig,
      notifications,
      refreshUser,
      refreshNotifications,
      signOut
    }}>
      {children}
    </AuthContext.Provider>
  );
} 