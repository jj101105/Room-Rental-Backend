import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { University } from '../../universities/entities/university.entity.js';
import { User } from '../../users/entities/user.entity.js';
import type { RoomMedia } from './room-media.entity.js';

export enum RoomStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  REMOVED = 'REMOVED',
}

export enum RoomAvailability {
  AVAILABLE = 'AVAILABLE',
  RENTED = 'RENTED',
}

export enum RoomNoisePolicy {
  NO_RESTRICTION = 'NO_RESTRICTION',
  QUIET_HOURS = 'QUIET_HOURS',
  STRICTLY_QUIET = 'STRICTLY_QUIET',
}

@Entity('rooms')
@Index('IDX_rooms_status_availability_price', ['status', 'availability', 'pricePerMonth'])
@Index('IDX_rooms_universityId', ['universityId'])
export class Room {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'owner_id', type: 'varchar', length: 36 })
  ownerId!: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'owner_id' })
  owner!: User;

  @Column({ type: 'varchar', length: 150 })
  title!: string;

  @Column({ name: 'price_per_month', type: 'decimal', precision: 10, scale: 2 })
  pricePerMonth!: string;

  @Column({ name: 'room_size_sqm', type: 'decimal', precision: 6, scale: 2 })
  roomSizeSqm!: string;

  @Column({ name: 'parking_fee', type: 'decimal', precision: 8, scale: 2, nullable: true })
  parkingFee!: string | null;

  @Column({ name: 'electricity_rate_riel', type: 'int' })
  electricityRateRiel!: number;

  @Column({ name: 'water_rate_riel', type: 'int' })
  waterRateRiel!: number;

  @Column({ name: 'available_from', type: 'date' })
  availableFrom!: string;

  @Column({ type: 'decimal', precision: 10, scale: 7 })
  latitude!: string;

  @Column({ type: 'decimal', precision: 10, scale: 7 })
  longitude!: string;

  @Column({ name: 'address_detail', type: 'varchar', length: 255 })
  addressDetail!: string;

  @Column({ name: 'university_id', type: 'varchar', length: 36 })
  universityId!: string;

  @ManyToOne(() => University)
  @JoinColumn({ name: 'university_id' })
  university!: University;

  @Column({ name: 'nearby_landmark', type: 'varchar', length: 150, nullable: true })
  nearbyLandmark!: string | null;

  @Column({ name: 'allow_guests', type: 'boolean' })
  allowGuests!: boolean;

  @Column({ name: 'max_guests', type: 'tinyint', nullable: true })
  maxGuests!: number | null;

  @Column({ name: 'noise_policy', type: 'enum', enum: RoomNoisePolicy })
  noisePolicy!: RoomNoisePolicy;

  @Column({ name: 'curfew_time', type: 'time', nullable: true })
  curfewTime!: string | null;

  @Column({ name: 'student_friendly', type: 'boolean' })
  studentFriendly!: boolean;

  @Column({ name: 'additional_rules', type: 'json' })
  additionalRules!: string[];

  @Column({ type: 'enum', enum: RoomStatus, default: RoomStatus.DRAFT })
  status!: RoomStatus;

  @Column({ type: 'enum', enum: RoomAvailability, default: RoomAvailability.AVAILABLE })
  availability!: RoomAvailability;

  @Column({ name: 'published_at', type: 'datetime', precision: 6, nullable: true })
  publishedAt!: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 6 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 6 })
  updatedAt!: Date;

  @DeleteDateColumn({ name: 'deleted_at', type: 'datetime', precision: 6, nullable: true })
  deletedAt!: Date | null;

  @OneToMany('RoomMedia', 'room')
  media!: RoomMedia[];
}
