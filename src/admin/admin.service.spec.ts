import { ForbiddenException } from '@nestjs/common';
import type { Repository } from 'typeorm';
import { UserRole } from '../common/constants/user-role.enum.js';
import { User } from '../users/entities/user.entity.js';
import { AdminService } from './admin.service.js';

describe('AdminService', () => {
  it('prevents status changes to administrator accounts', async () => {
    const user = { id: 'admin-id', role: UserRole.ADMIN, isActive: true };
    const saveUser = vi.fn();
    const repository = {
      findOneBy: vi.fn().mockResolvedValue(user),
      save: saveUser,
    } as unknown as Repository<User>;
    const service = new AdminService(repository);

    await expect(service.updateUserStatus('admin-id', false)).rejects.toBeInstanceOf(
      ForbiddenException,
    );
    expect(saveUser).not.toHaveBeenCalled();
  });

  it('updates the active status for a normal user', async () => {
    const user = {
      id: 'user-id',
      firstName: 'Test',
      lastName: 'User',
      email: 'user@example.test',
      role: UserRole.USER,
      isActive: true,
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      updatedAt: new Date('2026-01-01T00:00:00.000Z'),
    };
    const saveUser = vi.fn().mockImplementation(async (value: User) => value);
    const repository = {
      findOneBy: vi.fn().mockResolvedValue(user),
      save: saveUser,
    } as unknown as Repository<User>;
    const service = new AdminService(repository);

    const result = await service.updateUserStatus('user-id', false);

    expect(result.isActive).toBe(false);
    expect(saveUser).toHaveBeenCalledWith(user);
  });
});
