import { DataSource } from 'typeorm';
import { CreateUsers1764800000000 } from './migrations/1764800000000-create-users.js';
import { UpdateUsersForAuth1764900000000 } from './migrations/1764900000000-update-users-for-auth.js';
import { AddUserActiveStatus1765000000000 } from './migrations/1765000000000-add-user-active-status.js';
import { CreateRoomFeature1765100000000 } from './migrations/1765100000000-create-room-feature.js';
import { User } from '../users/entities/user.entity.js';
import { University } from '../universities/entities/university.entity.js';
import { Room } from '../rooms/entities/room.entity.js';
import { RoomMedia } from '../rooms/entities/room-media.entity.js';

function requiredEnvironmentValue(name: string, allowEmpty = false): string {
  const value = process.env[name];
  if (value === undefined || (!allowEmpty && value.length === 0)) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function getDatabaseDriverOptions(): { allowPublicKeyRetrieval: true } | undefined {
  if (process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL !== 'true') {
    return undefined;
  }

  const host = requiredEnvironmentValue('DB_HOST').toLowerCase();
  const nodeEnv = process.env.NODE_ENV ?? 'development';
  if (
    nodeEnv === 'production' ||
    !new Set(['localhost', '127.0.0.1', '::1']).has(host)
  ) {
    throw new Error(
      'DB_ALLOW_PUBLIC_KEY_RETRIEVAL is only allowed for a loopback database in development or test',
    );
  }

  return { allowPublicKeyRetrieval: true };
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
  extra: getDatabaseDriverOptions(),
  entities: [User, University, Room, RoomMedia],
  migrations: [
    CreateUsers1764800000000,
    UpdateUsersForAuth1764900000000,
    AddUserActiveStatus1765000000000,
    CreateRoomFeature1765100000000,
  ],
  synchronize: false,
});
