import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { usersTable } from '../db/schema';
import { type CreateUserInput } from '../schema';
import { deleteUser } from '../handlers/delete_user';
import { eq } from 'drizzle-orm';

// Test user input
const testUserInput: CreateUserInput = {
  username: 'testuser',
  password: 'password123',
  email: 'test@example.com',
  role: 'admin',
  branch: 'Test Branch'
};

describe('deleteUser', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should delete an existing user', async () => {
    // Create a user first
    const createdUsers = await db.insert(usersTable)
      .values(testUserInput)
      .returning()
      .execute();

    const userId = createdUsers[0].id;

    // Delete the user
    const result = await deleteUser(userId);

    // Verify successful deletion
    expect(result.success).toBe(true);
    expect(result.message).toEqual('User deleted successfully');

    // Verify user no longer exists in database
    const deletedUser = await db.select()
      .from(usersTable)
      .where(eq(usersTable.id, userId))
      .execute();

    expect(deletedUser).toHaveLength(0);
  });

  it('should return failure for non-existent user', async () => {
    // Try to delete a user that doesn't exist
    const result = await deleteUser(999);

    // Verify failure response
    expect(result.success).toBe(false);
    expect(result.message).toEqual('User not found');
  });

  it('should handle multiple users correctly', async () => {
    // Create multiple users
    const user1Input = { ...testUserInput, username: 'user1', email: 'user1@example.com' };
    const user2Input = { ...testUserInput, username: 'user2', email: 'user2@example.com' };

    const createdUser1 = await db.insert(usersTable)
      .values(user1Input)
      .returning()
      .execute();

    const createdUser2 = await db.insert(usersTable)
      .values(user2Input)
      .returning()
      .execute();

    const user1Id = createdUser1[0].id;
    const user2Id = createdUser2[0].id;

    // Delete only the first user
    const result = await deleteUser(user1Id);

    expect(result.success).toBe(true);

    // Verify first user is deleted
    const deletedUser = await db.select()
      .from(usersTable)
      .where(eq(usersTable.id, user1Id))
      .execute();

    expect(deletedUser).toHaveLength(0);

    // Verify second user still exists
    const remainingUser = await db.select()
      .from(usersTable)
      .where(eq(usersTable.id, user2Id))
      .execute();

    expect(remainingUser).toHaveLength(1);
    expect(remainingUser[0].username).toEqual('user2');
  });

  it('should verify user data before deletion', async () => {
    // Create a user with specific data
    const specificUser = {
      ...testUserInput,
      username: 'specific_user',
      email: 'specific@example.com',
      role: 'vendor' as const,
      branch: 'Specific Branch'
    };

    const createdUsers = await db.insert(usersTable)
      .values(specificUser)
      .returning()
      .execute();

    const userId = createdUsers[0].id;

    // Verify user exists with correct data before deletion
    const userBeforeDeletion = await db.select()
      .from(usersTable)
      .where(eq(usersTable.id, userId))
      .execute();

    expect(userBeforeDeletion).toHaveLength(1);
    expect(userBeforeDeletion[0].username).toEqual('specific_user');
    expect(userBeforeDeletion[0].role).toEqual('vendor');
    expect(userBeforeDeletion[0].branch).toEqual('Specific Branch');

    // Delete the user
    const result = await deleteUser(userId);

    expect(result.success).toBe(true);

    // Verify complete removal
    const userAfterDeletion = await db.select()
      .from(usersTable)
      .where(eq(usersTable.id, userId))
      .execute();

    expect(userAfterDeletion).toHaveLength(0);
  });

  it('should handle deletion of users with different roles', async () => {
    // Create users with different roles
    const superAdminUser = { ...testUserInput, username: 'superadmin', email: 'super@example.com', role: 'super_admin' as const };
    const messengerUser = { ...testUserInput, username: 'messenger', email: 'messenger@example.com', role: 'messenger' as const };

    const superAdmin = await db.insert(usersTable).values(superAdminUser).returning().execute();
    const messenger = await db.insert(usersTable).values(messengerUser).returning().execute();

    // Delete both users
    const result1 = await deleteUser(superAdmin[0].id);
    const result2 = await deleteUser(messenger[0].id);

    expect(result1.success).toBe(true);
    expect(result2.success).toBe(true);

    // Verify both are deleted
    const remainingUsers = await db.select().from(usersTable).execute();
    expect(remainingUsers).toHaveLength(0);
  });
});