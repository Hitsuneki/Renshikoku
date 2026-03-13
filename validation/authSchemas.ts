import { z } from 'zod';

// ─── Login ────────────────────────────────────────────────────────────────────
export const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Invalid email address'),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .max(128, 'Password too long'),
  rememberSession: z.boolean().optional(),
});

// ─── Register ─────────────────────────────────────────────────────────────────
export const registerSchema = z
  .object({
    email: z
      .string()
      .min(1, 'Email is required')
      .email('Invalid email address'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'One uppercase letter required')
      .regex(/[0-9]/, 'One number required')
      .max(128, 'Password too long'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

// ─── Account Setup ────────────────────────────────────────────────────────────
export const setupSchema = z
  .object({
    firstName: z
      .string()
      .min(1, 'First name required')
      .max(50, 'Too long')
      .regex(/^[a-zA-Z\s-]+$/, 'Letters, spaces and hyphens only'),
    lastName: z
      .string()
      .min(1, 'Last name required')
      .max(50, 'Too long')
      .regex(/^[a-zA-Z\s-]+$/, 'Letters, spaces and hyphens only'),
    homepageRedirect: z
      .string()
      .optional()
      .refine((val) => !val || val.startsWith('/'), {
        message: "Must start with '/'",
      }),
  })
  .refine((data) => data.firstName.trim() && data.lastName.trim(), {
    message: 'Full name required',
    path: ['firstName'],
  });

// ─── Inferred Types ───────────────────────────────────────────────────────────
export type LoginFormData    = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
export type SetupFormData    = z.infer<typeof setupSchema>;
