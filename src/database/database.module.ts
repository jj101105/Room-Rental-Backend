import { Module } from '@nestjs/common';
import { ConfigModule, ConfigType } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { databaseConfiguration } from '../config/configuration.js';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [databaseConfiguration.KEY],
      useFactory: (database: ConfigType<typeof databaseConfiguration>) => ({
        ...database,
        extra: database.allowPublicKeyRetrieval
          ? { allowPublicKeyRetrieval: true }
          : undefined,
        autoLoadEntities: true,
        synchronize: false,
        migrationsRun: false,
        retryAttempts: 1,
      }),
    }),
  ],
})
export class DatabaseModule {}
