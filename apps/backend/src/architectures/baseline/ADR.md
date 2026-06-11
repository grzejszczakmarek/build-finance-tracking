# ADR: Baseline Architecture (Classic Layered)

## Context
The team needs a straightforward, well-understood starting point for the Expenses module that maps directly to NestJS conventions. This is the default architecture most NestJS tutorials and boilerplates promote: Controller -> Service -> TypeORM Entity. The goal is minimal ceremony and maximum developer familiarity, so new team members can be productive immediately.

## Decision
We structure Expenses as a traditional layered module:
- **Controller** (`baseline.controller.ts`): Handles HTTP concerns — routing, request validation, Swagger docs, auth guard. Delegates all business logic to the service.
- **Service** (`baseline.service.ts`): Contains all business logic (ownership checks, amount/date validation, category verification), orchestration, and error handling. Injects the TypeORM Repository directly along with `ProjectsService` and `CategoriesService` from sibling modules.
- **Entity** (`ExpenseEntity`): A TypeORM-decorated class shared with the rest of the app, mapped to the `expenses` table.
- **Module** (`baseline.module.ts`): Imports `TypeOrmModule.forFeature([ExpenseEntity])`, `ProjectsModule`, and `CategoriesModule`. Exports nothing since the controller is the only consumer.

Data flows in one direction: Controller -> Service -> Repository (TypeORM). Validation is done via class-validator DTOs at the controller boundary and re-checked in the service.

## Consequences & Trade-offs

### Benefits
- **Low cognitive overhead** — any NestJS developer can read and modify this code without learning new patterns.
- **Rapid development** — adding a new endpoint means adding a controller method, a service method, and optionally a repository query. No new abstractions.
- **NestJS-idiomatic** — fully aligned with how NestJS expects modules to be structured. Works seamlessly with the global guard, interceptor, and filter.
- **Shared entities** — `ExpenseEntity` is the canonical source of truth; no mapping layers needed.

### Drawbacks
- **Tight coupling to framework** — business logic is intertwined with `@Injectable`, `@InjectRepository`, and NestJS `HttpException`. You cannot unit-test the service without setting up a NestJS testing module or mocking TypeORM.
- **Tight coupling to other modules** — the service directly imports `ProjectsService` and `CategoriesService`. Any change to those modules' public API breaks this code. No boundary exists.
- **No domain model** — the entity is anemic (getters/setters with decorators) with no business methods. Rules like "cannot modify a disputed expense" are scattered across service methods rather than encapsulated.
- **Query inefficiency** — `getExpensesByDateRange` and `getProjectTotalSpent` fetch ALL rows into memory and filter/sum in application code rather than pushing aggregation to the database.
- **Testing friction** — you must mock TypeORM repositories AND two external services, creating fragile, high-ceremony test setup.
