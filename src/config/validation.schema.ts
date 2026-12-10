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
    DB_ALLOW_PUBLIC_KEY_RETRIEVAL: z.enum(['true', 'false']).default('false'),
    JWT_SECRET: z.string().min(32),
    JWT_EXPIRES_IN: z.coerce.number().int().positive().default(900),
    DEFAULT_ADMIN_EMAIL: z.string().email().default('admin@gmail.com'),
    DEFAULT_ADMIN_PASSWORD: z.string().min(1).default('@dM1&12345'),
    OBSERVE_APP_KEY: z.string().default(''),
    OBSERVE_APP_SECRET: z.string().default(''),
    R2_ACCOUNT_ID: z.string().min(1),
    R2_ACCESS_KEY_ID: z.string().min(1),
    R2_SECRET_ACCESS_KEY: z.string().min(1),
    R2_BUCKET: z.string().min(1),
    R2_PUBLIC_URL: z.string().url().refine((value) => value.startsWith('https://'), {
      message: 'R2_PUBLIC_URL must use HTTPS',
    }),
  })
  .passthrough()
  .superRefine((environment, context) => {
    if (environment.DB_ALLOW_PUBLIC_KEY_RETRIEVAL !== 'true') {
      return;
    }

    const loopbackHosts = new Set(['localhost', '127.0.0.1', '::1']);
    if (
      environment.NODE_ENV === 'production' ||
      !loopbackHosts.has(environment.DB_HOST.toLowerCase())
    ) {
      context.addIssue({
        code: 'custom',
        path: ['DB_ALLOW_PUBLIC_KEY_RETRIEVAL'],
        message:
          'Public key retrieval is only allowed for a loopback database in development or test',
      });
    }
  });
