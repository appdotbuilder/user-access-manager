import { db } from '../db';
import { usersTable } from '../db/schema';
import { eq } from 'drizzle-orm';
import { type LoginInput, type LoginResponse } from '../schema';

export async function loginUser(input: LoginInput): Promise<LoginResponse> {
  try {
    // Query user by username
    const users = await db.select()
      .from(usersTable)
      .where(eq(usersTable.username, input.username))
      .execute();

    // Check if user exists
    if (users.length === 0) {
      return {
        success: false,
        message: 'Invalid username or password'
      };
    }

    const user = users[0];

    // Verify password (direct comparison for now - in production use proper password hashing)
    if (user.password !== input.password) {
      return {
        success: false,
        message: 'Invalid username or password'
      };
    }

    // Return success response without password
    const { password, ...safeUser } = user;
    return {
      success: true,
      user: safeUser,
      message: 'Login successful'
    };
  } catch (error) {
    console.error('Login failed:', error);
    throw error;
  }
}