import {
  Body,
  Controller,
  DefaultValuePipe,
  Get,
  Header,
  Param,
  ParseIntPipe,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { IsBoolean } from 'class-validator';
import { Roles } from '../common/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { UserRole } from '../common/constants/user-role.enum.js';
import { AdminService } from './admin.service.js';
import { adminPage } from './page.js';

class UpdateUserStatusDto {
  @IsBoolean()
  isActive!: boolean;
}

@Controller('api/v1/admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class AdminController {
  constructor(private readonly admin: AdminService) {}

  @Get('dashboard/stats')
  getDashboardStats() {
    return this.admin.getDashboardStats();
  }

  @Get('users')
  findUsers(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page = 1,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit = 20,
    @Query('search') search = '',
  ) {
    return this.admin.findUsers(page, limit, search);
  }

  @Get('users/:id')
  findUser(@Param('id') id: string) {
    return this.admin.findUser(id);
  }

  @Patch('users/:id/status')
  updateUserStatus(
    @Param('id') id: string,
    @Body() input: UpdateUserStatusDto,
  ) {
    return this.admin.updateUserStatus(id, input.isActive);
  }
}

@Controller()
export class AdminPageController {
  @Get('admin')
  @Header('Content-Type', 'text/html; charset=utf-8')
  renderPage(): string {
    return adminPage;
  }
}
