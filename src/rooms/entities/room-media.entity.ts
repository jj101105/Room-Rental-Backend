import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { Room } from './room.entity.js';

export enum RoomMediaType {
  IMAGE = 'IMAGE',
  VIDEO = 'VIDEO',
}

export enum RoomMediaRole {
  COVER = 'COVER',
  REFERENCE = 'REFERENCE',
}

@Entity('room_media')
@Index('IDX_room_media_roomId', ['roomId'])
export class RoomMedia {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'room_id', type: 'varchar', length: 36 })
  roomId!: string;

  @ManyToOne('Room', 'media', { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'room_id' })
  room!: Room;

  @Column({ type: 'varchar', length: 2048 })
  url!: string;

  @Column({ name: 'media_type', type: 'enum', enum: RoomMediaType })
  mediaType!: RoomMediaType;

  @Column({ type: 'enum', enum: RoomMediaRole })
  role!: RoomMediaRole;

  @Column({ name: 'sort_order', type: 'int' })
  sortOrder!: number;
}
