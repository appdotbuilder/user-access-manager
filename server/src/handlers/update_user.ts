import { db } from '../db';
import { usersTable } from '../db/schema';
import { type UpdateUserInput, type SafeUser } from '../schema';
import { eq, and, ne } from 'drizzle-orm';

export const updateUser = async (input: UpdateUserInput): Promise<SafeUser> => {
  try {
    // First, check if user exists
    const existingUser = await db.select()
      .from(usersTable)
      .where(eq(usersTable.id, input.id))
      .execute();

    if (existingUser.length === 0) {
      throw new Error(`User with id ${input.id} not found`);
    }

    // Check for username uniqueness if username is being updated
    if (input.username) {
      const usernameCheck = await db.select()
        .from(usersTable)
        .where(and(
          eq(usersTable.username, input.username),
          ne(usersTable.id, input.id)
        ))
        .execute();

      if (usernameCheck.length > 0) {
        throw new Error('Username already exists');
      }
    }

    // Check for email uniqueness if email is being updated
    if (input.email) {
      const emailCheck = await db.select()
        .from(usersTable)
        .where(and(
          eq(usersTable.email, input.email),
          ne(usersTable.id, input.id)
        ))
        .execute();

      if (emailCheck.length > 0) {
        throw new Error('Email already exists');
      }
    }

    // Build update values - only include fields that are provided
    const updateValues: any = {
      updated_at: new Date()
    };

    if (input.username !== undefined) {
      updateValues.username = input.username;
    }
    if (input.password !== undefined) {
      // Note: In a real application, password should be hashed here
      // For this implementation, we'll store it as-is
      updateValues.password = input.password;
    }
    if (input.email !== undefined) {
      updateValues.email = input.email;
    }
    if (input.role !== undefined) {
      updateValues.role = input.role;
    }
    if (input.branch !== undefined) {
      updateValues.branch = input.branch;
    }

    // Update the user
    const result = await db.update(usersTable)
      .set(updateValues)
      .where(eq(usersTable.id, input.id))
      .returning()
      .execute();

    const updatedUser = result[0];

    // Return safe user (without password)
    return {
      id: updatedUser.id,
      username: updatedUser.username,
      email: updatedUser.email,
      role: updatedUser.role,
      branch: updatedUser.branch,
      created_at: updatedUser.created_at,
      updated_at: updatedUser.updated_at
    };
  } catch (error) {
    console.error('User update failed:', error);
    throw error;
  }
};