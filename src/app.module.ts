import { Module, ValidationPipe } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_PIPE } from '@nestjs/core';
import { createObserveModule } from '@nestjs/observe';
import {
  appConfiguration,
  authConfiguration,
  databaseConfiguration,
  storageConfiguration,
} from './config/configuration.js';
import { validationSchema } from './config/validation.schema.js';
import { AuthModule } from './auth/auth.module.js';
import { DatabaseModule } from './database/database.module.js';
import { UsersModule } from './users/users.module.js';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AdminModule } from './admin/admin.module.js';
import { RoomsModule } from './rooms/rooms.module.js';
import { UniversitiesModule } from './universities/universities.module.js';
import { StorageModule } from './storage/storage.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      load: [
        appConfiguration,
        databaseConfiguration,
        authConfiguration,
        storageConfiguration,
      ],
      validationSchema,
    }),
    ObserveModule.forRoot({
      enabled: process.env.NODE_ENV === 'production',
      appKey: process.env.OBSERVE_APP_KEY ?? '',
      appSecret: process.env.OBSERVE_APP_SECRET ?? '',
      serviceId: 'choul-now',
    }),
    DatabaseModule,
    UsersModule,
    AuthModule,
    AdminModule,
    UniversitiesModule,
    RoomsModule,
    StorageModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_PIPE,
      useFactory: () =>
        new ValidationPipe({
          transform: true,
          whitelist: true,
          forbidNonWhitelisted: true,
        }),
    },
  ],
})
export class AppModule {}
