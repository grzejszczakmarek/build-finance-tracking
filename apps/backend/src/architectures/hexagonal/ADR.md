# ADR: Hexagonal Architecture (Ports & Adapters)

## Context
The Expenses module must be protected from infrastructure concerns (NestJS, TypeORM, PostgreSQL) so that core business logic can be tested in isolation and the database can be swapped without affecting business rules. The team anticipates that business rules around budget compliance, expense approval workflows, and dispute handling will grow in complexity, making it valuable to isolate pure domain logic from framework plumbing.

## Decision
We adopt a Ports & Adapters (Hexagonal) structure:

### Domain Layer (`domain/`) — STRICTLY Pure TypeScript
- **Expense**: Domain entity with real business methods (`canBeModified()`, `markAsVerified()`, `markAsDisputed()`, `updateAmount()`). Contains NO decorators, NO NestJS imports, NO TypeORM imports.
- **Money**: Value Object enforcing non-negative, finite numeric invariants at construction time.
- **BudgetRule**: Static utility encapsulating budget-over-limit checks as pure functions.
- **Zero framework dependencies** — this folder can be tested with `jest` directly, no NestJS test module needed. It can also be extracted to a shared library or published as an npm package.

### Ports Layer (`ports/`)
- **`in/` (Driving Ports)**: Interfaces like `ICreateExpenseUseCase`, `IGetExpensesUseCase`, etc. These define the contract between the outside world (controllers) and the application core.
- **`out/` (Driven Ports)**: Interface `IExpenseRepository` defining persistence operations. This is the SPI (Service Provider Interface) that infrastructure adapters must implement.

### Adapters Layer (`adapters/`) — NestJS & Infrastructure
- **`in/hexagonal.controller.ts`**: NestJS controller — receives HTTP requests, extracts user/auth context, delegates to use-case interfaces.
- **`in/expense-service.impl.ts`**: Implements ALL use-case interfaces. Injects the repository port via a custom `@Inject('EXPENSE_REPOSITORY_PORT')`. This is the "application service" in DDD terms.
- **`out/typeorm-expense.adapter.ts`**: Implements `IExpenseRepository`. Maps between `ExpenseEntity` (TypeORM) and `Expense` (Domain). This is the ONLY file that knows about TypeORM.
- **Module**: Uses NestJS Custom Providers to wire the port to the adapter: `{ provide: 'EXPENSE_REPOSITORY_PORT', useClass: TypeOrmExpenseAdapter }`.

### Dependency Rule
Dependencies point INWARD: Adapters -> Ports -> Domain. Domain knows NOTHING about adapters or ports. Ports know about Domain but NOT about adapters. Adapters know about both ports and domain.

## Consequences & Trade-offs

### Benefits
- **Domain testability** — `Expense`, `Money`, `BudgetRule` can be unit-tested in milliseconds with zero infrastructure. No NestJS, no TypeORM, no database.
- **Swap infrastructure** — replacing TypeORM with Prisma, Knex, or raw SQL means writing ONE new `IExpenseRepository` implementation. The domain and use-cases remain untouched.
- **Business rules are explicit** — `canBeModified()` lives ON the domain object, not hidden in a service method. A reviewer can audit business logic in one place.
- **Clear boundaries** — the dependency direction is enforced by folder structure and module boundaries. The `domain/` folder literally cannot import NestJS code.
- **Adapter isolation** — `typeorm-expense.adapter.ts` is the only file that needs to change when the ORM changes.

### Drawbacks
- **Mapping overhead** — the adapter must manually map between `ExpenseEntity` (TypeORM) and `Expense` (Domain). For every read and write, we translate. This is boilerplate.
- **Extra files** — instead of 1 service file, we have 2 interfaces, 1 domain class, 1 value object, 1 adapter, and 1 application service. File count grows significantly.
- **Indirection** — debugging requires tracing through controller -> use-case interface -> application service -> repository interface -> adapter. The indirection can slow down onboarding.
- **No shared entity** — the domain `Expense` and the database `ExpenseEntity` are separate types. TypeORM features like lazy loading, relation navigation, and query builder are not available in the domain.
- **Team maturity required** — developers must understand hexagonal terminology (port, adapter, SPI, use-case) and respect the dependency rule. Code reviews must enforce no NestJS imports in `domain/`.
