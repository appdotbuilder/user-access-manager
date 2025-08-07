import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';

interface LoginFormProps {
  onLogin: (username: string, password: string) => Promise<void>;
  isLoading?: boolean;
}

export function LoginForm({ onLogin, isLoading = false }: LoginFormProps) {
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onLogin(formData.username, formData.password);
  };

  const handleInputChange = (field: keyof typeof formData) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setFormData(prev => ({ ...prev, [field]: e.target.value }));
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="username">Username</Label>
          <Input
            id="username"
            type="text"
            placeholder="Enter your username"
            value={formData.username}
            onChange={handleInputChange('username')}
            required
            disabled={isLoading}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            placeholder="Enter your password"
            value={formData.password}
            onChange={handleInputChange('password')}
            required
            disabled={isLoading}
          />
        </div>

        <Button 
          type="submit" 
          className="w-full" 
          disabled={isLoading || !formData.username || !formData.password}
        >
          {isLoading ? (
            <span className="flex items-center">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Signing in...
            </span>
          ) : (
            '🔐 Sign In'
          )}
        </Button>
      </form>

      {/* Demo credentials for testing */}
      <Card className="bg-gray-50 border-gray-200">
        <CardContent className="pt-4">
          <h4 className="text-sm font-medium text-gray-700 mb-3">💡 Demo Credentials (for testing):</h4>
          <div className="grid gap-2 text-xs">
            <div className="flex justify-between">
              <span className="font-medium">Super Admin:</span>
              <span className="font-mono">admin / password123</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">Admin:</span>
              <span className="font-mono">manager / password123</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">Messenger:</span>
              <span className="font-mono">messenger / password123</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">Vendor:</span>
              <span className="font-mono">vendor / password123</span>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            Note: These will not work until backend authentication is implemented.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}