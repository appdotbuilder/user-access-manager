import { db } from '../db';
import { usersTable } from '../db/schema';
import { type UserQueryFilters, type SafeUser } from '../schema';
import { eq, and, type SQL } from 'drizzle-orm';

export async function getUsers(filters?: UserQueryFilters): Promise<SafeUser[]> {
  try {
    // Apply defaults if filters not provided
    const appliedFilters: UserQueryFilters = {
      limit: filters?.limit ?? 10,
      offset: filters?.offset ?? 0,
      role: filters?.role,
      branch: filters?.branch
    };

    // Build conditions array for filtering
    const conditions: SQL<unknown>[] = [];

    if (appliedFilters.role) {
      conditions.push(eq(usersTable.role, appliedFilters.role));
    }

    if (appliedFilters.branch) {
      conditions.push(eq(usersTable.branch, appliedFilters.branch));
    }

    // Build the complete query in one go to avoid type inference issues
    const baseQuery = db.select({
      id: usersTable.id,
      username: usersTable.username,
      email: usersTable.email,
      role: usersTable.role,
      branch: usersTable.branch,
      created_at: usersTable.created_at,
      updated_at: usersTable.updated_at
    }).from(usersTable);

    // Execute query with or without conditions
    const results = conditions.length > 0
      ? await baseQuery
          .where(conditions.length === 1 ? conditions[0] : and(...conditions))
          .limit(appliedFilters.limit)
          .offset(appliedFilters.offset)
          .execute()
      : await baseQuery
          .limit(appliedFilters.limit)
          .offset(appliedFilters.offset)
          .execute();

    return results;
  } catch (error) {
    console.error('Get users failed:', error);
    throw error;
  }
}