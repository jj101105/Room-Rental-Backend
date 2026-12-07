import { z } from 'zod';

export const validationSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().min(1).max(65535).default(3000),
    DB_CONNECTION: z.literal('mysql').default('mysql'),
    DB_HOST: z.string().min(1),
    DB_PORT: z.coerce.number().int().min(1).max(65535).default(3306),
    DB_DATABASE: z.string().min(1),
    DB_USERNAME: z.string().min(1),
    DB_PASSWORD: z.string().default(''),
    JWT_SECRET: z.string().min(32),
    JWT_EXPIRES_IN: z.coerce.number().int().positive().default(900),
    DEFAULT_ADMIN_EMAIL: z.string().email().default('admin@gmail.com'),
    DEFAULT_ADMIN_PASSWORD: z.string().min(1).default('@dM1&12345'),
    OBSERVE_APP_KEY: z.string().default(''),
    OBSERVE_APP_SECRET: z.string().default(''),
  })
  .passthrough();
