import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUserActiveStatus1765000000000 implements MigrationInterface {
  name = 'AddUserActiveStatus1765000000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE users ADD is_active boolean NOT NULL DEFAULT true',
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE users DROP COLUMN is_active');
  }
}
