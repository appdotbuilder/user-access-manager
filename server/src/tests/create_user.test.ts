import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { usersTable } from '../db/schema';
import { type CreateUserInput } from '../schema';
import { createUser } from '../handlers/create_user';
import { eq } from 'drizzle-orm';

// Test input with all required fields
const testInput: CreateUserInput = {
  username: 'testuser',
  password: 'testpassword123',
  email: 'test@example.com',
  role: 'admin',
  branch: 'main-branch'
};

describe('createUser', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should create a user successfully', async () => {
    const result = await createUser(testInput);

    // Basic field validation
    expect(result.username).toEqual('testuser');
    expect(result.email).toEqual('test@example.com');
    expect(result.role).toEqual('admin');
    expect(result.branch).toEqual('main-branch');
    expect(result.id).toBeDefined();
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
    
    // Should not return password
    expect((result as any).password).toBeUndefined();
  });

  it('should save user to database with hashed password', async () => {
    const result = await createUser(testInput);

    // Query the database to verify user was saved
    const users = await db.select()
      .from(usersTable)
      .where(eq(usersTable.id, result.id))
      .execute();

    expect(users).toHaveLength(1);
    const user = users[0];
    
    expect(user.username).toEqual('testuser');
    expect(user.email).toEqual('test@example.com');
    expect(user.role).toEqual('admin');
    expect(user.branch).toEqual('main-branch');
    expect(user.created_at).toBeInstanceOf(Date);
    expect(user.updated_at).toBeInstanceOf(Date);
    
    // Password should be hashed (not plain text)
    expect(user.password).not.toEqual('testpassword123');
    expect(user.password).toBeDefined();
    expect(user.password.length).toBeGreaterThan(0);
  });

  it('should verify password is properly hashed', async () => {
    const result = await createUser(testInput);

    // Get the stored user with password
    const users = await db.select()
      .from(usersTable)
      .where(eq(usersTable.id, result.id))
      .execute();

    const storedUser = users[0];

    // Verify password can be validated using Bun's password verification
    const isValid = await Bun.password.verify('testpassword123', storedUser.password);
    expect(isValid).toBe(true);

    // Verify wrong password fails
    const isInvalid = await Bun.password.verify('wrongpassword', storedUser.password);
    expect(isInvalid).toBe(false);
  });

  it('should reject duplicate username', async () => {
    // Create first user
    await createUser(testInput);

    // Try to create second user with same username
    const duplicateInput: CreateUserInput = {
      ...testInput,
      email: 'different@example.com' // Different email, same username
    };

    await expect(createUser(duplicateInput)).rejects.toThrow(/username already exists/i);
  });

  it('should reject duplicate email', async () => {
    // Create first user
    await createUser(testInput);

    // Try to create second user with same email
    const duplicateInput: CreateUserInput = {
      ...testInput,
      username: 'differentuser' // Different username, same email
    };

    await expect(createUser(duplicateInput)).rejects.toThrow(/email already exists/i);
  });

  it('should handle different user roles correctly', async () => {
    const roles = ['super_admin', 'admin', 'messenger', 'vendor'] as const;
    
    for (const role of roles) {
      const roleInput: CreateUserInput = {
        username: `user_${role}`,
        password: 'password123',
        email: `${role}@example.com`,
        role: role,
        branch: `${role}-branch`
      };

      const result = await createUser(roleInput);
      expect(result.role).toEqual(role);
    }
  });

  it('should create users with different branches', async () => {
    const branches = ['main-branch', 'secondary-branch', 'remote-branch'];
    
    for (let i = 0; i < branches.length; i++) {
      const branchInput: CreateUserInput = {
        username: `user${i}`,
        password: 'password123',
        email: `user${i}@example.com`,
        role: 'admin',
        branch: branches[i]
      };

      const result = await createUser(branchInput);
      expect(result.branch).toEqual(branches[i]);
    }
  });

  it('should set timestamps correctly', async () => {
    const beforeCreation = new Date();
    const result = await createUser(testInput);
    const afterCreation = new Date();

    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
    expect(result.created_at >= beforeCreation).toBe(true);
    expect(result.created_at <= afterCreation).toBe(true);
    expect(result.updated_at >= beforeCreation).toBe(true);
    expect(result.updated_at <= afterCreation).toBe(true);
  });
});