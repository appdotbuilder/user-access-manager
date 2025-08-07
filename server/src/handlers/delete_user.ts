import { db } from '../db';
import { usersTable } from '../db/schema';
import { eq } from 'drizzle-orm';

export async function deleteUser(id: number): Promise<{ success: boolean; message?: string }> {
  try {
    // Check if user exists before attempting deletion
    const existingUser = await db.select()
      .from(usersTable)
      .where(eq(usersTable.id, id))
      .execute();

    if (existingUser.length === 0) {
      return {
        success: false,
        message: 'User not found'
      };
    }

    // Delete the user
    const result = await db.delete(usersTable)
      .where(eq(usersTable.id, id))
      .execute();

    return {
      success: true,
      message: 'User deleted successfully'
    };
  } catch (error) {
    console.error('User deletion failed:', error);
    throw error;
  }
}