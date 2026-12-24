const { z } = require('zod');

const registerSchema = z
  .object({
    name: z
      .string({ required_error: 'Full name is required.' })
      .trim()
      .min(2, 'Name must be at least 2 characters.')
      .max(100, 'Name cannot exceed 100 characters.'),
    email: z
      .string({ required_error: 'Email address is required.' })
      .trim()
      .toLowerCase()
      .email('Enter a valid email address.'),
    password: z
      .string({ required_error: 'Password is required.' })
      .min(8, 'Password must be at least 8 characters.')
      .max(128, 'Password cannot exceed 128 characters.'),
  })
  .strict();

const loginSchema = z
  .object({
    email: z
      .string({ required_error: 'Email address is required.' })
      .trim()
      .toLowerCase()
      .email('Enter a valid email address.'),
    password: z
      .string({ required_error: 'Password is required.' })
      .min(1, 'Password is required.'),
  })
  .strict();

const updateOwnProfileSchema = z
  .object({
    name: z
      .string({ required_error: 'Full name is required.' })
      .trim()
      .min(2, 'Name must be at least 2 characters.')
      .max(100, 'Name cannot exceed 100 characters.'),
  })
  .strict();

const listUsersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  q: z.string().trim().max(100).optional().default(''),
  role: z.enum(['customer', 'admin', '']).optional().default(''),
  isActive: z.enum(['true', 'false', '']).optional().default(''),
});

const adminUpdateUserSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Name must be at least 2 characters.')
      .max(100, 'Name cannot exceed 100 characters.')
      .optional(),
    role: z.enum(['customer', 'admin']).optional(),
    isActive: z.boolean().optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one field to update.',
  });

module.exports = {
  registerSchema,
  loginSchema,
  updateOwnProfileSchema,
  listUsersQuerySchema,
  adminUpdateUserSchema,
};
