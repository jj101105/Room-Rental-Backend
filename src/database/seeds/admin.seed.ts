import * as bcrypt from 'bcrypt';
import dataSource from '../data-source.js';
import { UserRole } from '../../common/constants/user-role.enum.js';
import { User } from '../../users/entities/user.entity.js';

const rounds = 12;

try {
  await dataSource.initialize();
  const email = process.env.DEFAULT_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.DEFAULT_ADMIN_PASSWORD;
  if (!email || !password) {
    throw new Error('Missing required environment variables: DEFAULT_ADMIN_EMAIL, DEFAULT_ADMIN_PASSWORD');
  }
  const users = dataSource.getRepository(User);
  const existing = await users.findOneBy({ email });
  if (!existing) {
    await users.save(users.create({
      email,
      firstName: 'Default',
      lastName: 'Administrator',
      passwordHash: await bcrypt.hash(password, rounds),
      role: UserRole.ADMIN,
    }));
    console.info(`Created default administrator account: ${email}`);
  } else {
    console.info(`Administrator account already exists: ${email}`);
  }
} finally {
  if (dataSource.isInitialized) await dataSource.destroy();
}
