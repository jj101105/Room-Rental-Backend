import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { randomUUID } from 'node:crypto';

@Injectable()
export class StorageService {
  private readonly client: S3Client;

  constructor(private readonly config: ConfigService) {
    const accountId = config.getOrThrow<string>('storage.accountId');
    this.client = new S3Client({
      region: 'auto',
      endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: config.getOrThrow<string>('storage.accessKeyId'),
        secretAccessKey: config.getOrThrow<string>('storage.secretAccessKey'),
      },
    });
  }

  async createPresignedUpload(
    userId: string,
    contentType: string,
    sizeBytes: number,
  ) {
    const allowed: Record<string, { extension: string; maxSize: number }> = {
      'image/jpeg': { extension: 'jpg', maxSize: 5 * 1024 * 1024 },
      'image/png': { extension: 'png', maxSize: 5 * 1024 * 1024 },
      'image/webp': { extension: 'webp', maxSize: 5 * 1024 * 1024 },
      'video/mp4': { extension: 'mp4', maxSize: 50 * 1024 * 1024 },
    };
    const rule = allowed[contentType];
    if (!rule) {
      throw new BadRequestException('Unsupported content type');
    }
    if (!Number.isInteger(sizeBytes) || sizeBytes <= 0 || sizeBytes > rule.maxSize) {
      throw new BadRequestException('Invalid file size');
    }

    const key = `rooms/${userId}/${randomUUID()}.${rule.extension}`;
    const bucket = this.config.getOrThrow<string>('storage.bucket');
    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      ContentType: contentType,
      ContentLength: sizeBytes,
    });
    const uploadUrl = await getSignedUrl(this.client, command, { expiresIn: 300 });
    const publicUrl = `${this.config.getOrThrow<string>('storage.publicUrl')}/${key}`;
    return { uploadUrl, publicUrl, key, expiresIn: 300 };
  }
}
