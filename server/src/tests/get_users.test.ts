import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { usersTable } from '../db/schema';
import { type CreateUserInput, type UserQueryFilters } from '../schema';
import { getUsers } from '../handlers/get_users';

// Test user data
const testUsers = [
  {
    username: 'admin1',
    password: 'hashedpass1',
    email: 'admin1@example.com',
    role: 'admin' as const,
    branch: 'main'
  },
  {
    username: 'messenger1',
    password: 'hashedpass2',
    email: 'messenger1@example.com',
    role: 'messenger' as const,
    branch: 'main'
  },
  {
    username: 'vendor1',
    password: 'hashedpass3',
    email: 'vendor1@example.com',
    role: 'vendor' as const,
    branch: 'branch-a'
  },
  {
    username: 'super1',
    password: 'hashedpass4',
    email: 'super1@example.com',
    role: 'super_admin' as const,
    branch: 'main'
  }
];

describe('getUsers', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return all users with basic filters', async () => {
    // Create test users
    await db.insert(usersTable).values(testUsers).execute();

    const result = await getUsers();

    expect(result).toHaveLength(4);
    
    // Verify password is not included
    result.forEach(user => {
      expect(user).not.toHaveProperty('password');
      expect(user.id).toBeDefined();
      expect(user.username).toBeDefined();
      expect(user.email).toBeDefined();
      expect(user.role).toBeDefined();
      expect(user.branch).toBeDefined();
      expect(user.created_at).toBeInstanceOf(Date);
      expect(user.updated_at).toBeInstanceOf(Date);
    });
  });

  it('should filter users by role', async () => {
    // Create test users
    await db.insert(usersTable).values(testUsers).execute();

    const filters: UserQueryFilters = {
      role: 'admin',
      limit: 10,
      offset: 0
    };

    const result = await getUsers(filters);

    expect(result).toHaveLength(1);
    expect(result[0].username).toEqual('admin1');
    expect(result[0].role).toEqual('admin');
    expect(result[0]).not.toHaveProperty('password');
  });

  it('should filter users by branch', async () => {
    // Create test users
    await db.insert(usersTable).values(testUsers).execute();

    const filters: UserQueryFilters = {
      branch: 'branch-a',
      limit: 10,
      offset: 0
    };

    const result = await getUsers(filters);

    expect(result).toHaveLength(1);
    expect(result[0].username).toEqual('vendor1');
    expect(result[0].branch).toEqual('branch-a');
    expect(result[0]).not.toHaveProperty('password');
  });

  it('should filter users by both role and branch', async () => {
    // Create test users
    await db.insert(usersTable).values(testUsers).execute();

    const filters: UserQueryFilters = {
      role: 'messenger',
      branch: 'main',
      limit: 10,
      offset: 0
    };

    const result = await getUsers(filters);

    expect(result).toHaveLength(1);
    expect(result[0].username).toEqual('messenger1');
    expect(result[0].role).toEqual('messenger');
    expect(result[0].branch).toEqual('main');
  });

  it('should return empty array when no matches found', async () => {
    // Create test users
    await db.insert(usersTable).values(testUsers).execute();

    const filters: UserQueryFilters = {
      role: 'admin',
      branch: 'nonexistent-branch',
      limit: 10,
      offset: 0
    };

    const result = await getUsers(filters);

    expect(result).toHaveLength(0);
  });

  it('should apply pagination with limit', async () => {
    // Create test users
    await db.insert(usersTable).values(testUsers).execute();

    const filters: UserQueryFilters = {
      limit: 2,
      offset: 0
    };

    const result = await getUsers(filters);

    expect(result).toHaveLength(2);
    expect(result.every(user => !('password' in user))).toBe(true);
  });

  it('should apply pagination with offset', async () => {
    // Create test users
    await db.insert(usersTable).values(testUsers).execute();

    // Get first page
    const firstPageFilters: UserQueryFilters = {
      limit: 2,
      offset: 0
    };
    const firstPage = await getUsers(firstPageFilters);

    // Get second page
    const secondPageFilters: UserQueryFilters = {
      limit: 2,
      offset: 2
    };
    const secondPage = await getUsers(secondPageFilters);

    expect(firstPage).toHaveLength(2);
    expect(secondPage).toHaveLength(2);
    
    // Ensure pages contain different users
    const firstPageIds = firstPage.map(u => u.id);
    const secondPageIds = secondPage.map(u => u.id);
    
    firstPageIds.forEach(id => {
      expect(secondPageIds).not.toContain(id);
    });
  });

  it('should handle empty database', async () => {
    const result = await getUsers();

    expect(result).toHaveLength(0);
  });

  it('should work with default filter values', async () => {
    // Create test users
    await db.insert(usersTable).values(testUsers).execute();

    // Test with no filters (should use defaults)
    const result = await getUsers();

    expect(result).toHaveLength(4);
    expect(result.every(user => !('password' in user))).toBe(true);
  });

  it('should work with explicit default values', async () => {
    // Create test users
    await db.insert(usersTable).values(testUsers).execute();

    // Test with explicit default values
    const filters: UserQueryFilters = {
      limit: 10,
      offset: 0
    };

    const result = await getUsers(filters);

    expect(result).toHaveLength(4);
    expect(result.every(user => !('password' in user))).toBe(true);
  });
});