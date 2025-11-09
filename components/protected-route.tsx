import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/server-user-utils';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireOwner?: boolean;
  redirectTo?: string;
}

export async function ProtectedRoute({ 
  children, 
  requireOwner = false, 
  redirectTo = '/auth/login' 
}: ProtectedRouteProps) {
  const { user, isAuthenticated } = await getCurrentUser();

  if (!isAuthenticated || !user) {
    redirect(redirectTo);
  }

  // Check if owner role is required
  if (requireOwner && !user.roles.includes('owner')) {
    redirect('/');
  }

  return <>{children}</>;
} 