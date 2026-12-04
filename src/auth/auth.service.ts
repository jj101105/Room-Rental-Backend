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
    if (Buffer.byteLength(input.password, 'utf8') > 72) {
      throw new BadRequestException(
        'Password must not exceed 72 UTF-8 bytes',
      );
    }

    const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);
    const user = await this.users.create(
      input.email,
      passwordHash,
      input.role ?? UserRole.STUDENT,
    );
    return this.createAuthResponse(user);
  }

  async login(input: LoginDto): Promise<AuthResponseDto> {
    const user = await this.users.findByEmailForAuthentication(input.email);
    const passwordFitsBcrypt = Buffer.byteLength(input.password, 'utf8') <= 72;
    const passwordMatches = await bcrypt.compare(
      input.password,
      user?.passwordHash ?? this.dummyPasswordHash,
    );

    if (!user || !passwordFitsBcrypt || !passwordMatches) {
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
