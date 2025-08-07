import { db } from '../db';
import { usersTable } from '../db/schema';
import { type SafeUser } from '../schema';
import { eq } from 'drizzle-orm';

export async function getUserById(id: number): Promise<SafeUser | null> {
  try {
    // Query user by ID
    const result = await db.select()
      .from(usersTable)
      .where(eq(usersTable.id, id))
      .execute();

    if (result.length === 0) {
      return null;
    }

    const user = result[0];
    
    // Return user without password field
    return {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      branch: user.branch,
      created_at: user.created_at,
      updated_at: user.updated_at
    };
  } catch (error) {
    console.error('Get user by ID failed:', error);
    throw error;
  }
}