import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { usersTable } from '../db/schema';
import { type LoginInput } from '../schema';
import { loginUser } from '../handlers/login_user';

// Test user data
const testUserData = {
  username: 'testuser',
  password: 'password123',
  email: 'test@example.com',
  role: 'vendor' as const,
  branch: 'Main Branch'
};

const testLoginInput: LoginInput = {
  username: 'testuser',
  password: 'password123'
};

describe('loginUser', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should login successfully with correct credentials', async () => {
    // Create test user first
    await db.insert(usersTable)
      .values(testUserData)
      .execute();

    const result = await loginUser(testLoginInput);

    expect(result.success).toBe(true);
    expect(result.user).toBeDefined();
    expect(result.user?.username).toBe('testuser');
    expect(result.user?.email).toBe('test@example.com');
    expect(result.user?.role).toBe('vendor');
    expect(result.user?.branch).toBe('Main Branch');
    expect(result.user?.id).toBeDefined();
    expect(result.user?.created_at).toBeInstanceOf(Date);
    expect(result.user?.updated_at).toBeInstanceOf(Date);
    expect(result.message).toBe('Login successful');
    
    // Ensure password is not included in response
    expect((result.user as any)?.password).toBeUndefined();
  });

  it('should fail with incorrect password', async () => {
    // Create test user first
    await db.insert(usersTable)
      .values(testUserData)
      .execute();

    const incorrectLoginInput: LoginInput = {
      username: 'testuser',
      password: 'wrongpassword'
    };

    const result = await loginUser(incorrectLoginInput);

    expect(result.success).toBe(false);
    expect(result.user).toBeUndefined();
    expect(result.message).toBe('Invalid username or password');
  });

  it('should fail with non-existent username', async () => {
    const nonExistentLoginInput: LoginInput = {
      username: 'nonexistent',
      password: 'password123'
    };

    const result = await loginUser(nonExistentLoginInput);

    expect(result.success).toBe(false);
    expect(result.user).toBeUndefined();
    expect(result.message).toBe('Invalid username or password');
  });

  it('should not expose password in any scenario', async () => {
    // Create test user first
    await db.insert(usersTable)
      .values(testUserData)
      .execute();

    const result = await loginUser(testLoginInput);

    expect(result.success).toBe(true);
    expect(result.user).toBeDefined();
    
    // Check that password field doesn't exist in the response
    const userKeys = Object.keys(result.user || {});
    expect(userKeys).not.toContain('password');
    
    // Double-check by casting and verifying undefined
    expect((result.user as any)?.password).toBeUndefined();
  });

  it('should handle case-sensitive username correctly', async () => {
    // Create test user first
    await db.insert(usersTable)
      .values(testUserData)
      .execute();

    const caseSensitiveLoginInput: LoginInput = {
      username: 'TestUser', // Different case
      password: 'password123'
    };

    const result = await loginUser(caseSensitiveLoginInput);

    expect(result.success).toBe(false);
    expect(result.user).toBeUndefined();
    expect(result.message).toBe('Invalid username or password');
  });

  it('should work with different user roles', async () => {
    // Create admin user
    const adminUserData = {
      username: 'adminuser',
      password: 'adminpass',
      email: 'admin@example.com',
      role: 'admin' as const,
      branch: 'Admin Branch'
    };

    await db.insert(usersTable)
      .values(adminUserData)
      .execute();

    const adminLoginInput: LoginInput = {
      username: 'adminuser',
      password: 'adminpass'
    };

    const result = await loginUser(adminLoginInput);

    expect(result.success).toBe(true);
    expect(result.user?.role).toBe('admin');
    expect(result.user?.username).toBe('adminuser');
    expect(result.user?.branch).toBe('Admin Branch');
  });
});