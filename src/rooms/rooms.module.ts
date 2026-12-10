import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { University } from '../universities/entities/university.entity.js';
import { Room } from './entities/room.entity.js';
import { RoomMedia } from './entities/room-media.entity.js';
import { RoomsAdminController } from './rooms-admin.controller.js';
import { RoomsController } from './rooms.controller.js';
import { RoomsService } from './rooms.service.js';
import { RolesGuard } from '../common/guards/roles.guard.js';

@Module({
  imports: [TypeOrmModule.forFeature([Room, RoomMedia, University])],
  controllers: [RoomsController, RoomsAdminController],
  providers: [RoomsService, RolesGuard],
  exports: [RoomsService],
})
export class RoomsModule {}
