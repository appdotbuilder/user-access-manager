import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { trpc } from '@/utils/trpc';
import { LoginForm } from '@/components/LoginForm';
import { UserManagement } from '@/components/UserManagement';
import { UserProfile } from '@/components/UserProfile';
import type { SafeUser, UserRole } from '../../server/src/schema';

function App() {
  const [currentUser, setCurrentUser] = useState<SafeUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Check if user is logged in on app start
  useEffect(() => {
    // In a real app, this would check for stored auth tokens/sessions
    // For now, we'll start with no user logged in
    setIsLoading(false);
  }, []);

  const handleLogin = async (username: string, password: string) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const result = await trpc.login.mutate({ username, password });
      
      if (result.success && result.user) {
        setCurrentUser(result.user);
        setError(null);
      } else {
        setError(result.message || 'Login failed');
      }
    } catch (err) {
      setError('Login failed. Please try again.');
      console.error('Login error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setError(null);
  };

  // Role-based access control helper
  const hasPermission = (requiredRoles: UserRole[]) => {
    return currentUser && requiredRoles.includes(currentUser.role);
  };

  const getRoleColor = (role: UserRole) => {
    switch (role) {
      case 'super_admin': return 'bg-red-100 text-red-800';
      case 'admin': return 'bg-blue-100 text-blue-800';
      case 'messenger': return 'bg-green-100 text-green-800';
      case 'vendor': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Show login form if not authenticated
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <Card>
            <CardHeader className="text-center">
              <CardTitle className="text-2xl font-bold text-gray-900">🏢 User Management System</CardTitle>
              <CardDescription>Sign in to access your account</CardDescription>
            </CardHeader>
            <CardContent>
              {error && (
                <Alert className="mb-4 border-red-200 bg-red-50">
                  <AlertDescription className="text-red-800">{error}</AlertDescription>
                </Alert>
              )}
              
              <Alert className="mb-4 border-yellow-200 bg-yellow-50">
                <AlertDescription className="text-yellow-800">
                  <strong>⚠️ Demo Mode:</strong> The backend authentication is not fully implemented. 
                  Login will currently return a "not implemented" message.
                </AlertDescription>
              </Alert>
              
              <LoginForm onLogin={handleLogin} isLoading={isLoading} />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Main application interface for authenticated users
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-gray-900">🏢 User Management System</h1>
              <Badge className={`${getRoleColor(currentUser.role)} border-0`}>
                {currentUser.role.replace('_', ' ').toUpperCase()}
              </Badge>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{currentUser.username}</p>
                <p className="text-xs text-gray-500">{currentUser.branch} Branch</p>
              </div>
              <Button variant="outline" onClick={handleLogout}>
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <Tabs defaultValue="profile" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="profile">👤 My Profile</TabsTrigger>
            <TabsTrigger 
              value="users" 
              disabled={!hasPermission(['super_admin', 'admin'])}
            >
              👥 User Management
            </TabsTrigger>
            <TabsTrigger 
              value="dashboard" 
              disabled={!hasPermission(['super_admin', 'admin', 'messenger'])}
            >
              📊 Dashboard
            </TabsTrigger>
          </TabsList>

          <TabsContent value="profile">
            <UserProfile user={currentUser} />
          </TabsContent>

          <TabsContent value="users">
            {hasPermission(['super_admin', 'admin']) ? (
              <UserManagement currentUser={currentUser} />
            ) : (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center text-gray-500">
                    <p>🚫 You don't have permission to access user management.</p>
                    <p className="text-sm mt-2">Required roles: Super Admin, Admin</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="dashboard">
            {hasPermission(['super_admin', 'admin', 'messenger']) ? (
              <Card>
                <CardHeader>
                  <CardTitle>📊 Dashboard</CardTitle>
                  <CardDescription>System overview and statistics</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-lg">👥 Total Users</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-3xl font-bold text-blue-600">-</p>
                        <p className="text-sm text-gray-500">Loading...</p>
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-lg">🏢 Branches</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-3xl font-bold text-green-600">-</p>
                        <p className="text-sm text-gray-500">Loading...</p>
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-lg">🔄 Active Sessions</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-3xl font-bold text-purple-600">-</p>
                        <p className="text-sm text-gray-500">Loading...</p>
                      </CardContent>
                    </Card>
                  </div>
                  
                  <Alert className="mt-6 border-blue-200 bg-blue-50">
                    <AlertDescription className="text-blue-800">
                      <strong>ℹ️ Demo Mode:</strong> Dashboard statistics are not implemented yet. 
                      Real data would be loaded from the backend APIs.
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center text-gray-500">
                    <p>🚫 You don't have permission to access the dashboard.</p>
                    <p className="text-sm mt-2">Required roles: Super Admin, Admin, Messenger</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

export default App;