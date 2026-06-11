# Architectural Decision Records — Finance Tracker Backend

## ADR-001: NestJS as Application Framework
**Context:** Need a TypeScript backend framework with DI, modularity, validation, OpenAPI, and auth support.
**Decision:** Use NestJS 11 for its module system, DI, decorators, global pipes/guards, and first-class Swagger/JWT integrations.
**Consequences:** Rapid development and strong conventions, but framework lock-in and decorator overhead.

## ADR-002: Layered Architecture
**Context:** Need predictable separation between HTTP handling, business logic, and data access.
**Decision:** Controller → Service → Repository layers. Controllers handle HTTP; Services hold business logic; Repositories are injected TypeORM instances.
**Consequences:** Clear concerns and testability, but can produce fat services and pass-through methods.

## ADR-003: PostgreSQL + TypeORM
**Context:** Need relational database with relationships, migrations, TypeScript support.
**Decision:** PostgreSQL 12+ with TypeORM 0.3. Entity decorators, hand-written migrations, `synchronize: false`, env-based config.
**Consequences:** ACID compliance with ORM convenience, but TypeORM can produce suboptimal queries and migration conflicts across branches.

## ADR-004: JWT Authentication with Global Guard
**Context:** Stateless auth protecting all routes by default with a few public endpoints.
**Decision:** Global `JwtAuthGuard` (APP_GUARD) with `@Public()` decorator opt-out. Access + refresh token pair. bcryptjs for passwords.
**Consequences:** Secure by default with no per-route config, but no token revocation without a blocklist.

## ADR-005: Standardized API Response Envelope
**Context:** Consistent response format for frontend consumers.
**Decision:** Global `ResponseInterceptor` wraps success as `{ success, data, meta }`. Global `AllExceptionsFilter` wraps errors as `{ success, error: { code, message, statusCode, timestamp } }`.
**Consequences:** Uniform client handling, but adds minor per-request transformation overhead.

## ADR-006: Typed Error Code System
**Context:** Need machine-readable errors for frontend logic.
**Decision:** Central `ErrorCode` enum grouped by domain (1xxx auth, 2xxx projects, 3xxx categories, 4xxx expenses, 5xxx validation, 9xxx system). Custom `AppException` class.
**Consequences:** Frontend can switch on codes, but requires discipline to maintain.

## ADR-007: Class-Validator DTOs with Whitelist Mode
**Context:** Request validation with rejection of unknown properties.
**Decision:** class-validator decorators on DTOs. Global `ValidationPipe` with `whitelist`, `forbidNonWhitelisted`, `transform` enabled.
**Consequences:** Declarative validation and mass-assignment protection, but implicit conversion has edge cases.

## ADR-008: User Data Isolation
**Context:** Each user must only access their own resources.
**Decision:** All service queries filter by `userId` extracted from JWT via `@GetUser()`. Cross-resource checks verify project ownership.
**Consequences:** Secure default enforced in code, but `userId` must be threaded through every service method.

## ADR-009: In-Memory SQLite for E2E Testing
**Context:** Fast, zero-setup E2E tests without PostgreSQL.
**Decision:** Use `sql.js` (SQLite via TypeORM `sqljs` driver) with `synchronize: true` for E2E tests. `createTestModule()`/`createApp()` helpers replicate production config.
**Consequences:** No Docker or DB setup needed, but SQLite dialect differences from PostgreSQL and no jsonb support.

## ADR-010: CQRS/Event Sourcing Foundation
**Context:** Future CQRS/Event Sourcing branch needs schema and module in place.
**Decision:** `EventEntity` (events table with eventType, aggregateId, payload JSONB, version) and `EventsModule` registered but no controller/service. Full implementation on feature branch.
**Consequences:** No schema migration needed when switching branches, but unused table on main branch and no test coverage.
