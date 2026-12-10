import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { Repository } from 'typeorm';
import { randomUUID } from 'node:crypto';
import { AppModule } from '../src/app.module.js';
import { User } from '../src/users/entities/user.entity.js';
import { University } from '../src/universities/entities/university.entity.js';
import { Room } from '../src/rooms/entities/room.entity.js';
import { UserRole } from '../src/common/constants/user-role.enum.js';

describe('Rooms (e2e)', () => {
  let app: INestApplication<App>;
  let users: Repository<User>;
  let universities: Repository<University>;
  let rooms: Repository<Room>;
  let email: string;
  let roomId: string;

  beforeAll(async () => {
    email = `room-e2e-${randomUUID()}@example.test`;
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication();
    await app.init();
    users = app.get(getRepositoryToken(User));
    universities = app.get(getRepositoryToken(University));
    rooms = app.get(getRepositoryToken(Room));
  });

  afterAll(async () => {
    if (roomId) await rooms.delete({ id: roomId });
    if (email && users) await users.delete({ email });
    await app?.close();
  });

  it('registers, creates, publishes, lists, details, and admin-removes a room', async () => {
    const university = await universities.findOne({ where: {} });
    if (!university) throw new Error('University migration seed is required');

    await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({
        firstName: 'Room',
        lastName: 'Owner',
        email,
        password: 'A-secure-password-123!',
        confirmPassword: 'A-secure-password-123!',
      })
      .expect(201);

    await users.update({ email }, { role: UserRole.ADMIN });
    const login = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email, password: 'A-secure-password-123!' })
      .expect(200);
    const token = login.body.accessToken as string;
    const publicUrl = process.env.R2_PUBLIC_URL ?? 'https://media.example.test';

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const availableFrom = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, '0')}-${String(tomorrow.getDate()).padStart(2, '0')}`;

    const created = await request(app.getHttpServer())
      .post('/rooms')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'E2E Student Room',
        pricePerMonth: 180,
        roomSizeSqm: 24,
        parkingFee: 0,
        electricityRateRiel: 1500,
        waterRateRiel: 3000,
        availableFrom,
        latitude: 11.5684,
        longitude: 104.8916,
        addressDetail: 'Street 289, Phnom Penh',
        universityId: university.id,
        nearbyLandmark: 'RUPP',
        allowGuests: true,
        maxGuests: 2,
        noisePolicy: 'QUIET_HOURS',
        curfewTime: '23:00',
        studentFriendly: true,
        additionalRules: ['No smoking'],
        media: [
          { url: `${publicUrl}/rooms/e2e-cover.jpg`, mediaType: 'IMAGE', role: 'COVER', sortOrder: 0 },
          { url: `${publicUrl}/rooms/e2e-room.jpg`, mediaType: 'IMAGE', role: 'REFERENCE', sortOrder: 1 },
          { url: `${publicUrl}/rooms/e2e-video.mp4`, mediaType: 'VIDEO', role: 'REFERENCE', sortOrder: 2 },
        ],
      })
      .expect(201);
    roomId = created.body.id;

    await request(app.getHttpServer())
      .post(`/rooms/${roomId}/publish`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    await request(app.getHttpServer())
      .get('/rooms')
      .expect(200)
      .expect(({ body }) => {
        expect(body.items.some((item: { id: string }) => item.id === roomId)).toBe(true);
      });

    await request(app.getHttpServer())
      .get(`/rooms/${roomId}`)
      .expect(200)
      .expect(({ body }) => {
        expect(body.id).toBe(roomId);
        expect(body).not.toHaveProperty('passwordHash');
      });

    await request(app.getHttpServer())
      .patch(`/admin/rooms/${roomId}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'REMOVED' })
      .expect(200);
  });
});
