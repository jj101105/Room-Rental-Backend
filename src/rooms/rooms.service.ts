import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import type { User } from '../users/entities/user.entity.js';
import { University } from '../universities/entities/university.entity.js';
import { CreateRoomDto } from './dto/create-room.dto.js';
import { QueryRoomsDto } from './dto/query-rooms.dto.js';
import { UpdateRoomDto } from './dto/update-room.dto.js';
import { UpdateAvailabilityDto } from './dto/update-availability.dto.js';
import { RoomMediaDto } from './dto/room-media.dto.js';
import { haversineMeters, mapRoomDetail, mapRoomListItem } from './room.mapper.js';
import { RoomMedia, RoomMediaRole, RoomMediaType } from './entities/room-media.entity.js';
import { Room, RoomAvailability, RoomStatus } from './entities/room.entity.js';

@Injectable()
export class RoomsService {
  constructor(
    @InjectRepository(Room)
    private readonly rooms: Repository<Room>,
    @InjectRepository(RoomMedia)
    private readonly roomMedia: Repository<RoomMedia>,
    @InjectRepository(University)
    private readonly universities: Repository<University>,
    private readonly dataSource: DataSource,
    private readonly config: ConfigService,
  ) {}

  private validateGuestPolicy(allowGuests: boolean, maxGuests: number | null | undefined) {
    if (allowGuests) {
      if (!Number.isInteger(maxGuests) || (maxGuests ?? 0) < 1 || (maxGuests ?? 0) > 10) {
        throw new BadRequestException('allowGuests = true requires maxGuests from 1 to 10');
      }
    } else if (maxGuests !== null && maxGuests !== undefined) {
      throw new BadRequestException('allowGuests = false requires maxGuests to be null');
    }
  }

  private validateCurfew(curfewTime: string | null | undefined) {
    if (curfewTime !== null && curfewTime !== undefined && !/^([01]\d|2[0-3]):[0-5]\d$/.test(curfewTime)) {
      throw new BadRequestException('curfewTime must use HH:mm format or be null');
    }
  }

