import {
  BadRequestException,
  Injectable,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { randomBytes } from 'node:crypto';
import * as bcrypt from 'bcrypt';
import { UserRole } from '../common/constants/user-role.enum.js';
import { toUserResponse } from '../users/dto/user-response.dto.js';
import { User } from '../users/entities/user.entity.js';
import { UsersService } from '../users/users.service.js';
import { AuthResponseDto } from './dto/auth-response.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';

const BCRYPT_ROUNDS = 12;

@Injectable()
export class AuthService implements OnModuleInit {
  private dummyPasswordHash!: string;

  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async onModuleInit(): Promise<void> {
    this.dummyPasswordHash = await bcrypt.hash(
      randomBytes(32).toString('hex'),
      BCRYPT_ROUNDS,
    );
  }

  async register(input: RegisterDto): Promise<AuthResponseDto> {
    if (input.password !== input.confirmPassword) {
      throw new BadRequestException('Password confirmation does not match');
    }
    if (Buffer.byteLength(input.password, 'utf8') > 72) {
      throw new BadRequestException(
        'Password must not exceed 72 UTF-8 bytes',
      );
    }

    const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);
    const user = await this.users.create(
      input.firstName.trim(),
      input.lastName.trim(),
      input.email,
      passwordHash,
      UserRole.USER,
    );
    return this.createAuthResponse(user);
  }

  async changePassword(user: User, currentPassword: string, newPassword: string): Promise<void> {
    const stored = await this.users.findByEmailForAuthentication(user.email);
    if (!stored || !(await bcrypt.compare(currentPassword, stored.passwordHash))) {
      throw new UnauthorizedException('Current password is incorrect');
    }
    if (Buffer.byteLength(newPassword, 'utf8') > 72) {
      throw new BadRequestException('Password must not exceed 72 UTF-8 bytes');
    }
    await this.users.updatePassword(user.id, await bcrypt.hash(newPassword, BCRYPT_ROUNDS));
  }

  async login(input: LoginDto): Promise<AuthResponseDto> {
    const user = await this.users.findByEmailForAuthentication(input.email);
    const passwordFitsBcrypt = Buffer.byteLength(input.password, 'utf8') <= 72;
    const passwordMatches = await bcrypt.compare(
      input.password,
      user?.passwordHash ?? this.dummyPasswordHash,
    );

    if (!user || !user.isActive || !passwordFitsBcrypt || !passwordMatches) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return this.createAuthResponse(user);
  }

  private async createAuthResponse(user: User): Promise<AuthResponseDto> {
    const expiresIn = this.config.getOrThrow<number>(
      'auth.jwtExpiresInSeconds',
    );
    const accessToken = await this.jwt.signAsync({
      sub: user.id,
    });

    return {
      accessToken,
      tokenType: 'Bearer',
      expiresIn,
      user: toUserResponse(user),
    };
  }
}
