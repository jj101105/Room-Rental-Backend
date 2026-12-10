import { validationSchema } from './validation.schema.js';

const requiredEnvironment = {
  DB_HOST: '127.0.0.1',
  DB_DATABASE: 'choul-now',
  DB_USERNAME: 'root',
  JWT_SECRET: 'a'.repeat(32),
  R2_ACCOUNT_ID: 'test-account',
  R2_ACCESS_KEY_ID: 'test-access-key',
  R2_SECRET_ACCESS_KEY: 'test-secret-key',
  R2_BUCKET: 'test-bucket',
  R2_PUBLIC_URL: 'https://media.example.test',
};

describe('database public-key retrieval configuration', () => {
  it('is disabled by default', () => {
    const result = validationSchema.safeParse(requiredEnvironment);

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.DB_ALLOW_PUBLIC_KEY_RETRIEVAL).toBe('false');
    }
  });

  it('allows the opt-in only for a loopback database outside production', () => {
    const development = validationSchema.safeParse({
      ...requiredEnvironment,
      DB_ALLOW_PUBLIC_KEY_RETRIEVAL: 'true',
    });
    const production = validationSchema.safeParse({
      ...requiredEnvironment,
      NODE_ENV: 'production',
      DB_ALLOW_PUBLIC_KEY_RETRIEVAL: 'true',
    });
    const remoteDatabase = validationSchema.safeParse({
      ...requiredEnvironment,
      DB_HOST: 'mysql.internal',
      DB_ALLOW_PUBLIC_KEY_RETRIEVAL: 'true',
    });

    expect(development.success).toBe(true);
    expect(production.success).toBe(false);
    expect(remoteDatabase.success).toBe(false);
  });
});
