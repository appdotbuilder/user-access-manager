import { z } from 'zod';

// User roles enum
export const userRoleSchema = z.enum(['super_admin', 'admin', 'messenger', 'vendor']);
export type UserRole = z.infer<typeof userRoleSchema>;

// User schema
export const userSchema = z.object({
  id: z.number(),
  username: z.string(),
  password: z.string(),
  email: z.string(),
  role: userRoleSchema,
  branch: z.string(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type User = z.infer<typeof userSchema>;

// User creation input schema
export const createUserInputSchema = z.object({
  username: z.string().min(3).max(50),
  password: z.string().min(6).max(100), // Password should be hashed before storage
  email: z.string().email(),
  role: userRoleSchema,
  branch: z.string().min(1).max(100)
});

export type CreateUserInput = z.infer<typeof createUserInputSchema>;

// User update input schema
export const updateUserInputSchema = z.object({
  id: z.number(),
  username: z.string().min(3).max(50).optional(),
  password: z.string().min(6).max(100).optional(), // Password should be hashed before storage
  email: z.string().email().optional(),
  role: userRoleSchema.optional(),
  branch: z.string().min(1).max(100).optional()
});

export type UpdateUserInput = z.infer<typeof updateUserInputSchema>;

// Login input schema
export const loginInputSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1)
});

export type LoginInput = z.infer<typeof loginInputSchema>;

// Login response schema
export const loginResponseSchema = z.object({
  success: z.boolean(),
  user: userSchema.omit({ password: true }).optional(), // Exclude password from response
  message: z.string().optional()
});

export type LoginResponse = z.infer<typeof loginResponseSchema>;

// User query filters schema
export const userQueryFiltersSchema = z.object({
  role: userRoleSchema.optional(),
  branch: z.string().optional(),
  limit: z.number().int().positive().max(100).default(10),
  offset: z.number().int().nonnegative().default(0)
});

export type UserQueryFilters = z.infer<typeof userQueryFiltersSchema>;

// Safe user schema (without password)
export const safeUserSchema = userSchema.omit({ password: true });
export type SafeUser = z.infer<typeof safeUserSchema>;