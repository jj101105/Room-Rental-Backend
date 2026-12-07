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
    firstName: string,
    lastName: string,
    email: string,
    passwordHash: string,
    role: UserRole,
  ): Promise<User> {
    try {
      return await this.users.save(this.users.create({ firstName, lastName, email, passwordHash, role }));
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

  async updatePassword(id: string, passwordHash: string): Promise<void> {
    await this.users.update({ id }, { passwordHash });
  }
}
