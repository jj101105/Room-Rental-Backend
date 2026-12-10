import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateRoomFeature1765100000000 implements MigrationInterface {
  name = 'CreateRoomFeature1765100000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE universities (
        id varchar(36) NOT NULL,
        name varchar(150) NOT NULL,
        name_kh varchar(150) NULL,
        latitude decimal(10,7) NOT NULL,
        longitude decimal(10,7) NOT NULL,
        PRIMARY KEY (id)
      ) ENGINE=InnoDB
    `);

    await queryRunner.query(`
      CREATE TABLE rooms (
        id varchar(36) NOT NULL,
        owner_id varchar(36) NOT NULL,
        title varchar(150) NOT NULL,
        price_per_month decimal(10,2) NOT NULL,
        room_size_sqm decimal(6,2) NOT NULL,
        parking_fee decimal(8,2) NULL,
        electricity_rate_riel int NOT NULL,
        water_rate_riel int NOT NULL,
        available_from date NOT NULL,
        latitude decimal(10,7) NOT NULL,
        longitude decimal(10,7) NOT NULL,
        address_detail varchar(255) NOT NULL,
        university_id varchar(36) NOT NULL,
        nearby_landmark varchar(150) NULL,
        allow_guests boolean NOT NULL,
        max_guests tinyint NULL,
        noise_policy enum('NO_RESTRICTION','QUIET_HOURS','STRICTLY_QUIET') NOT NULL,
        curfew_time time NULL,
        student_friendly boolean NOT NULL,
        additional_rules json NOT NULL,
        status enum('DRAFT','PUBLISHED','REMOVED') NOT NULL DEFAULT 'DRAFT',
        availability enum('AVAILABLE','RENTED') NOT NULL DEFAULT 'AVAILABLE',
        published_at datetime(6) NULL,
        created_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        updated_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        deleted_at datetime(6) NULL,
        PRIMARY KEY (id),
        CONSTRAINT FK_rooms_owner FOREIGN KEY (owner_id) REFERENCES users(id),
        CONSTRAINT FK_rooms_university FOREIGN KEY (university_id) REFERENCES universities(id),
        INDEX IDX_rooms_status_availability_price (status, availability, price_per_month),
        INDEX IDX_rooms_universityId (university_id)
      ) ENGINE=InnoDB
    `);

    await queryRunner.query(`
      CREATE TABLE room_media (
        id varchar(36) NOT NULL,
        room_id varchar(36) NOT NULL,
        url varchar(2048) NOT NULL,
        media_type enum('IMAGE','VIDEO') NOT NULL,
        role enum('COVER','REFERENCE') NOT NULL,
        sort_order int NOT NULL,
        PRIMARY KEY (id),
        UNIQUE KEY UQ_room_media_url (url),
        CONSTRAINT FK_room_media_room FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE,
        INDEX IDX_room_media_roomId (room_id)
      ) ENGINE=InnoDB
    `);

    // Seed coordinates are approximate and must be verified before production use.
    await queryRunner.query(`
      INSERT INTO universities (id, name, name_kh, latitude, longitude) VALUES
      ('10000000-0000-4000-8000-000000000001','Royal University of Phnom Penh','សាកលវិទ្យាល័យភូមិន្ទភ្នំពេញ',11.5683800,104.8916100),
      ('10000000-0000-4000-8000-000000000002','Institute of Technology of Cambodia','វិទ្យាស្ថានបច្ចេកវិទ្យាកម្ពុជា',11.5666000,104.8959000),
      ('10000000-0000-4000-8000-000000000003','Royal University of Law and Economics','សាកលវិទ្យាល័យភូមិន្ទនីតិសាស្ត្រនិងវិទ្យាសាស្ត្រសេដ្ឋកិច្ច',11.5620000,104.9140000),
      ('10000000-0000-4000-8000-000000000004','National University of Management','សាកលវិទ្យាល័យជាតិគ្រប់គ្រង',11.5509000,104.9189000),
      ('10000000-0000-4000-8000-000000000005','American University of Phnom Penh','សាកលវិទ្យាល័យអាមេរិកាំងភ្នំពេញ',11.5570000,104.9280000),
      ('10000000-0000-4000-8000-000000000006','University of Cambodia','សាកលវិទ្យាល័យកម្ពុជា',11.5715000,104.9015000),
      ('10000000-0000-4000-8000-000000000007','CamEd Business School','សាលាអាជីវកម្ម CamEd',11.5500000,104.9260000),
      ('10000000-0000-4000-8000-000000000008','University of Health Sciences','សាកលវិទ្យាល័យវិទ្យាសាស្ត្រសុខាភិបាល',11.5710000,104.9180000),
      ('10000000-0000-4000-8000-000000000009','University of Puthisastra','សាកលវិទ្យាល័យពុទ្ធិសាស្ត្រ',11.5678000,104.9232000),
      ('10000000-0000-4000-8000-000000000010','Norton University','សាកលវិទ្យាល័យន័រតុន',11.5527000,104.9267000)
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE room_media');
    await queryRunner.query('DROP TABLE rooms');
    await queryRunner.query('DROP TABLE universities');
  }
}
