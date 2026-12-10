import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import type { User } from '../users/entities/user.entity.js';
import { CreateRoomDto } from './dto/create-room.dto.js';
import { QueryRoomsDto } from './dto/query-rooms.dto.js';
import { UpdateAvailabilityDto } from './dto/update-availability.dto.js';
import { UpdateRoomDto } from './dto/update-room.dto.js';
import { RoomStatus } from './entities/room.entity.js';
import { RoomsService } from './rooms.service.js';

@Controller('rooms')
export class RoomsController {
  constructor(private readonly rooms: RoomsService) {}

  @Get()
  findPublic(@Query() query: QueryRoomsDto) {
    return this.rooms.findPublicList(query);
  }

  @Get('mine')
  @UseGuards(JwtAuthGuard)
  findMine(
    @CurrentUser() user: User,
    @Query('status') status?: RoomStatus,
  ) {
    return this.rooms.findMine(user, status);
  }

  @Get('mine/:id')
  @UseGuards(JwtAuthGuard)
  findMineOne(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.rooms.findMineOne(user, id);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@CurrentUser() user: User, @Body() input: CreateRoomDto) {
    return this.rooms.create(user, input);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  update(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() input: UpdateRoomDto,
  ) {
    return this.rooms.update(user, id, input);
  }

  @Post(':id/publish')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  publish(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.rooms.publish(user, id);
  }

  @Patch(':id/availability')
  @UseGuards(JwtAuthGuard)
  updateAvailability(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() input: UpdateAvailabilityDto,
  ) {
    return this.rooms.updateAvailability(user, id, input);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  softDelete(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.rooms.softDelete(user, id);
  }

  @Get(':id')
  findPublicOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.rooms.findPublicOne(id);
  }
}
