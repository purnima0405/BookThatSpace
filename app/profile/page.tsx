import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/server-user-utils';
import { ProfileForm } from '@/app/profile/profile-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PageContainer } from '@/components/page-container';

export default async function ProfilePage() {
  const { user, isAuthenticated } = await getCurrentUser();

  if (!isAuthenticated || !user) {
    redirect('/auth/login');
  }

  return (
    <PageContainer variant="narrow">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Profile Settings</h1>
          <p className="text-muted-foreground">
            Manage your account information and preferences.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
            <CardDescription>
              Update your profile details and city preference for better venue recommendations.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ProfileForm user={user} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Account Status</CardTitle>
            <CardDescription>
              Your current account roles and permissions.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="font-medium">Roles:</span>
                <span className="capitalize">{user.roles.join(', ')}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">Member since:</span>
                <span>{new Date(user.created_at).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">Email:</span>
                <span>{user.email}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  );
} 