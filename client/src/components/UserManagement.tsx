import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { trpc } from '@/utils/trpc';
import type { SafeUser, UserRole, CreateUserInput, UserQueryFilters } from '../../../server/src/schema';

interface UserManagementProps {
  currentUser: SafeUser;
}

export function UserManagement({ currentUser }: UserManagementProps) {
  const [users, setUsers] = useState<SafeUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<UserQueryFilters>({
    limit: 10,
    offset: 0
  });
  
  // New user form state
  const [isCreating, setIsCreating] = useState(false);
  const [newUserData, setNewUserData] = useState<CreateUserInput>({
    username: '',
    password: '',
    email: '',
    role: 'vendor',
    branch: currentUser.branch // Default to current user's branch
  });
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  const loadUsers = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const result = await trpc.getUsers.query(filters);
      setUsers(result);
    } catch (err) {
      setError('Failed to load users');
      console.error('Load users error:', err);
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const getRoleColor = (role: UserRole) => {
    switch (role) {
      case 'super_admin': return 'bg-red-100 text-red-800 border-red-200';
      case 'admin': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'messenger': return 'bg-green-100 text-green-800 border-green-200';
      case 'vendor': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const canManageUser = (targetUser: SafeUser) => {
    // Super admins can manage everyone
    if (currentUser.role === 'super_admin') return true;
    
    // Admins can manage users in their branch (except other admins and super admins)
    if (currentUser.role === 'admin') {
      return targetUser.branch === currentUser.branch && 
             !['super_admin', 'admin'].includes(targetUser.role);
    }
    
    return false;
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreating(true);
    
    try {
      const newUser = await trpc.createUser.mutate(newUserData);
      setUsers(prev => [...prev, newUser]);
      setShowCreateDialog(false);
      setNewUserData({
        username: '',
        password: '',
        email: '',
        role: 'vendor',
        branch: currentUser.branch
      });
    } catch (err) {
      console.error('Create user error:', err);
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteUser = async (userId: number, username: string) => {
    try {
      await trpc.deleteUser.mutate(userId);
      setUsers(prev => prev.filter(user => user.id !== userId));
    } catch (err) {
      console.error('Delete user error:', err);
    }
  };

  const handleFilterChange = (field: keyof UserQueryFilters, value: any) => {
    setFilters(prev => ({ ...prev, [field]: value, offset: 0 })); // Reset to first page when changing filters
  };

  const handleNewUserInputChange = (field: keyof CreateUserInput) => (
    value: string
  ) => {
    setNewUserData(prev => ({ ...prev, [field]: value }));
  };

  const availableRoles: UserRole[] = currentUser.role === 'super_admin' 
    ? ['super_admin', 'admin', 'messenger', 'vendor']
    : ['messenger', 'vendor']; // Admins can only create messengers and vendors

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>👥 User Management</CardTitle>
              <CardDescription>Manage system users and their permissions</CardDescription>
            </div>
            
            <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
              <DialogTrigger asChild>
                <Button>➕ Create User</Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Create New User</DialogTitle>
                  <DialogDescription>
                    Add a new user to the system with appropriate role and permissions.
                  </DialogDescription>
                </DialogHeader>
                
                <Alert className="border-yellow-200 bg-yellow-50">
                  <AlertDescription className="text-yellow-800">
                    <strong>⚠️ Demo Mode:</strong> User creation will show placeholder data since the backend is not fully implemented.
                  </AlertDescription>
                </Alert>

                <form onSubmit={handleCreateUser} className="space-y-4">
                  <div className="grid gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="new-username">Username</Label>
                      <Input
                        id="new-username"
                        value={newUserData.username}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                          handleNewUserInputChange('username')(e.target.value)
                        }
                        required
                        disabled={isCreating}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="new-password">Password</Label>
                      <Input
                        id="new-password"
                        type="password"
                        value={newUserData.password}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                          handleNewUserInputChange('password')(e.target.value)
                        }
                        required
                        disabled={isCreating}
                        minLength={6}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="new-email">Email</Label>
                      <Input
                        id="new-email"
                        type="email"
                        value={newUserData.email}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                          handleNewUserInputChange('email')(e.target.value)
                        }
                        required
                        disabled={isCreating}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="new-role">Role</Label>
                      <Select
                        value={newUserData.role}
                        onValueChange={(value: UserRole) => handleNewUserInputChange('role')(value)}
                        disabled={isCreating}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {availableRoles.map((role) => (
                            <SelectItem key={role} value={role}>
                              {role.replace('_', ' ').toUpperCase()}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="new-branch">Branch</Label>
                      <Input
                        id="new-branch"
                        value={newUserData.branch}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                          handleNewUserInputChange('branch')(e.target.value)
                        }
                        required
                        disabled={isCreating}
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowCreateDialog(false)}
                      disabled={isCreating}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" disabled={isCreating}>
                      {isCreating ? (
                        <span className="flex items-center">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Creating...
                        </span>
                      ) : (
                        'Create User'
                      )}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {/* Filters */}
          <div className="flex gap-4 items-end">
            <div className="space-y-2">
              <Label htmlFor="role-filter">Filter by Role</Label>
              <Select
                value={filters.role || 'all'}
                onValueChange={(value) => 
                  handleFilterChange('role', value === 'all' ? undefined : value as UserRole)
                }
              >
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Roles</SelectItem>
                  <SelectItem value="super_admin">Super Admin</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="messenger">Messenger</SelectItem>
                  <SelectItem value="vendor">Vendor</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="branch-filter">Filter by Branch</Label>
              <Input
                id="branch-filter"
                placeholder="Enter branch name"
                value={filters.branch || ''}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                  handleFilterChange('branch', e.target.value || undefined)
                }
                className="w-48"
              />
            </div>

            <Button 
              variant="outline" 
              onClick={() => setFilters({ limit: 10, offset: 0 })}
            >
              🔄 Reset Filters
            </Button>
          </div>

          {error && (
            <Alert className="border-red-200 bg-red-50">
              <AlertDescription className="text-red-800">{error}</AlertDescription>
            </Alert>
          )}

          <Alert className="border-blue-200 bg-blue-50">
            <AlertDescription className="text-blue-800">
              <strong>ℹ️ Demo Mode:</strong> User data is not loaded from the backend yet. 
              The table will be empty until the API handlers are implemented.
            </AlertDescription>
          </Alert>

          {/* Users Table */}
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Branch</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">
                      <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mr-2"></div>
                        Loading users...
                      </div>
                    </TableCell>
                  </TableRow>
                ) : users.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                      No users found. Create your first user to get started.
                    </TableCell>
                  </TableRow>
                ) : (
                  users.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{user.username}</p>
                          <p className="text-sm text-gray-500">ID: #{user.id}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getRoleColor(user.role)}>
                          {user.role.replace('_', ' ').toUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell>{user.branch}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>{user.created_at.toLocaleDateString()}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          {canManageUser(user) && (
                            <>
                              <Button variant="outline" size="sm">
                                ✏️ Edit
                              </Button>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">
                                    🗑️ Delete
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Delete User</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Are you sure you want to delete the user "{user.username}"? 
                                      This action cannot be undone.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction
                                      onClick={() => handleDeleteUser(user.id, user.username)}
                                      className="bg-red-600 hover:bg-red-700"
                                    >
                                      Delete
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </>
                          )}
                          {!canManageUser(user) && (
                            <span className="text-sm text-gray-400">No permissions</span>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-600">
              Showing {users.length} user{users.length !== 1 ? 's' : ''}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleFilterChange('offset', Math.max(0, filters.offset - filters.limit))}
                disabled={filters.offset === 0}
              >
                ← Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleFilterChange('offset', filters.offset + filters.limit)}
                disabled={users.length < filters.limit}
              >
                Next →
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}