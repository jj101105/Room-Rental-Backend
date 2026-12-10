import { IsEnum } from 'class-validator';
import { RoomAvailability } from '../entities/room.entity.js';

export class UpdateAvailabilityDto {
  @IsEnum(RoomAvailability)
  availability!: RoomAvailability;
}
