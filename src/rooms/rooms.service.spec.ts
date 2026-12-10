import { BadRequestException, NotFoundException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import type { ConfigService } from '@nestjs/config';
import type { DataSource, Repository } from 'typeorm';
import type { User } from '../users/entities/user.entity.js';
import { University } from '../universities/entities/university.entity.js';
import { Room, RoomStatus } from './entities/room.entity.js';
import { RoomMediaRole, RoomMediaType } from './entities/room-media.entity.js';
import { RoomsService } from './rooms.service.js';

function createService() {
  const rooms = {
    findOne: vi.fn(),
    update: vi.fn(),
  } as unknown as Repository<Room>;
  const media = {} as Repository<any>;
  const universities = {} as Repository<University>;
  const dataSource = {} as DataSource;
  const config = {
    getOrThrow: vi.fn((key: string) =>
      key === 'storage.publicUrl' ? 'https://media.example.com' : undefined,
    ),
  } as unknown as ConfigService;
  return new RoomsService(rooms, media, universities, dataSource, config);
}

const owner = { id: 'owner-id' } as User;

describe('RoomsService media and policy rules', () => {
  it('requires exactly one cover image and at least three media items', () => {
    const service = createService();
    expect(() =>
      service.validateMedia([
        { url: 'https://media.example.com/a.jpg', mediaType: RoomMediaType.IMAGE, role: RoomMediaRole.REFERENCE, sortOrder: 0 },
        { url: 'https://media.example.com/b.jpg', mediaType: RoomMediaType.IMAGE, role: RoomMediaRole.REFERENCE, sortOrder: 1 },
        { url: 'https://media.example.com/c.jpg', mediaType: RoomMediaType.IMAGE, role: RoomMediaRole.REFERENCE, sortOrder: 2 },
      ]),
    ).toThrow(BadRequestException);
  });

  it('rejects media outside the R2 public URL', () => {
    const service = createService();
    expect(() =>
      service.validateMedia([
        { url: 'https://foreign.example/a.jpg', mediaType: RoomMediaType.IMAGE, role: RoomMediaRole.COVER, sortOrder: 0 },
        { url: 'https://media.example.com/b.jpg', mediaType: RoomMediaType.IMAGE, role: RoomMediaRole.REFERENCE, sortOrder: 1 },
        { url: 'https://media.example.com/c.jpg', mediaType: RoomMediaType.IMAGE, role: RoomMediaRole.REFERENCE, sortOrder: 2 },
      ]),
    ).toThrow(BadRequestException);
  });

  it('applies the guest maxGuests policy', () => {
    const service = createService();
    expect(() => (service as any).validateGuestPolicy(true, null)).toThrow(BadRequestException);
    expect(() => (service as any).validateGuestPolicy(false, null)).not.toThrow();
  });

  it('only publishes DRAFT rooms', async () => {
    const service = createService();
    vi.spyOn(service as any, 'findOwned').mockResolvedValue({
      id: 'room-id',
      status: RoomStatus.PUBLISHED,
      media: [],
    });
    await expect(service.publish(owner, 'room-id')).rejects.toThrow(BadRequestException);
  });

  it('returns 404 for ownership mismatches', async () => {
    const service = createService();
    vi.spyOn(service as any, 'findOwned').mockRejectedValue(new NotFoundException('Room not found'));
    await expect(service.update(owner, 'room-id', {})).rejects.toThrow(NotFoundException);
  });

  it('does not allow availability changes for non-published rooms', async () => {
    const service = createService();
    vi.spyOn(service as any, 'findOwned').mockResolvedValue({
      id: 'room-id',
      status: RoomStatus.DRAFT,
    });
    await expect(service.updateAvailability(owner, 'room-id', { availability: 'AVAILABLE' as any })).rejects.toThrow(BadRequestException);
  });
});
