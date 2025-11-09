'use server'

import { createClient } from '@/lib/supabase/server'
import { getCurrentUser } from '@/lib/server-user-utils'
import { User } from '@/lib/types/database'
import { revalidatePath } from 'next/cache'

/**
 * Update user profile (server action)
 */
export async function updateUserProfileAction(updates: Partial<Pick<User, 'name' | 'default_city'>>) {
  try {
    // Get current user
    const { user, isAuthenticated } = await getCurrentUser()
    
    if (!isAuthenticated || !user) {
      return { success: false, error: 'You must be logged in to update your profile' }
    }
    
    const supabase = await createClient()
    
    // Update user profile
    const { data, error } = await supabase
      .from('users')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('id', user.id)
      .select()
      .single()
    
    if (error) {
      throw new Error(`Failed to update profile: ${error.message}`)
    }
    
    // Revalidate pages that might show user data
    revalidatePath('/profile')
    revalidatePath('/', 'layout') // This will update the auth provider
    
    return { success: true, data }
    
  } catch (error) {
    console.error('Update user profile error:', error)
    
    if (error instanceof Error) {
      return { success: false, error: error.message }
    }
    
    return { success: false, error: 'Failed to update profile. Please try again.' }
  }
}

/**
 * Get fresh user data (for client components that need to refresh)
 */
export async function getCurrentUserAction() {
  try {
    const { user, isAuthenticated } = await getCurrentUser()
    
    return { 
      success: true, 
      data: { user, isAuthenticated } 
    }
    
  } catch (error) {
    console.error('Get current user error:', error)
    
    return { 
      success: false, 
      error: 'Failed to get user data',
      data: { user: null, isAuthenticated: false }
    }
  }
} 