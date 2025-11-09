'use client';

import { useAuth } from '@/lib/auth-provider';
import { isOwner, isOrganiser, getUserDisplayName } from '@/lib/client-user-utils';
import { updateUserProfileAction } from '@/app/actions/user-actions';
import { User } from '@/lib/types/database';

interface UseUserReturn {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isOwner: boolean;
  isOrganiser: boolean;
  displayName: string;
  refreshUser: () => Promise<void>;
  updateProfile: (updates: Partial<Pick<User, 'name' | 'default_city'>>) => Promise<{ success: boolean; error?: string }>;
}

export function useUser(): UseUserReturn {
  const { 
    user, 
    isLoading, 
    isAuthenticated, 
    refreshUser 
  } = useAuth();

  const updateProfile = async (updates: Partial<Pick<User, 'name' | 'default_city'>>) => {
    try {
      const result = await updateUserProfileAction(updates);
      
      if (result.success) {
        // Refresh auth context to get updated user data
        await refreshUser();
        return { success: true };
      }
      
      return { success: false, error: result.error };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update profile';
      return { success: false, error: errorMessage };
    }
  };

  return {
    user,
    isLoading,
    isAuthenticated,
    isOwner: isOwner(user),
    isOrganiser: isOrganiser(user),
    displayName: getUserDisplayName(user),
    refreshUser,
    updateProfile,
  };
} 