  private validateAvailableFrom(availableFrom: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(availableFrom)) {
      throw new BadRequestException('availableFrom must be an ISO date');
    }
    const today = new Date();
    const todayIso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    if (availableFrom < todayIso) {
      throw new BadRequestException('availableFrom cannot be in the past');
    }
  }

  private validateRules(rules: unknown) {
    if (!Array.isArray(rules) || rules.length > 10) {
      throw new BadRequestException('additionalRules must contain at most 10 items');
    }
    for (const rule of rules) {
      if (typeof rule !== 'string' || rule.trim().length < 1 || rule.trim().length > 200) {
        throw new BadRequestException('Each additionalRules item must contain 1-200 characters');
      }
    }
  }

  validateMedia(media: RoomMediaDto[]) {
    if (!Array.isArray(media) || media.length < 3 || media.length > 15) {
      throw new BadRequestException('Media must contain at least 3 and at most 15 items');
    }
    const coverItems = media.filter((item) => item.role === RoomMediaRole.COVER);
    if (coverItems.length !== 1) {
      throw new BadRequestException('Exactly 1 COVER media item is required');
    }
    if (coverItems[0].mediaType !== RoomMediaType.IMAGE) {
      throw new BadRequestException('COVER media must be an IMAGE');
    }
    const videos = media.filter((item) => item.mediaType === RoomMediaType.VIDEO);
    if (videos.length > 2) {
      throw new BadRequestException('At most 2 videos are allowed');
    }
    const urls = new Set<string>();
    const publicUrl = this.config.getOrThrow<string>('storage.publicUrl');
    for (const item of media) {
      if (!item.url.startsWith('https://') || !item.url.startsWith(publicUrl)) {
        throw new BadRequestException('Every media URL must use HTTPS and the configured R2 public URL');
      }
      if (urls.has(item.url)) {
        throw new BadRequestException('Duplicate media URLs are not allowed');
      }
      urls.add(item.url);
    }
  }

  private async validateCreateUpdate(input: Partial<CreateRoomDto>) {
    if (input.allowGuests !== undefined) {
      this.validateGuestPolicy(input.allowGuests, input.allowGuests ? input.maxGuests : null);
    }
    if (input.curfewTime !== undefined) {
      this.validateCurfew(input.curfewTime);
    }
    if (input.availableFrom !== undefined) {
      this.validateAvailableFrom(input.availableFrom);
    }
    if (input.additionalRules !== undefined) {
      this.validateRules(input.additionalRules);
    }
    if (input.media !== undefined) {
      this.validateMedia(input.media);
    }
  }

  private roomRelations() {
    return { relations: { owner: true, university: true, media: true } };
  }

  async create(owner: User, input: CreateRoomDto) {
    await this.validateCreateUpdate(input);
    this.validateGuestPolicy(input.allowGuests, input.allowGuests ? input.maxGuests ?? null : null);
    if (!input.allowGuests && input.maxGuests != null) {
      throw new BadRequestException('allowGuests = false forces maxGuests to be null');
    }
    this.validateCurfew(input.curfewTime);
    this.validateAvailableFrom(input.availableFrom);
    this.validateRules(input.additionalRules);
    this.validateMedia(input.media);

    const university = await this.universities.findOneBy({ id: input.universityId });
    if (!university) {
      throw new BadRequestException('universityId does not exist');
    }

    return this.dataSource.transaction(async (manager) => {
      const room = manager.create(Room, {
        ownerId: owner.id,
        title: input.title,
        pricePerMonth: String(input.pricePerMonth),
        roomSizeSqm: String(input.roomSizeSqm),
        parkingFee: input.parkingFee == null ? null : String(input.parkingFee),
        electricityRateRiel: input.electricityRateRiel,
        waterRateRiel: input.waterRateRiel,
        availableFrom: input.availableFrom,
        latitude: String(input.latitude),
        longitude: String(input.longitude),
        addressDetail: input.addressDetail,
        universityId: input.universityId,
        nearbyLandmark: input.nearbyLandmark ?? null,
        allowGuests: input.allowGuests,
        maxGuests: input.allowGuests ? input.maxGuests ?? null : null,
        noisePolicy: input.noisePolicy,
        curfewTime: input.curfewTime ?? null,
        studentFriendly: input.studentFriendly,
        additionalRules: input.additionalRules.map((rule) => rule.trim()),
        status: RoomStatus.DRAFT,
        availability: RoomAvailability.AVAILABLE,
      });
      const saved = await manager.save(room);
      await manager.save(
        input.media.map((item) =>
          manager.create(RoomMedia, {
            roomId: saved.id,
            url: item.url,
            mediaType: item.mediaType,
            role: item.role,
            sortOrder: item.sortOrder,
          }),
        ),
      );
      const complete = await manager.findOne(Room, {
        where: { id: saved.id },
        ...this.roomRelations(),
      });
      return mapRoomDetail(complete!);
    });
  }

  async findPublicList(input: QueryRoomsDto) {
    let query = this.rooms
      .createQueryBuilder('room')
      .leftJoinAndSelect('room.owner', 'owner')
      .leftJoinAndSelect('room.university', 'university')
      .leftJoinAndSelect('room.media', 'media')
      .where('room.status = :status', { status: RoomStatus.PUBLISHED })
      .andWhere('room.deletedAt IS NULL');

    if (input.q) query = query.andWhere('room.title LIKE :q', { q: `%${input.q}%` });
    if (input.minPrice !== undefined) query = query.andWhere('room.price_per_month >= :minPrice', { minPrice: input.minPrice });
    if (input.maxPrice !== undefined) query = query.andWhere('room.price_per_month <= :maxPrice', { maxPrice: input.maxPrice });
    if (input.universityId) query = query.andWhere('room.university_id = :universityId', { universityId: input.universityId });
    if (input.studentFriendly !== undefined) query = query.andWhere('room.student_friendly = :studentFriendly', { studentFriendly: input.studentFriendly });
    if (input.availability) query = query.andWhere('room.availability = :availability', { availability: input.availability });

    if (input.sort === 'priceAsc') query = query.orderBy('room.price_per_month', 'ASC');
    else if (input.sort === 'priceDesc') query = query.orderBy('room.price_per_month', 'DESC');
    else query = query.orderBy('room.created_at', 'DESC');

    let rooms = await query.getMany();
    if (input.lat !== undefined && input.lng !== undefined && input.radiusKm !== undefined) {
      rooms = rooms.filter((room) =>
        haversineMeters(input.lat!, input.lng!, Number(room.latitude), Number(room.longitude))
        <= input.radiusKm! * 1000,
      );
    }
    const total = rooms.length;
    const start = (input.page - 1) * input.limit;
    rooms = rooms.slice(start, start + input.limit);
    return { items: rooms.map(mapRoomListItem), meta: { page: input.page, limit: input.limit, total } };
  }

  async findPublicOne(id: string) {
    const room = await this.rooms.findOne({
      where: { id, status: RoomStatus.PUBLISHED },
      ...this.roomRelations(),
    });
    if (!room) throw new NotFoundException('Room not found');
    return mapRoomDetail(room);
  }

  async findMine(owner: User, status?: RoomStatus) {
    const where: Record<string, unknown> = { ownerId: owner.id };
    if (status) where.status = status;
    const rooms = await this.rooms.find({
      where,
      ...this.roomRelations(),
      order: { createdAt: 'DESC' },
    });
    return rooms.map(mapRoomDetail);
  }

  private async findOwned(owner: User, id: string) {
    const room = await this.rooms.findOne({
      where: { id, ownerId: owner.id },
      ...this.roomRelations(),
    });
    if (!room) throw new NotFoundException('Room not found');
    if (room.status === RoomStatus.REMOVED) throw new NotFoundException('Room not found');
    return room;
  }

  async findMineOne(owner: User, id: string) {
    const room = await this.rooms.findOne({
      where: { id, ownerId: owner.id },
      ...this.roomRelations(),
    });
    if (!room) throw new NotFoundException('Room not found');
    return mapRoomDetail(room);
  }

  async update(owner: User, id: string, input: UpdateRoomDto) {
    await this.validateCreateUpdate(input);
    const room = await this.findOwned(owner, id);
    const merged = {
      allowGuests: input.allowGuests ?? room.allowGuests,
      maxGuests: input.allowGuests === undefined ? room.maxGuests : input.allowGuests ? input.maxGuests ?? null : null,
      curfewTime: input.curfewTime === undefined ? room.curfewTime : input.curfewTime,
    };
    this.validateGuestPolicy(merged.allowGuests, merged.maxGuests);
    this.validateCurfew(merged.curfewTime);

    if (input.availableFrom !== undefined) this.validateAvailableFrom(input.availableFrom);
    if (input.additionalRules !== undefined) this.validateRules(input.additionalRules);

    if (input.universityId) {
      if (!(await this.universities.findOneBy({ id: input.universityId }))) {
        throw new BadRequestException('universityId does not exist');
      }
    }

    return this.dataSource.transaction(async (manager) => {
      const changes: Partial<Room> = {};
      if (input.title !== undefined) changes.title = input.title;
      if (input.pricePerMonth !== undefined) changes.pricePerMonth = String(input.pricePerMonth);
      if (input.roomSizeSqm !== undefined) changes.roomSizeSqm = String(input.roomSizeSqm);
      if (input.parkingFee !== undefined) changes.parkingFee = input.parkingFee == null ? null : String(input.parkingFee);
      if (input.electricityRateRiel !== undefined) changes.electricityRateRiel = input.electricityRateRiel;
      if (input.waterRateRiel !== undefined) changes.waterRateRiel = input.waterRateRiel;
      if (input.availableFrom !== undefined) changes.availableFrom = input.availableFrom;
      if (input.latitude !== undefined) changes.latitude = String(input.latitude);
      if (input.longitude !== undefined) changes.longitude = String(input.longitude);
      if (input.addressDetail !== undefined) changes.addressDetail = input.addressDetail;
      if (input.universityId !== undefined) changes.universityId = input.universityId;
      if (input.nearbyLandmark !== undefined) changes.nearbyLandmark = input.nearbyLandmark ?? null;
      if (input.allowGuests !== undefined) changes.allowGuests = input.allowGuests;
      if (input.allowGuests !== undefined) changes.maxGuests = input.allowGuests ? input.maxGuests ?? null : null;
      if (input.maxGuests !== undefined && input.allowGuests === undefined) changes.maxGuests = input.maxGuests ?? null;
      if (input.noisePolicy !== undefined) changes.noisePolicy = input.noisePolicy;
      if (input.curfewTime !== undefined) changes.curfewTime = input.curfewTime ?? null;
      if (input.studentFriendly !== undefined) changes.studentFriendly = input.studentFriendly;
      if (input.additionalRules !== undefined) changes.additionalRules = input.additionalRules.map((rule) => rule.trim());

      await manager.update(Room, { id: room.id, ownerId: owner.id }, changes);
      if (input.media !== undefined) {
        await manager.delete(RoomMedia, { roomId: room.id });
        await manager.save(input.media.map((item) =>
          manager.create(RoomMedia, {
            roomId: room.id,
            url: item.url,
            mediaType: item.mediaType,
            role: item.role,
            sortOrder: item.sortOrder,
          }),
        ));
      }
      const updated = await manager.findOne(Room, {
        where: { id: room.id, ownerId: owner.id },
        ...this.roomRelations(),
      });
      if (!updated) throw new NotFoundException('Room not found');
      return mapRoomDetail(updated);
    });
  }

  private ensurePublishComplete(room: Room) {
    const requiredStrings = [room.title, room.roomSizeSqm, room.availableFrom, room.addressDetail];
    if (requiredStrings.some((value) => value == null || String(value).trim() === '')) {
      throw new BadRequestException('Room is incomplete');
    }
    this.validateGuestPolicy(room.allowGuests, room.maxGuests);
    this.validateCurfew(room.curfewTime);
    this.validateRules(room.additionalRules);
    this.validateMedia((room.media ?? []).map((item) => ({
      url: item.url,
      mediaType: item.mediaType,
      role: item.role,
      sortOrder: item.sortOrder,
    })));
  }

  async publish(owner: User, id: string) {
    const room = await this.findOwned(owner, id);
    if (room.status !== RoomStatus.DRAFT) {
      throw new BadRequestException('Only DRAFT rooms can be published');
    }
    this.ensurePublishComplete(room);
    await this.rooms.update({ id: room.id, ownerId: owner.id }, {
      status: RoomStatus.PUBLISHED,
      publishedAt: new Date(),
    });
    return this.findMineOne(owner, id);
  }

  async updateAvailability(owner: User, id: string, input: UpdateAvailabilityDto) {
    const room = await this.findOwned(owner, id);
    if (room.status !== RoomStatus.PUBLISHED) {
      throw new BadRequestException('Availability can only change for PUBLISHED rooms');
    }
    await this.rooms.update({ id: room.id, ownerId: owner.id }, { availability: input.availability });
    return this.findMineOne(owner, id);
  }

  async softDelete(owner: User, id: string) {
    const room = await this.findOwned(owner, id);
    await this.rooms.softDelete({ id: room.id, ownerId: owner.id });
    return { success: true };
  }

  async adminFind(status: RoomStatus | undefined, q: string | undefined, page: number, limit: number) {
    let query = this.rooms
      .createQueryBuilder('room')
      .leftJoinAndSelect('room.owner', 'owner')
      .leftJoinAndSelect('room.university', 'university')
      .leftJoinAndSelect('room.media', 'media')
      .where('room.deletedAt IS NULL');
    if (status) query = query.andWhere('room.status = :status', { status });
    if (q) query = query.andWhere('room.title LIKE :q', { q: `%${q}%` });
    const total = await query.getCount();
    const rooms = await query
      .orderBy('room.created_at', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getMany();
    return { items: rooms.map(mapRoomDetail), meta: { page, limit, total } };
  }

  async adminUpdateStatus(id: string, status: RoomStatus.PUBLISHED | RoomStatus.REMOVED) {
    const room = await this.rooms.findOne({
      where: { id },
      ...this.roomRelations(),
    });
    if (!room) throw new NotFoundException('Room not found');
    const changes: Partial<Room> = { status };
    if (status === RoomStatus.PUBLISHED) changes.publishedAt = room.publishedAt ?? new Date();
    await this.rooms.update({ id }, changes);
    const updated = await this.rooms.findOne({ where: { id }, ...this.roomRelations() });
    return mapRoomDetail(updated!);
  }
}
