import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserRole } from '../common/constants/user-role.enum.js';
import {
  toUserResponse,
  type UserResponseDto,
} from '../users/dto/user-response.dto.js';
import { User } from '../users/entities/user.entity.js';

export interface AdminUserPage {
  data: UserResponseDto[];
  total: number;
  page: number;
  limit: number;
}

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User)
    private readonly users: Repository<User>,
  ) {}

  async getDashboardStats() {
    return {
      totalUsers: await this.users.count({ where: { role: UserRole.USER } }),
      totalRoomListings: null,
      pendingListings: null,
      approvedListings: null,
    };
  }

  async findUsers(page = 1, limit = 20, search = ''): Promise<AdminUserPage> {
    const currentPage = Number.isFinite(page) ? Math.max(1, Math.floor(page)) : 1;
    const pageSize = Number.isFinite(limit)
      ? Math.min(100, Math.max(1, Math.floor(limit)))
      : 20;
    const query = this.users
      .createQueryBuilder('user')
      .where('user.role = :role', { role: UserRole.USER });

    if (search.trim()) {
      query.andWhere(
        '(LOWER(user.firstName) LIKE :search OR LOWER(user.lastName) LIKE :search OR LOWER(user.email) LIKE :search)',
        { search: `%${search.trim().toLowerCase()}%` },
      );
    }

    const [users, total] = await query
      .orderBy('user.createdAt', 'DESC')
      .skip((currentPage - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();

    return {
      data: users.map(toUserResponse),
      total,
      page: currentPage,
      limit: pageSize,
    };
  }

  async findUser(id: string): Promise<UserResponseDto> {
    const user = await this.users.findOneBy({ id, role: UserRole.USER });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return toUserResponse(user);
  }

  async updateUserStatus(id: string, isActive: boolean): Promise<UserResponseDto> {
    const user = await this.users.findOneBy({ id });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    if (user.role === UserRole.ADMIN) {
      throw new ForbiddenException('Administrator accounts cannot be changed here');
    }

    user.isActive = isActive;
    return toUserResponse(await this.users.save(user));
  }
}
