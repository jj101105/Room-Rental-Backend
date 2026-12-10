import {
  Body,
  Controller,
  DefaultValuePipe,
  Get,
  Param,
  ParseIntPipe,
  ParseUUIDPipe,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Roles } from '../common/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { UserRole } from '../common/constants/user-role.enum.js';
import { UpdateRoomStatusDto } from './dto/update-room-status.dto.js';
import { RoomStatus } from './entities/room.entity.js';
import { RoomsService } from './rooms.service.js';

@Controller('admin/rooms')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class RoomsAdminController {
  constructor(private readonly rooms: RoomsService) {}

  @Get()
  findAll(
    @Query('status') status?: RoomStatus,
    @Query('q') q?: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page = 1,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit = 20,
  ) {
    return this.rooms.adminFind(status, q, page, limit);
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() input: UpdateRoomStatusDto,
  ) {
    return this.rooms.adminUpdateStatus(id, input.status);
  }
}
