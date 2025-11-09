import { revalidatePath, revalidateTag } from 'next/cache'

// Standard action response types
export interface ActionSuccess<T = unknown> {
  success: true
  data?: T
  message?: string
}

export interface ActionError {
  success: false
  error: string
  code?: string
}

export type ActionResponse<T = unknown> = ActionSuccess<T> | ActionError

// Error types for better error handling
export enum ActionErrorCode {
  UNAUTHORIZED = 'UNAUTHORIZED',
  FORBIDDEN = 'FORBIDDEN',
  NOT_FOUND = 'NOT_FOUND',
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  CONFLICT = 'CONFLICT',
  RATE_LIMITED = 'RATE_LIMITED',
  NETWORK_ERROR = 'NETWORK_ERROR',
  UNKNOWN_ERROR = 'UNKNOWN_ERROR'
}

// Helper to create standardized error responses
export function createActionError(
  message: string, 
  code?: ActionErrorCode
): ActionError {
  return {
    success: false,
    error: message,
    code
  }
}

// Helper to create standardized success responses
export function createActionSuccess<T>(
  data?: T, 
  message?: string
): ActionSuccess<T> {
  return {
    success: true,
    data,
    message
  }
}

// Wrapper for action error handling with logging
export async function safeActionWrapper<T>(
  actionName: string,
  action: () => Promise<T>,
  revalidatePaths?: string[],
  revalidateTags?: string[]
): Promise<ActionResponse<T>> {
  try {
    const result = await action()
    
    // Revalidate specified paths/tags on success
    if (revalidatePaths) {
      revalidatePaths.forEach(path => revalidatePath(path))
    }
    if (revalidateTags) {
      revalidateTags.forEach(tag => revalidateTag(tag))
    }
    
    return createActionSuccess(result)
  } catch (error) {
    // Log error for debugging
    console.error(`Action ${actionName} failed:`, error)
    
    // Handle specific error types
    if (error instanceof Error) {
      // Handle Supabase/Database errors
      if (error.message.includes('PGRST')) {
        return createActionError(
          'Database error occurred. Please try again.',
          ActionErrorCode.NETWORK_ERROR
        )
      }
      
      // Handle validation errors
      if (error.message.includes('validation') || error.message.includes('invalid')) {
        return createActionError(
          error.message,
          ActionErrorCode.VALIDATION_ERROR
        )
      }
      
      // Handle auth errors
      if (error.message.includes('unauthorized') || error.message.includes('auth')) {
        return createActionError(
          'Authentication required. Please log in.',
          ActionErrorCode.UNAUTHORIZED
        )
      }
      
      // Handle permission errors
      if (error.message.includes('permission') || error.message.includes('forbidden')) {
        return createActionError(
          'You don\'t have permission to perform this action.',
          ActionErrorCode.FORBIDDEN
        )
      }
      
      // Handle conflict errors (e.g., unique constraint violations)
      if (error.message.includes('23505') || error.message.includes('conflict')) {
        return createActionError(
          'This action conflicts with existing data. Please try again.',
          ActionErrorCode.CONFLICT
        )
      }
      
      return createActionError(error.message, ActionErrorCode.UNKNOWN_ERROR)
    }
    
    return createActionError(
      'An unexpected error occurred. Please try again.',
      ActionErrorCode.UNKNOWN_ERROR
    )
  }
}

// User-friendly error messages for common scenarios
export function getUserFriendlyErrorMessage(error: ActionError): string {
  switch (error.code) {
    case ActionErrorCode.UNAUTHORIZED:
      return 'Please log in to continue.'
    case ActionErrorCode.FORBIDDEN:
      return 'You don\'t have permission for this action.'
    case ActionErrorCode.NOT_FOUND:
      return 'The requested item could not be found.'
    case ActionErrorCode.VALIDATION_ERROR:
      return error.error || 'Please check your input and try again.'
    case ActionErrorCode.CONFLICT:
      return 'This action conflicts with existing data. Please try a different approach.'
    case ActionErrorCode.RATE_LIMITED:
      return 'Too many requests. Please wait a moment and try again.'
    case ActionErrorCode.NETWORK_ERROR:
      return 'Network error. Please check your connection and try again.'
    default:
      return error.error || 'Something went wrong. Please try again.'
  }
}

// Retry mechanism for failed actions
export async function retryAction<T>(
  action: () => Promise<ActionResponse<T>>,
  maxRetries = 3,
  delay = 1000
): Promise<ActionResponse<T>> {
  let lastError: ActionError | null = null
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    const result = await action()
    
    if (result.success) {
      return result
    }
    
    lastError = result
    
    // Don't retry on certain error types
    if (result.code && [
      ActionErrorCode.UNAUTHORIZED,
      ActionErrorCode.FORBIDDEN,
      ActionErrorCode.NOT_FOUND,
      ActionErrorCode.VALIDATION_ERROR
    ].includes(result.code as ActionErrorCode)) {
      break
    }
    
    // Wait before retrying (except on last attempt)
    if (attempt < maxRetries) {
      await new Promise(resolve => setTimeout(resolve, delay * attempt))
    }
  }
  
  return lastError || createActionError('Max retries exceeded', ActionErrorCode.UNKNOWN_ERROR)
} 