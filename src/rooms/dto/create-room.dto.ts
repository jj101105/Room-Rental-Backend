import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInt,
  IsLatitude,
  IsLongitude,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { RoomNoisePolicy } from '../entities/room.entity.js';
import { RoomMediaDto } from './room-media.dto.js';

const trimString = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CreateRoomDto {
  @Transform(trimString)
  @IsString()
  @MinLength(5)
  @MaxLength(150)
  title!: string;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  @Max(100000)
  pricePerMonth!: number;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  roomSizeSqm!: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  parkingFee?: number | null;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  electricityRateRiel!: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  waterRateRiel!: number;

  @IsDateString()
  availableFrom!: string;

  @Type(() => Number)
  @IsLatitude()
  @Min(10.4)
  @Max(14.7)
  latitude!: number;

  @Type(() => Number)
  @IsLongitude()
  @Min(102.3)
  @Max(107.7)
  longitude!: number;

  @Transform(trimString)
  @IsString()
  @MaxLength(255)
  addressDetail!: string;

  @IsUUID()
  universityId!: string;

  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(150)
  nearbyLandmark?: string | null;

  @IsBoolean()
  allowGuests!: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(10)
  maxGuests?: number | null;

  @IsEnum(RoomNoisePolicy)
  noisePolicy!: RoomNoisePolicy;

  @IsOptional()
  @IsString()
  curfewTime?: string | null;

  @IsBoolean()
  studentFriendly!: boolean;

  @IsArray()
  @ArrayMaxSize(10)
  @IsString({ each: true })
  @MinLength(1, { each: true })
  @MaxLength(200, { each: true })
  @Transform(({ value }) => Array.isArray(value)
    ? value.map((item) => typeof item === 'string' ? item.trim() : item)
    : value)
  additionalRules!: string[];

  @IsArray()
  @ArrayMinSize(3)
  @ArrayMaxSize(15)
  @ValidateNested({ each: true })
  @Type(() => RoomMediaDto)
  media!: RoomMediaDto[];
}
