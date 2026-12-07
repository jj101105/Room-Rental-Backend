import type { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdateUsersForAuth1764900000000 implements MigrationInterface {
  name = 'UpdateUsersForAuth1764900000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query("ALTER TABLE users ADD first_name varchar(100) NOT NULL DEFAULT '' AFTER id, ADD last_name varchar(100) NOT NULL DEFAULT '' AFTER first_name");
    await queryRunner.query("ALTER TABLE users MODIFY role enum('student','owner','ADMIN','USER') NOT NULL DEFAULT 'USER'");
    await queryRunner.query("UPDATE users SET role = 'USER'");
    await queryRunner.query("ALTER TABLE users MODIFY role enum('ADMIN','USER') NOT NULL DEFAULT 'USER'");
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query("ALTER TABLE users MODIFY role enum('student','owner','ADMIN','USER') NOT NULL DEFAULT 'student'");
    await queryRunner.query("UPDATE users SET role = 'student' WHERE role IN ('ADMIN','USER')");
    await queryRunner.query("ALTER TABLE users MODIFY role enum('student','owner') NOT NULL DEFAULT 'student'");
    await queryRunner.query('ALTER TABLE users DROP COLUMN first_name, DROP COLUMN last_name');
  }
}
