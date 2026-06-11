# Architectural Decision Records — Finance Tracker Backend

This document records the key architectural decisions made for the Finance Tracker backend application. Each entry follows the standard ADR format: **Context**, **Decision**, **Consequences**, and **Alternatives Considered**.

---

## Table of Contents

1. [ADR-001: NestJS as Application Framework](#adr-001-nestjs-as-application-framework)
2. [ADR-002: Layered Architecture Pattern](#adr-002-layered-architecture-pattern)
3. [ADR-003: PostgreSQL + TypeORM](#adr-003-postgresql--typeorm)
4. [ADR-004: JWT Authentication with Global Guard](#adr-004-jwt-authentication-with-global-guard)
5. [ADR-005: Standardized API Response Envelope](#adr-005-standardized-api-response-envelope)
6. [ADR-006: Typed Error Code System](#adr-006-typed-error-code-system)
7. [ADR-007: Class-Validator DTOs with Whitelist Mode](#adr-007-class-validator-dtos-with-whitelist-mode)
8. [ADR-008: User Data Isolation](#adr-008-user-data-isolation)
9. [ADR-009: In-Memory SQLite for E2E Testing](#adr-009-in-memory-sqlite-for-e2e-testing)
10. [ADR-010: CQRS/Event Sourcing Foundation](#adr-010-cqrsevent-sourcing-foundation)

---

## ADR-001: NestJS as Application Framework

**Status:** Accepted

### Context

The application requires a robust, opinionated backend framework for building a production-grade REST API with TypeScript. The framework should provide built-in support for dependency injection, modularization, request validation, OpenAPI documentation, and guard-based authentication.

### Decision

Use [NestJS](https://nestjs.com/) version 11.x as the application framework.

- **Module system** (`@Module()`) enforces clear separation of concerns across feature domains (Auth, Projects, Expenses, Categories, Events).
- **Dependency injection** via `@Injectable()` and constructor injection enables testability and loose coupling.
- **Decorator-based metadata** (`@Controller`, `@Get`, `@Post`, `@UseGuards`) keeps routing and behavior colocated with handler logic.
- **Global pipes, guards, interceptors, and filters** allow cross-cutting concerns (validation, auth, response formatting, error handling) to be applied once at the application root (`app.module.ts`).
- **`@nestjs/swagger`** integrates OpenAPI generation directly from decorators and DTOs, avoiding documentation drift.
- **`@nestjs/config`** provides environment-aware configuration with typed access.
- **`@nestjs/jwt` + `@nestjs/passport`** offer first-class JWT integration.
- **Testing utilities** (`Test.createTestingModule`) enable module-level isolation for integration tests.

### Consequences

Positive:
- Rapid development with strong conventions and scaffolding (`nest g`).
- Large ecosystem of first-party and community packages.
- Familiarity for developers with Angular-like DI and module patterns.
- TypeScript-first design ensures type safety end-to-end.

Negative:
- The framework's opinionated structure can feel heavyweight for simple endpoints.
- Version-locking; major version upgrades (e.g., 10→11) may require code changes.
- Runtime overhead from decorator reflection and proxy-based DI.

### Alternatives Considered

| Alternative | Reason Rejected |
|------------|----------------|
| **Express.js (bare)** | Lacks DI, modularity, and conventions; requires manual wiring of middleware, guards, and docs. |
| **Fastify** | Faster but smaller ecosystem; `@nestjs/platform-fastify` exists but Postgres/TypeORM integration is less mature. |
| **Hono** | Lightweight but lacks NestJS's mature ecosystem for enterprise features (Swagger, testing, DI). |
| **AdonisJS** | Full-stack framework with fewer community packages; less suitable for a multi-architecture demo project. |

---

## ADR-002: Layered Architecture Pattern

**Status:** Accepted

### Context

The application needs a predictable, testable structure that separates HTTP handling from business logic and data access. It must support multiple architectural styles (layered, DDD, CQRS+Event Sourcing) on different git branches while sharing the same database schema, DTOs, and API contract.

### Decision

Adopt a **strict layered architecture** on the primary branch:

```
Controller (HTTP routing, decorators, request/response)
    ↓
Service (business logic, validation, orchestration)
    ↓
Repository (TypeORM Repository — data access)
```

- **Controllers** are thin: they parse HTTP requests via DTOs and decorators (`@Body`, `@Param`, `@GetUser`), delegate to services, and return results. They never contain business logic.
- **Services** contain all domain logic: ownership checks, status transitions, amount validation, and cross-entity coordination (e.g., `ExpensesService` depends on `ProjectsService` and `CategoriesService`).
- **Repositories** are injected TypeORM `Repository<T>` instances; no custom repository classes are needed for current complexity.
- **DTOs** (request and response) are defined per feature module in `dtos/` subdirectories; response DTOs include a private `mapEntityToDto()` method to control serialization.
- The **`common/` directory** houses shared cross-cutting concerns (guards, interceptors, filters, decorators, exceptions).

### Consequences

Positive:
- Clear separation of concerns; each layer has a single responsibility and can be tested independently.
- Familiar to most backend developers; low onboarding cost.
- Controllers can be swapped (e.g., GraphQL) without changing service logic.
- TypeORM's repository abstraction makes unit-testing services straightforward with mock repositories.

Negative:
- Can lead to "pass-through" methods where a controller method simply calls a single service method.
- Business logic can accumulate in services, leading to "fat service" anti-pattern over time.
- No domain model or aggregate boundaries; all entities are anemic data holders.

### Alternatives Considered

| Alternative | Reason Rejected |
|------------|----------------|
| **DDD with Aggregates** | Deferred to `feature/arch-ddd` branch; adds complexity (domain events, value objects, repositories) that is unnecessary for the current CRUD scope. |
| **CQRS + Event Sourcing** | Infrastructure exists (see ADR-010) but full implementation is on `feature/arch-cqrs-eventsourcing` branch. |
| **Controllers doing data access** | Violates SRP; makes testing harder and mixes concerns. |

---

## ADR-003: PostgreSQL + TypeORM

**Status:** Accepted

### Context

The application requires a relational database for structured financial data with relationships between users, projects, expenses, and categories. The ORM must support TypeScript, migrations, and multi-database testing.

### Decision

Use **PostgreSQL 12+** as the production database and **TypeORM ^0.3.20** as the ORM.

- **Database configuration** is loaded from environment via `@nestjs/config` and supports two connection modes:
  - `DATABASE_URL` (single connection string, used for Supabase).
  - Individual `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_NAME` variables (for local PostgreSQL).
- **SSL** is configurable via `DB_SSL` and `DB_SSL_IGNORE_UNAUTHORIZED` for cloud deployments.
- **Migrations** are hand-written TypeScript files in `src/database/migrations/`, run via TypeORM CLI with `src/database/data-source.ts`.
- **`synchronize: false`** in production; schema changes are always applied via migrations.
- **Logging** is enabled in development (`environment === 'development'`).
- **`autoLoadEntities: true`** registers all entities discovered by feature modules, avoiding manual entity lists in the root config.

### Consequences

Positive:
- PostgreSQL is mature, ACID-compliant, and offers JSONB for event store payloads.
- TypeORM provides TypeScript-first entity definitions with decorator-based column mapping.
- Migration revert capability allows safe rollbacks.
- In-memory SQLite support via `sql.js` enables fast, isolated E2E testing without a Postgres instance (see ADR-009).

Negative:
- TypeORM's query builder can produce suboptimal SQL for complex joins; raw queries may be needed later.
- Migration timing (`1704000000001` through `1704000000009`) uses timestamps that may conflict if multiple branches generate migrations.
- TypeORM's `DataSource` API split from `Connection` (0.3.x) required migration from earlier versions.

### Alternatives Considered

| Alternative | Reason Rejected |
|------------|----------------|
| **Prisma** | Excellent DX but not supported at project inception; schema file separate from entities would conflict with multi-architecture branch goal. |
| **MikroORM** | Less mature ecosystem; fewer community resources and NestJS integrations. |
| **MongoDB + Mongoose** | Not suitable for relational data with strict referential integrity (projects→expenses, categories). |
| **SQLite in production** | Insufficient for concurrent writes and multi-user access; used only for testing. |

---

## ADR-004: JWT Authentication with Global Guard

**Status:** Accepted

### Context

The API must authenticate users for protected resource access while keeping registration, login, and token refresh endpoints publicly accessible. The solution should be stateless, scalable, and require minimal per-route configuration.

### Decision

Implement **JWT-based authentication** with a **global guard** (`JwtAuthGuard`) and an opt-out `@Public()` decorator.

- **`JwtAuthGuard`** is registered as an `APP_GUARD` in `app.module.ts`, making every route require a valid JWT by default.
- Routes annotated with `@Public()` (from `common/decorators/public.decorator.ts`) bypass the guard. Applied to `POST /auth/register`, `POST /auth/login`, and `POST /auth/refresh`.
- The guard:
  1. Reads the `Authorization: Bearer <token>` header.
  2. Verifies the token using `JwtService.verifyAsync()` with `JWT_SECRET`.
  3. Sets `request.user = { id: payload.sub, email, role }` for downstream use.
  4. Throws `AppException(AUTH_UNAUTHORIZED)` or `AppException(AUTH_TOKEN_EXPIRED)` on failure.
- **Token generation** (`AuthService.generateTokens`) issues two tokens:
  - **Access token**: short-lived (default `24h`), signed with `JWT_SECRET`, contains `sub`, `email`, `role`.
  - **Refresh token**: longer-lived (default `7d`), signed with `JWT_REFRESH_SECRET`, used by `POST /auth/refresh` to issue new token pairs.
- **Passwords** are hashed with **bcryptjs** (salt rounds: 10).
- **User identity** is extracted in controllers via the `@GetUser()` parameter decorator with the `CurrentUser` interface (`{ id, email, role }`).

### Consequences

Positive:
- Stateless authentication; no server-side session storage needed.
- Global default security — new endpoints are automatically protected; no risk of exposing a route unintentionally.
- Fine-grained control via `@Public()` for the few public endpoints.
- Refresh token flow allows secure long-lived sessions without storing refresh tokens server-side.
- bcryptjs salt rounds are standard and well-tested.

Negative:
- Token revocation requires a blocklist or short expiry; no built-in invalidation.
- Access tokens cannot be revoked server-side; compromise window equals token lifetime.
- Secret management is critical; `JWT_SECRET` and `JWT_REFRESH_SECRET` defaults in `.env.example` show `change-me-in-production` as a reminder.
- `JwtAuthGuard` reads `process.env` directly for secrets rather than using `ConfigService`.

### Alternatives Considered

| Alternative | Reason Rejected |
|------------|----------------|
| **Session-based auth (express-session)** | Stateful, requires Redis/DB store, scales poorly horizontally. |
| **OAuth2 / OpenID Connect** | Over-engineered for a single-service application; adds authorization server dependency. |
| **API keys** | Not suitable for user-facing web application; no built-in identity concept. |
| **Per-route guards** | Error-prone; a developer could forget to add a guard to a new route. Global guard with `@Public()` opt-out is safer. |

---

## ADR-005: Standardized API Response Envelope

**Status:** Accepted

### Context

All API responses must follow a consistent format so that frontend consumers can handle success, error, and empty responses uniformly without inspecting HTTP status codes for body structure.

### Decision

Implement a **global `ResponseInterceptor`** that wraps all successful responses in a standardized envelope, complemented by a **global `AllExceptionsFilter`** that does the same for errors.

**Success responses:**
```json
{
  "success": true,
  "data": { ... },
  "meta": {
    "timestamp": "2026-06-11T...Z"
  }
}
```

- If the handler returns `undefined` or `null`, the interceptor sets HTTP 204 No Content and returns no body.
- The `data` field contains exactly what the controller method returns.

**Error responses:**
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable message",
    "statusCode": 400,
    "timestamp": "...",
    "details": { ... }
  }
}
```

- The filter catches `AppException` instances, NestJS `ValidationError` arrays (formatted into `VALIDATION_001`), and unhandled exceptions.
- Validation errors include a `details` array with per-field error messages.

### Consequences

Positive:
- Frontend can use a single response handler for all endpoints.
- Standardized timestamp on every response aids debugging.
- Clean separation: interceptor handles successes, filter handles errors.
- 204 for deletions avoids unnecessary JSON parsing.

Negative:
- Adds minor overhead (response transformation on every request).
- TypeScript users of the API need generic response type wrappers (`WrappedResponse<T>`, `ErrorResponse`).
- `response.status(NO_CONTENT)` bypass in the interceptor creates a special case.

### Alternatives Considered

| Alternative | Reason Rejected |
|------------|----------------|
| **Raw controller returns** | Inconsistent; each developer might choose a different format. |
| **Per-controller formatting** | Duplication across all controllers; easy to forget. |
| **Only HTTP status codes** | Insufficient for detailed validation errors and typed error codes. |
| **GraphQL** | Over-engineered for a RESTful API; query complexity not justified for current scope. |

---

## ADR-006: Typed Error Code System

**Status:** Accepted

### Context

The application needs a vocabulary of machine-readable error codes so that frontend clients can programmatically handle specific error conditions (e.g., duplicate email, expired token, project not found) without parsing human-readable messages.

### Decision

Define a centralized **`ErrorCode` enum** and **`ErrorMessages` map** in `common/exceptions/error-codes.enum.ts`, with a custom **`AppException`** class.

- Error codes are grouped by domain with numeric ranges:
  - `1xxx` — Auth errors (AUTH_001–AUTH_006)
  - `2xxx` — Project errors (PROJECT_001–PROJECT_004)
  - `3xxx` — Category errors (CATEGORY_001–CATEGORY_004)
  - `4xxx` — Expense errors (EXPENSE_001–EXPENSE_004)
  - `5xxx` — Validation errors (VALIDATION_001–VALIDATION_003)
  - `9xxx` — System errors (SYSTEM_001–SYSTEM_003)
- `AppException` carries the error code, HTTP status code, and optional `details` object.
- `AllExceptionsFilter` maps `AppException` to the standardized error envelope.
- NestJS validation errors are caught by the filter and mapped to `VALIDATION_001` with field-level details.

### Consequences

Positive:
- Frontend can switch on `error.code` for i18n, conditional UI, or retry logic.
- New error codes are discoverable in a single file.
- Grouping by domain prevents code collisions.
- `ErrorMessages` provides default human-readable text for each code.

Negative:
- Requires discipline: developers must add codes for new error conditions.
- The linear numbering scheme (`AUTH_001`, `AUTH_002`, ...) can get messy as codes are inserted or deprecated.
- Some generic errors (e.g., "not found") may overlap; `AUTH_USER_NOT_FOUND` and `PROJECT_NOT_FOUND` are distinct despite similar semantics.

### Alternatives Considered

| Alternative | Reason Rejected |
|------------|----------------|
| **HTTP status codes only** | Too coarse-grained; 409 Conflict could mean duplicate email, duplicate username, or constraint violation. |
| **String message matching** | Brittle; messages may change with i18n or wording updates. |
| **No error codes** | Forces frontend to scrape error messages; unmaintainable at scale. |

---

## ADR-007: Class-Validator DTOs with Whitelist Mode

**Status:** Accepted

### Context

The API must validate incoming request payloads against defined schemas, reject unknown properties, and return clear, structured validation errors to the client.

### Decision

Use **`class-validator`** decorators on **DTO classes** with a **global `ValidationPipe`** configured for strict validation.

- **ValidationPipe configuration** (`main.ts`):
  - `whitelist: true` — strips properties without decorators.
  - `forbidNonWhitelisted: true` — throws an error if unknown properties are sent.
  - `transform: true` — transforms plain objects to class instances.
  - `transformOptions.enableImplicitConversion: true` — auto-converts primitive types (e.g., string → number for query params).
  - `errorHttpStatusCode: HttpStatus.BAD_REQUEST` (400).
- **DTOs** are defined per module in `dtos/` subdirectories:
  - Request DTOs (e.g., `RegisterDto`, `CreateProjectDto`, `CreateExpenseDto`) use decorators like `@IsEmail()`, `@IsString()`, `@IsOptional()`, `@MinLength()`, `@IsPositive()`, `@IsDateString()`.
  - Response DTOs (e.g., `AuthResponseDto`, `ProjectResponseDto`) define the shape of data returned to clients; services map entities to these DTOs.
- Validation errors are caught by `AllExceptionsFilter` and returned as `VALIDATION_001` with per-field `details`.

### Consequences

Positive:
- Declarative validation rules are colocated with the data they describe.
- Whitelist mode prevents mass assignment / parameter pollution attacks.
- Auto-transformation reduces boilerplate in controllers.
- NestJS pipes integrate seamlessly with the DI container and global pipeline.

Negative:
- Implicit conversion can have surprising edge cases (e.g., empty strings becoming `undefined`).
- `class-validator` decorators add a runtime dependency on `class-transformer` for object construction.
- Validation logic that spans multiple fields (e.g., date range) requires custom validators or service-layer checks.

### Alternatives Considered

| Alternative | Reason Rejected |
|------------|----------------|
| **Joi** | Excellent validation but not integrated with NestJS pipes; requires manual schema wiring and produces unformatted errors. |
| **Zod** | Increasingly popular but not a first-class NestJS pipe at project inception; would require custom `ValidationPipe` wrapper. |
| **Manual validation** | Duplicate, error-prone, and not declarative. |
| **JSON Schema validation**| Heavy integration; not idiomatic in NestJS/TypeScript ecosystem. |

---

## ADR-008: User Data Isolation

**Status:** Accepted

### Context

The application is multi-user; each user must only see and manage their own projects, expenses, and categories. The isolation mechanism should be secure by default and enforced at the service layer.

### Decision

Implement **user data isolation via `userId` scoping** at the service layer.

- The `@GetUser()` decorator extracts the authenticated user's ID from the JWT payload (set on `request.user` by `JwtAuthGuard`).
- Every service method that accesses or mutates user-owned resources accepts a `userId` parameter and filters queries by it:

  ```typescript
  // ProjectsService
  async findAll(userId: string): Promise<ProjectResponseDto[]> {
    const projects = await this.projectRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
    return projects.map((p) => this.mapEntityToDto(p));
  }

  async findOne(id: string, userId: string): Promise<ProjectResponseDto> {
    const project = await this.projectRepository.findOne({
      where: { id, userId },  // ← userId ensures ownership
    });
    if (!project) {
      throw new AppException(ErrorCode.PROJECT_NOT_FOUND, HttpStatus.NOT_FOUND);
    }
    return this.mapEntityToDto(project);
  }
  ```

- Cross-resource ownership verification uses project ownership:
  - `ExpensesService.getExpenseById(id, userId)` verifies the expense belongs to a project owned by `userId`.
  - `CategoriesService.findOne(projectId, id, userId)` verifies the category's project is owned by `userId`.
- The `UserEntity` has a `role` field (default: `'user'`), but role-based authorization is not yet enforced on routes.
- Database-level foreign key cascades (`ON DELETE CASCADE`) ensure referential integrity when projects are deleted.

### Consequences

Positive:
- Secure default: every query includes `userId`; forgetting it would be a code bug visible in review or tests.
- No complex RBAC infrastructure needed for the current MVP.
- E2E tests verify isolation by creating two test users and asserting User B cannot access User A's data.
- Service-layer enforcement works regardless of controller changes (e.g., switching to GraphQL).

Negative:
- `userId` must be threaded through every service method; potential for boilerplate.
- Admin roles would require bypassing the `userId` filter; introducing admin later requires refactoring.
- No row-level security (RLS) at the database level; all enforcement is application-level.

### Alternatives Considered

| Alternative | Reason Rejected |
|------------|----------------|
| **Database RLS (PostgreSQL row-level security)** | Ties access control to DB connection; harder to test, debug, and evolve. Not portable if DB provider changes. |
| **Per-tenant database/schema** | Over-engineered for a single-tenant-per-user app; adds connection management overhead. |
| **No isolation (global data)** | Unacceptable for a multi-user finance application. |

---

## ADR-009: In-Memory SQLite for E2E Testing

**Status:** Accepted

### Context

E2E tests must run in CI and on developer machines without requiring a running PostgreSQL instance. They must also be fast, isolated, and tear down cleanly between test suites.

### Decision

Use **`sql.js` (SQLite compiled to WebAssembly) as an in-memory database** for all E2E tests via TypeORM's `sqljs` driver.

- **Test configuration** (`test/setup.ts`):
  - `type: 'sqljs'` with `synchronize: true` auto-creates schema from entities.
  - Test entities are manually listed (no auto-loading) for explicitness.
  - `JwtModule` registers synchronously with test-compatible secret.
- **`createTestModule()`** builds a `TestingModule` with all feature modules, global guard, interceptor, and filter — matching the production setup.
- **`createApp()`** initializes a full NestJS application from the test module with the same global pipe and filter configuration as production.
- **`registerUser()`** helper creates a test user via `POST /api/auth/register` and returns auth tokens.
- **`getAuthHeader()`** returns `{ Authorization: 'Bearer ...' }` for authenticated requests.
- **supertest** is used for HTTP assertions against the NestJS app instance.
- Each test file (`*.e2e-spec.ts`) creates its own app instance; SQLite is in-memory, so no cleanup is needed between runs.

### Consequences

Positive:
- Zero database setup: no Postgres install, no Docker, no migrations.
- Fast execution (in-memory, no I/O).
- Tests run in CI without additional services.
- SQLite's SQL dialect is close enough to PostgreSQL for CRUD operations tested.
- Each test run starts with a clean database (no state leakage).

Negative:
- SQLite does not support all PostgreSQL features (e.g., `jsonb`, `decimal` precision, specific index types).
- `synchronize: true` differs from production (`synchronize: false` with migrations).
- TypeORM behaviors may differ subtly between Postgres and SQLite (e.g., default value handling, constraint enforcement).
- The `EventEntity` (which uses `jsonb`) is **not** registered in the test module — Event Sourcing features have no E2E tests.
- `sql.js` is a JavaScript port; performance characteristics differ from native SQLite.

### Alternatives Considered

| Alternative | Reason Rejected |
|------------|----------------|
| **Testcontainers (PostgreSQL in Docker)** | Requires Docker; slower startup; not available in all CI environments. |
| **Embedded PostgreSQL (pg-mem)** | Less mature; TypeORM integration not as reliable as sql.js. |
| **Real PostgreSQL with separate test DB** | Requires DB setup/teardown; prone to state pollution between runs. |
| **Mock repositories (unit tests only)** | Does not test controllers, guards, pipes, interceptors, or middleware integration. |

---

## ADR-010: CQRS/Event Sourcing Foundation

**Status:** Accepted (Infrastructure only; full implementation deferred to `feature/arch-cqrs-eventsourcing` branch)

### Context

The project README defines three architectural branches (layered, DDD, CQRS+Event Sourcing). The primary branch must include the foundational infrastructure for CQRS/Event Sourcing so that the database schema and module registration are in place, even though the full implementation lives on a separate branch.

### Decision

Include a minimal **Event Sourcing infrastructure** on the main branch:

- **`EventEntity`** (`events` table):
  - `id` — UUID primary key.
  - `eventType` — event name (e.g., `ExpenseCreated`).
  - `aggregateId` — UUID identifying the aggregate instance.
  - `aggregateType` — aggregate class name (e.g., `Expense`).
  - `payload` — JSONB with event data.
  - `metadata` — nullable JSONB for correlation IDs, causation IDs, etc.
  - `timestamp` — auto-generated creation timestamp.
  - `version` — monotonic version number.
  - Unique constraint on `(aggregateId, version)` to enforce optimistic concurrency.
  - Index on `aggregateId` for efficient aggregate replay.
- **`EventsModule`** (`events/events.module.ts`):
  - Imports `TypeOrmModule.forFeature([EventEntity])`.
  - Exports `TypeOrmModule` so other modules can inject the repository.
  - No controller or service — event sourcing logic is on the feature branch.
- **Not registered** in the E2E test module (no `EventEntity` in the test entity list).

### Consequences

Positive:
- Schema migration (`1704000000007-CreateEventsTable`) is already applied; no schema changes needed when switching branches.
- Module registration is complete; switching branches only requires adding services/controllers.
- The `EventsModule` can be shared across all branches without merge conflicts.
- JSONB payload offers schema flexibility for evolving event structures.

Negative:
- The event table exists in production but is never written to on the main branch — unused schema.
- No E2E test coverage for event sourcing on the main branch.
- The `version` column with unique constraint requires disciplined aggregate replay logic on the feature branch.
- The `uuid` primary key and `timestamp` duplicate data that could be derived from `(aggregateId, version)`.

### Alternatives Considered

| Alternative | Reason Rejected |
|------------|----------------|
| **No infrastructure on main branch** | Would require schema changes and module registration when switching to CQRS branch; merge conflicts. |
| **Separate event database** | Adds operational complexity; not justified for a demo/multi-architecture project. |
| **Use an event bus (NestJS CQRS package)** | Would add runtime dependency on main branch; CQRS logic lives on feature branch. |

---

## Summary

| ADR | Decision | Key Trade-off |
|-----|----------|---------------|
| 001 | NestJS 11 as application framework | Enterprise DX vs. framework weight |
| 002 | Layered architecture (Controller → Service → Repository) | Simplicity vs. potential fat services |
| 003 | PostgreSQL + TypeORM with migrations | ACID compliance vs. ORM overhead |
| 004 | JWT with global guard + `@Public()` opt-out | Stateless security vs. no revocation |
| 005 | Standardized `{ success, data/meta, error }` envelope | Consistency vs. minor runtime overhead |
| 006 | Typed `ErrorCode` enum with domain ranges | Machine-readable errors vs. maintenance burden |
| 007 | class-validator DTOs with whitelist pipe | Declarative validation vs. implicit conversion edge cases |
| 008 | Service-layer user data isolation via `userId` | Secure default vs. threading userId everywhere |
| 009 | In-memory SQLite (sql.js) for E2E tests | Fast, zero-setup tests vs. SQL dialect differences |
| 010 | Event store table + module for future CQRS/ES | Forward compatibility vs. unused schema on main branch |
