import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { IsIn, IsInt, IsString, Max, Min } from 'class-validator';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import type { User } from '../users/entities/user.entity.js';
import { StorageService } from './storage.service.js';

class PresignUploadDto {
  @IsString()
  @IsIn(['image/jpeg', 'image/png', 'image/webp', 'video/mp4'])
  contentType!: string;

  @IsInt()
  @Min(1)
  @Max(50 * 1024 * 1024)
  sizeBytes!: number;
}

@Controller('uploads')
@UseGuards(JwtAuthGuard)
export class StorageController {
  constructor(private readonly storage: StorageService) {}

  @Post('presign')
  presign(@CurrentUser() user: User, @Body() input: PresignUploadDto) {
    return this.storage.createPresignedUpload(
      user.id,
      input.contentType,
      input.sizeBytes,
    );
  }
}
