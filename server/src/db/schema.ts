import { serial, text, pgTable, timestamp, pgEnum } from 'drizzle-orm/pg-core';

// Define user roles enum
export const userRoleEnum = pgEnum('user_role', ['super_admin', 'admin', 'messenger', 'vendor']);

// Users table
export const usersTable = pgTable('users', {
  id: serial('id').primaryKey(),
  username: text('username').notNull().unique(),
  password: text('password').notNull(), // Should store hashed passwords
  email: text('email').notNull().unique(),
  role: userRoleEnum('role').notNull(),
  branch: text('branch').notNull(),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
});

// TypeScript types for the table schema
export type User = typeof usersTable.$inferSelect; // For SELECT operations
export type NewUser = typeof usersTable.$inferInsert; // For INSERT operations

// Export all tables for proper query building and relations
export const tables = { users: usersTable };