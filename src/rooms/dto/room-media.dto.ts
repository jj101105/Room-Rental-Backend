import { IsEnum, IsInt, IsUrl, Min } from 'class-validator';
import { RoomMediaRole, RoomMediaType } from '../entities/room-media.entity.js';

export class RoomMediaDto {
  @IsUrl({ protocols: ['https'], require_protocol: true })
  url!: string;

  @IsEnum(RoomMediaType)
  mediaType!: RoomMediaType;

  @IsEnum(RoomMediaRole)
  role!: RoomMediaRole;

  @IsInt()
  @Min(0)
  sortOrder!: number;
}
