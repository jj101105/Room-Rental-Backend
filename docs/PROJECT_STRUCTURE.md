# ChoulNow Backend Architecture

ChoulNow is a NestJS REST API for finding and publishing room rentals. This guide describes the implemented identity foundation and the conventions for adding domain features without introducing empty modules or unnecessary layers.

## Current structure

```text
src/
├── main.ts
├── app.module.ts
├── app.controller.ts                 # Preserved HTML welcome route
├── app.service.ts
├── auth/
│   ├── auth.module.ts
│   ├── auth.controller.ts             # Registration and login endpoints
│   ├── auth.service.ts                # Password hashing and token issuance
│   ├── dto/
│   └── strategies/jwt.strategy.ts
├── users/
│   ├── users.module.ts
│   ├── users.controller.ts            # Authenticated current-user endpoint
│   ├── users.service.ts
│   ├── entities/user.entity.ts
│   └── dto/
├── rooms/
│   ├── rooms.module.ts
│   ├── rooms.controller.ts
│   ├── rooms-admin.controller.ts
│   ├── rooms.service.ts
│   ├── room.mapper.ts
│   ├── dto/
│   ├── entities/
│   └── rooms.service.spec.ts
├── universities/
│   ├── universities.module.ts
│   ├── universities.controller.ts
│   ├── universities.service.ts
│   ├── dto/
│   └── entities/
├── storage/
│   ├── storage.module.ts
│   ├── storage.controller.ts
│   └── storage.service.ts
├── config/
│   ├── configuration.ts
│   └── validation.schema.ts
├── database/
│   ├── database.module.ts
│   ├── data-source.ts                 # TypeORM CLI data source
│   └── migrations/
├── common/
│   ├── constants/user-role.enum.ts
│   ├── decorators/
│   └── guards/
└── ...

test/
├── app.e2e-spec.ts
└── rooms.e2e-spec.ts
```

Generated files such as `dist/`, `node_modules/`, coverage reports, and TypeScript build caches are local outputs; do not edit or commit them.

## Responsibilities

- **Bootstrap and composition:** `main.ts` enables global DTO validation, shutdown hooks, and the configured port. `app.module.ts` composes global configuration, database, and feature modules.
- **Config:** `config/` loads `.env`, validates required values before startup, and exposes typed application, database, and auth settings.
- **Database:** `database/` owns the MySQL connection and migrations. Schema synchronization is disabled; evolve the schema with migrations.
- **Auth:** `auth/` owns registration, login, bcrypt password hashing, access-token issuance, and Passport JWT strategy.
- **Users:** `users/` owns the user entity, persistence, and `/users/me`. Password hashes are excluded from normal entity queries and API response mapping.
- **Common:** `common/` contains only code shared across features: current-user and role decorators, authentication/role guards, and the user role enum.
- **Tests:** unit tests stay beside their source as `*.spec.ts`; HTTP integration tests use `test/*.e2e-spec.ts`.

The root `GET /` welcome page remains available. The JSON API routes include:

| Method | Route | Access |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Public |
| `POST` | `/api/auth/login` | Public |
| `GET` | `/users/me` | Bearer access token |
| `GET` | `/universities` | Public |
| `GET` | `/rooms` | Public, published rooms only |
| `GET` | `/rooms/:id` | Public, published room only |
| `POST` | `/rooms` | Bearer access token |
| `GET` | `/rooms/mine` | Bearer access token |
| `GET` | `/rooms/mine/:id` | Bearer access token |
| `PATCH` | `/rooms/:id` | Owner only; DRAFT/PUBLISHED |
| `POST` | `/rooms/:id/publish` | Owner only; DRAFT |
| `PATCH` | `/rooms/:id/availability` | Owner only; PUBLISHED |
| `DELETE` | `/rooms/:id` | Owner only; soft delete |
| `POST` | `/uploads/presign` | Bearer access token |
| `GET` | `/admin/rooms` | Admin |
| `PATCH` | `/admin/rooms/:id/status` | Admin |

DTOs are validated with the global `ValidationPipe`. Unknown body properties are rejected. Nest's standard exception handling returns consistent HTTP error bodies; controllers return explicit response objects and never expose password hashes.

## Adding domain features

Add a feature folder when its API and data contract are ready. Keep its module, controller, service, DTOs, entity, and focused tests together:

```text
src/rooms/
├── rooms.module.ts
├── rooms.controller.ts
├── rooms.service.ts
├── dto/
├── entities/
└── rooms.service.spec.ts
```

Follow the same approach for locations and favorites. Add `bookings/` when booking rules and lifecycle are defined. Keep controllers limited to HTTP concerns, put rules in services, and keep persistence queries behind the owning feature's service. Share code only when multiple features genuinely use it; avoid a catch-all shared module and empty placeholder folders.

## Local setup

1. Copy `.env.example` to `.env`.
2. Set database credentials and generate a JWT secret, for example with `openssl rand -base64 32`.
3. Create the configured MySQL database if it does not exist.
4. Run `npm run migration:run` to build and apply pending migrations.
5. Start with `npm run start:dev`.

`.env` is ignored by Git. Production secrets belong in the deployment environment. `OBSERVE_APP_KEY` and `OBSERVE_APP_SECRET` are only needed when linking NestJS Observe.

Useful commands:

- `npm run build` — compile into `dist/`
- `npm test` — run unit tests
- `npm run test:e2e` — run end-to-end tests
- `npm run lint` — lint source and tests
- `npm run migration:show` — inspect pending migrations
- `npm run migration:revert` — revert the latest applied migration
