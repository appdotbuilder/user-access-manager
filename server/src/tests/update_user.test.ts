import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { usersTable } from '../db/schema';
import { type UpdateUserInput, type CreateUserInput } from '../schema';
import { updateUser } from '../handlers/update_user';
import { eq } from 'drizzle-orm';

// Helper function to create a test user
const createTestUser = async (userData: CreateUserInput) => {
  const result = await db.insert(usersTable)
    .values({
      username: userData.username,
      password: userData.password,
      email: userData.email,
      role: userData.role,
      branch: userData.branch
    })
    .returning()
    .execute();
  
  return result[0];
};

// Test input for creating initial user
const initialUserData: CreateUserInput = {
  username: 'testuser',
  password: 'password123',
  email: 'test@example.com',
  role: 'vendor',
  branch: 'main-branch'
};

describe('updateUser', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should update user username successfully', async () => {
    // Create initial user
    const createdUser = await createTestUser(initialUserData);

    const updateInput: UpdateUserInput = {
      id: createdUser.id,
      username: 'updateduser'
    };

    const result = await updateUser(updateInput);

    expect(result.id).toEqual(createdUser.id);
    expect(result.username).toEqual('updateduser');
    expect(result.email).toEqual(initialUserData.email);
    expect(result.role).toEqual(initialUserData.role);
    expect(result.branch).toEqual(initialUserData.branch);
    expect(result.updated_at).toBeInstanceOf(Date);
    expect(result.updated_at.getTime()).toBeGreaterThan(createdUser.updated_at.getTime());
    expect(result).not.toHaveProperty('password'); // Should not include password
  });

  it('should update user email successfully', async () => {
    const createdUser = await createTestUser(initialUserData);

    const updateInput: UpdateUserInput = {
      id: createdUser.id,
      email: 'newemail@example.com'
    };

    const result = await updateUser(updateInput);

    expect(result.email).toEqual('newemail@example.com');
    expect(result.username).toEqual(initialUserData.username);
  });

  it('should update user role successfully', async () => {
    const createdUser = await createTestUser(initialUserData);

    const updateInput: UpdateUserInput = {
      id: createdUser.id,
      role: 'admin'
    };

    const result = await updateUser(updateInput);

    expect(result.role).toEqual('admin');
    expect(result.username).toEqual(initialUserData.username);
  });

  it('should update multiple fields simultaneously', async () => {
    const createdUser = await createTestUser(initialUserData);

    const updateInput: UpdateUserInput = {
      id: createdUser.id,
      username: 'multifielduser',
      email: 'multifield@example.com',
      role: 'messenger',
      branch: 'new-branch'
    };

    const result = await updateUser(updateInput);

    expect(result.username).toEqual('multifielduser');
    expect(result.email).toEqual('multifield@example.com');
    expect(result.role).toEqual('messenger');
    expect(result.branch).toEqual('new-branch');
  });

  it('should update password successfully', async () => {
    const createdUser = await createTestUser(initialUserData);

    const updateInput: UpdateUserInput = {
      id: createdUser.id,
      password: 'newpassword456'
    };

    const result = await updateUser(updateInput);

    // Verify password was updated in database
    const updatedUserInDb = await db.select()
      .from(usersTable)
      .where(eq(usersTable.id, createdUser.id))
      .execute();

    expect(updatedUserInDb[0].password).toEqual('newpassword456');
    expect(result).not.toHaveProperty('password'); // Should not include password in response
  });

  it('should save updated data to database', async () => {
    const createdUser = await createTestUser(initialUserData);

    const updateInput: UpdateUserInput = {
      id: createdUser.id,
      username: 'dbsavetest',
      email: 'dbtest@example.com'
    };

    await updateUser(updateInput);

    // Verify changes were saved to database
    const updatedUserInDb = await db.select()
      .from(usersTable)
      .where(eq(usersTable.id, createdUser.id))
      .execute();

    expect(updatedUserInDb).toHaveLength(1);
    expect(updatedUserInDb[0].username).toEqual('dbsavetest');
    expect(updatedUserInDb[0].email).toEqual('dbtest@example.com');
    expect(updatedUserInDb[0].updated_at).toBeInstanceOf(Date);
    expect(updatedUserInDb[0].updated_at.getTime()).toBeGreaterThan(createdUser.updated_at.getTime());
  });

  it('should throw error when user does not exist', async () => {
    const updateInput: UpdateUserInput = {
      id: 99999,
      username: 'nonexistent'
    };

    await expect(updateUser(updateInput)).rejects.toThrow(/User with id 99999 not found/i);
  });

  it('should throw error when updating to existing username', async () => {
    // Create two users
    const user1 = await createTestUser(initialUserData);
    const user2Data: CreateUserInput = {
      username: 'seconduser',
      password: 'password456',
      email: 'second@example.com',
      role: 'admin',
      branch: 'second-branch'
    };
    const user2 = await createTestUser(user2Data);

    // Try to update user2's username to user1's username
    const updateInput: UpdateUserInput = {
      id: user2.id,
      username: user1.username
    };

    await expect(updateUser(updateInput)).rejects.toThrow(/Username already exists/i);
  });

  it('should throw error when updating to existing email', async () => {
    // Create two users
    const user1 = await createTestUser(initialUserData);
    const user2Data: CreateUserInput = {
      username: 'seconduser',
      password: 'password456',
      email: 'second@example.com',
      role: 'admin',
      branch: 'second-branch'
    };
    const user2 = await createTestUser(user2Data);

    // Try to update user2's email to user1's email
    const updateInput: UpdateUserInput = {
      id: user2.id,
      email: user1.email
    };

    await expect(updateUser(updateInput)).rejects.toThrow(/Email already exists/i);
  });

  it('should allow updating username to same value', async () => {
    const createdUser = await createTestUser(initialUserData);

    const updateInput: UpdateUserInput = {
      id: createdUser.id,
      username: createdUser.username // Same username
    };

    const result = await updateUser(updateInput);

    expect(result.username).toEqual(createdUser.username);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should allow updating email to same value', async () => {
    const createdUser = await createTestUser(initialUserData);

    const updateInput: UpdateUserInput = {
      id: createdUser.id,
      email: createdUser.email // Same email
    };

    const result = await updateUser(updateInput);

    expect(result.email).toEqual(createdUser.email);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should handle partial updates correctly', async () => {
    const createdUser = await createTestUser(initialUserData);

    // Only update branch
    const updateInput: UpdateUserInput = {
      id: createdUser.id,
      branch: 'updated-branch'
    };

    const result = await updateUser(updateInput);

    // Verify only branch was updated, other fields remain unchanged
    expect(result.branch).toEqual('updated-branch');
    expect(result.username).toEqual(initialUserData.username);
    expect(result.email).toEqual(initialUserData.email);
    expect(result.role).toEqual(initialUserData.role);
    expect(result.updated_at.getTime()).toBeGreaterThan(createdUser.updated_at.getTime());
  });
});