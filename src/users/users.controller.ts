import { Controller, Get, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { UserRole } from '../common/constants/user-role.enum.js';
import { User } from './entities/user.entity.js';
import { toUserResponse } from './dto/user-response.dto.js';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  @Get('me')
  @Roles(UserRole.STUDENT, UserRole.OWNER)
  getCurrentUser(@CurrentUser() user: User) {
    return toUserResponse(user);
  }
}
