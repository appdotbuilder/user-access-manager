import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import type { SafeUser, UserRole } from '../../../server/src/schema';

interface UserProfileProps {
  user: SafeUser;
}

export function UserProfile({ user }: UserProfileProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    username: user.username,
    email: user.email,
    branch: user.branch,
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const getRoleColor = (role: UserRole) => {
    switch (role) {
      case 'super_admin': return 'bg-red-100 text-red-800 border-red-200';
      case 'admin': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'messenger': return 'bg-green-100 text-green-800 border-green-200';
      case 'vendor': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getRoleDescription = (role: UserRole) => {
    switch (role) {
      case 'super_admin': return 'Full system access and user management';
      case 'admin': return 'User management and branch oversight';
      case 'messenger': return 'Message delivery and basic operations';
      case 'vendor': return 'Vendor-specific operations and transactions';
      default: return 'Standard user access';
    }
  };

  const handleInputChange = (field: keyof typeof formData) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setFormData(prev => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Validate password confirmation
      if (formData.newPassword && formData.newPassword !== formData.confirmPassword) {
        throw new Error('New passwords do not match');
      }

      // Here we would call the updateUser API
      // const updateData = {
      //   id: user.id,
      //   username: formData.username !== user.username ? formData.username : undefined,
      //   email: formData.email !== user.email ? formData.email : undefined,
      //   branch: formData.branch !== user.branch ? formData.branch : undefined,
      //   password: formData.newPassword || undefined
      // };
      // await trpc.updateUser.mutate(updateData);

      console.log('Profile update would be sent:', {
        id: user.id,
        changes: {
          username: formData.username !== user.username ? formData.username : undefined,
          email: formData.email !== user.email ? formData.email : undefined,
          branch: formData.branch !== user.branch ? formData.branch : undefined,
          hasPasswordChange: !!formData.newPassword
        }
      });

      setIsEditing(false);
      // Reset password fields
      setFormData(prev => ({
        ...prev,
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      }));
    } catch (error) {
      console.error('Profile update error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      username: user.username,
      email: user.email,
      branch: user.branch,
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    });
    setIsEditing(false);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-3">
                <span>👤 User Profile</span>
                <Badge className={getRoleColor(user.role)}>
                  {user.role.replace('_', ' ').toUpperCase()}
                </Badge>
              </CardTitle>
              <CardDescription>{getRoleDescription(user.role)}</CardDescription>
            </div>
            {!isEditing && (
              <Button 
                variant="outline" 
                onClick={() => setIsEditing(true)}
              >
                ✏️ Edit Profile
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {isEditing ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <Alert className="border-blue-200 bg-blue-50">
                <AlertDescription className="text-blue-800">
                  <strong>ℹ️ Demo Mode:</strong> Profile updates are not fully implemented in the backend. 
                  Changes will be logged to the console for demonstration.
                </AlertDescription>
              </Alert>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    value={formData.username}
                    onChange={handleInputChange('username')}
                    required
                    disabled={isLoading}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange('email')}
                    required
                    disabled={isLoading}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="branch">Branch</Label>
                  <Input
                    id="branch"
                    value={formData.branch}
                    onChange={handleInputChange('branch')}
                    required
                    disabled={isLoading}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Role</Label>
                  <Input 
                    value={user.role.replace('_', ' ').toUpperCase()} 
                    disabled 
                    className="bg-gray-50"
                  />
                  <p className="text-xs text-gray-500">Role can only be changed by administrators</p>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h4 className="text-sm font-medium">🔒 Change Password (Optional)</h4>
                
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="currentPassword">Current Password</Label>
                    <Input
                      id="currentPassword"
                      type="password"
                      value={formData.currentPassword}
                      onChange={handleInputChange('currentPassword')}
                      disabled={isLoading}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="newPassword">New Password</Label>
                    <Input
                      id="newPassword"
                      type="password"
                      value={formData.newPassword}
                      onChange={handleInputChange('newPassword')}
                      disabled={isLoading}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirm New Password</Label>
                    <Input
                      id="confirmPassword"
                      type="password"
                      value={formData.confirmPassword}
                      onChange={handleInputChange('confirmPassword')}
                      disabled={isLoading}
                    />
                  </div>
                </div>

                {formData.newPassword && formData.confirmPassword && 
                 formData.newPassword !== formData.confirmPassword && (
                  <Alert className="border-red-200 bg-red-50">
                    <AlertDescription className="text-red-800">
                      Passwords do not match.
                    </AlertDescription>
                  </Alert>
                )}
              </div>

              <div className="flex gap-2 pt-4">
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? (
                    <span className="flex items-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Saving...
                    </span>
                  ) : (
                    '💾 Save Changes'
                  )}
                </Button>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={handleCancel}
                  disabled={isLoading}
                >
                  ❌ Cancel
                </Button>
              </div>
            </form>
          ) : (
            <div className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Username</Label>
                    <p className="text-lg font-semibold">{user.username}</p>
                  </div>

                  <div>
                    <Label className="text-sm font-medium text-gray-600">Email</Label>
                    <p className="text-lg">{user.email}</p>
                  </div>

                  <div>
                    <Label className="text-sm font-medium text-gray-600">Branch</Label>
                    <p className="text-lg">{user.branch}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-600">User ID</Label>
                    <p className="text-lg font-mono">#{user.id}</p>
                  </div>

                  <div>
                    <Label className="text-sm font-medium text-gray-600">Account Created</Label>
                    <p className="text-lg">{user.created_at.toLocaleDateString()}</p>
                  </div>

                  <div>
                    <Label className="text-sm font-medium text-gray-600">Last Updated</Label>
                    <p className="text-lg">{user.updated_at.toLocaleDateString()}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}