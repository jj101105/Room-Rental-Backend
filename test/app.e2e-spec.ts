import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { Repository } from 'typeorm';
import { AppModule } from './../src/app.module.js';
import { User } from '../src/users/entities/user.entity.js';

describe('AppController (e2e)', () => {
  let app: INestApplication<App> | undefined;
  let email: string;
  let users: Repository<User> | undefined;

  const httpServer = () => app!.getHttpServer();

  beforeEach(async () => {
    email = `e2e-${randomUUID()}@example.test`;
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    const nestApp = moduleFixture.createNestApplication();
    app = nestApp;
    await nestApp.init();
    users = nestApp.get<Repository<User>>(getRepositoryToken(User));
  });

  it('/ (GET)', () => {
    return request(httpServer())
      .get('/')
      .expect(200)
      .expect('Content-Type', /text\/html/)
      .expect(/Choul Now/)
      .expect(/Your next idea/);
  });

  it('registers, authenticates, and returns a safe current-user profile', async () => {
    const registration = await request(httpServer())
      .post('/api/auth/register')
      .send({
        firstName: 'Test',
        lastName: 'User',
        email,
        password: 'A-secure-password-123!',
        confirmPassword: 'A-secure-password-123!',
      })
      .expect(201);

    expect(registration.body.user).toMatchObject({
      email,
      role: 'USER',
    });
    expect(registration.body.user).not.toHaveProperty('passwordHash');
    expect(registration.body.accessToken).toEqual(expect.any(String));

    const login = await request(httpServer())
      .post('/api/auth/login')
      .send({ email, password: 'A-secure-password-123!' })
      .expect(200);
    expect(login.body.accessToken).toEqual(expect.any(String));

    const token = login.body.accessToken as string;
    await request(httpServer())
      .get('/users/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(200)
      .expect(({ body }) => {
        expect(body).toMatchObject({ email, role: 'USER' });
        expect(body).not.toHaveProperty('passwordHash');
      });

    await request(httpServer()).get('/users/me').expect(401);
  });

  it('rejects duplicate registrations and invalid credentials', async () => {
    const payload = {
      firstName: 'Test',
      lastName: 'User',
      email,
      password: 'A-secure-password-123!',
      confirmPassword: 'A-secure-password-123!',
    };
    await request(httpServer())
      .post('/api/auth/register')
      .send(payload)
      .expect(201);

    await request(httpServer())
      .post('/api/auth/register')
      .send(payload)
      .expect(409);

    await request(httpServer())
      .post('/api/auth/login')
      .send({ email, password: 'incorrect-password' })
      .expect(401);

    await request(httpServer())
      .post('/api/auth/register')
      .send({
        firstName: 'Test',
        lastName: 'User',
        email: 'not-an-email',
        password: 'short',
        confirmPassword: 'short',
      })
      .expect(400);
  });

  afterEach(async () => {
    if (users) {
      await users.delete({ email });
    }
    await app?.close();
  });
});
