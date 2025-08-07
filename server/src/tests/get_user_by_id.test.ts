import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { usersTable } from '../db/schema';
import { type CreateUserInput } from '../schema';
import { getUserById } from '../handlers/get_user_by_id';
import { eq } from 'drizzle-orm';

// Test user data
const testUserInput: CreateUserInput = {
  username: 'testuser',
  password: 'hashedpassword123',
  email: 'test@example.com',
  role: 'admin',
  branch: 'main-branch'
};

describe('getUserById', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return a user by ID without password', async () => {
    // Create test user first
    const insertResult = await db.insert(usersTable)
      .values(testUserInput)
      .returning()
      .execute();

    const createdUser = insertResult[0];

    // Test the handler
    const result = await getUserById(createdUser.id);

    // Verify user data is returned correctly
    expect(result).toBeDefined();
    expect(result!.id).toEqual(createdUser.id);
    expect(result!.username).toEqual('testuser');
    expect(result!.email).toEqual('test@example.com');
    expect(result!.role).toEqual('admin');
    expect(result!.branch).toEqual('main-branch');
    expect(result!.created_at).toBeInstanceOf(Date);
    expect(result!.updated_at).toBeInstanceOf(Date);

    // Verify password is NOT included in response
    expect((result as any).password).toBeUndefined();
  });

  it('should return null when user does not exist', async () => {
    // Test with non-existent user ID
    const result = await getUserById(999);

    expect(result).toBeNull();
  });

  it('should return different user roles correctly', async () => {
    // Create users with different roles
    const superAdminInput: CreateUserInput = {
      username: 'superadmin',
      password: 'hashedpassword123',
      email: 'superadmin@example.com',
      role: 'super_admin',
      branch: 'headquarters'
    };

    const vendorInput: CreateUserInput = {
      username: 'vendor1',
      password: 'hashedpassword123',
      email: 'vendor@example.com',
      role: 'vendor',
      branch: 'vendor-branch'
    };

    const messengerInput: CreateUserInput = {
      username: 'messenger1',
      password: 'hashedpassword123',
      email: 'messenger@example.com',
      role: 'messenger',
      branch: 'delivery-branch'
    };

    // Insert all users
    const superAdminResult = await db.insert(usersTable)
      .values(superAdminInput)
      .returning()
      .execute();

    const vendorResult = await db.insert(usersTable)
      .values(vendorInput)
      .returning()
      .execute();

    const messengerResult = await db.insert(usersTable)
      .values(messengerInput)
      .returning()
      .execute();

    // Test retrieving each user
    const superAdmin = await getUserById(superAdminResult[0].id);
    const vendor = await getUserById(vendorResult[0].id);
    const messenger = await getUserById(messengerResult[0].id);

    // Verify roles are correct
    expect(superAdmin!.role).toEqual('super_admin');
    expect(superAdmin!.branch).toEqual('headquarters');

    expect(vendor!.role).toEqual('vendor');
    expect(vendor!.branch).toEqual('vendor-branch');

    expect(messenger!.role).toEqual('messenger');
    expect(messenger!.branch).toEqual('delivery-branch');
  });

  it('should handle database queries correctly', async () => {
    // Create test user
    const insertResult = await db.insert(usersTable)
      .values(testUserInput)
      .returning()
      .execute();

    const createdUser = insertResult[0];

    // Get user via handler
    const handlerResult = await getUserById(createdUser.id);

    // Verify by querying database directly
    const dbResult = await db.select()
      .from(usersTable)
      .where(eq(usersTable.id, createdUser.id))
      .execute();

    expect(dbResult).toHaveLength(1);
    expect(handlerResult!.id).toEqual(dbResult[0].id);
    expect(handlerResult!.username).toEqual(dbResult[0].username);
    expect(handlerResult!.email).toEqual(dbResult[0].email);
    
    // Verify the database has the password but handler result doesn't
    expect(dbResult[0].password).toBeDefined();
    expect((handlerResult as any).password).toBeUndefined();
  });

  it('should preserve timestamps correctly', async () => {
    // Create test user
    const insertResult = await db.insert(usersTable)
      .values(testUserInput)
      .returning()
      .execute();

    const createdUser = insertResult[0];

    // Test the handler
    const result = await getUserById(createdUser.id);

    // Verify timestamps are Date objects
    expect(result!.created_at).toBeInstanceOf(Date);
    expect(result!.updated_at).toBeInstanceOf(Date);
    
    // Verify timestamps match the created user
    expect(result!.created_at.getTime()).toEqual(createdUser.created_at.getTime());
    expect(result!.updated_at.getTime()).toEqual(createdUser.updated_at.getTime());
  });
});