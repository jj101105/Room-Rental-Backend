import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { UserRole } from '../common/constants/user-role.enum.js';
import { User } from './entities/user.entity.js';

interface MysqlDriverError {
  code?: string;
}

function isDuplicateEmailError(error: unknown): boolean {
  return (
    error instanceof QueryFailedError &&
    (error.driverError as MysqlDriverError).code === 'ER_DUP_ENTRY'
  );
}

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly users: Repository<User>,
  ) {}

  async create(
    email: string,
    passwordHash: string,
    role: UserRole,
  ): Promise<User> {
    try {
      return await this.users.save(this.users.create({ email, passwordHash, role }));
    } catch (error) {
      if (isDuplicateEmailError(error)) {
        throw new ConflictException('An account with this email already exists');
      }
      throw error;
    }
  }

  findById(id: string): Promise<User | null> {
    return this.users.findOneBy({ id });
  }

  findByEmailForAuthentication(email: string): Promise<User | null> {
    return this.users
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('user.email = :email', { email })
      .getOne();
  }
}
