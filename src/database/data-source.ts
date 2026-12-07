import { DataSource } from 'typeorm';
import { CreateUsers1764800000000 } from './migrations/1764800000000-create-users.js';
import { User } from '../users/entities/user.entity.js';
import { UpdateUsersForAuth1764900000000 } from './migrations/1764900000000-update-users-for-auth.js';

function requiredEnvironmentValue(name: string, allowEmpty = false): string {
  const value = process.env[name];
  if (value === undefined || (!allowEmpty && value.length === 0)) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

const port = Number(process.env.DB_PORT ?? 3306);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('DB_PORT must be an integer between 1 and 65535');
}

export default new DataSource({
  type: 'mysql',
  host: requiredEnvironmentValue('DB_HOST'),
  port,
  username: requiredEnvironmentValue('DB_USERNAME'),
  password: requiredEnvironmentValue('DB_PASSWORD', true),
  database: requiredEnvironmentValue('DB_DATABASE'),
  entities: [User],
  migrations: [CreateUsers1764800000000, UpdateUsersForAuth1764900000000],
  synchronize: false,
});
