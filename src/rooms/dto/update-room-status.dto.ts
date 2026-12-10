import { IsIn } from 'class-validator';
import { RoomStatus } from '../entities/room.entity.js';

export class UpdateRoomStatusDto {
  @IsIn([RoomStatus.PUBLISHED, RoomStatus.REMOVED])
  status!: RoomStatus.PUBLISHED | RoomStatus.REMOVED;
}
