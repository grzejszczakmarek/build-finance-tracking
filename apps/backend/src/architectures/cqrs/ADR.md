# ADR: CQRS Architecture (Command Query Responsibility Segregation)

## Context
The Expenses module has asymmetric read/write patterns. Writes involve complex validation (ownership checks, category verification, date/amount rules) and benefit from the full domain model. Reads, particularly aggregate queries like `total-spent` and date-range filtering, need maximum performance and can bypass domain logic entirely. By separating commands (writes) from queries (reads), we can optimize the read path for speed while keeping the write path rich with business rules.

## Decision
We use the `@nestjs/cqrs` package to implement full CQRS segregation:

### Commands (Write Path)
- **`CreateExpenseCommand`**, **`UpdateExpenseCommand`**, **`DeleteExpenseCommand`**: Plain objects carrying write intent. Each includes the `userId` for authorization.
- **Command Handlers**: `@CommandHandler()` classes that:
  - Validate project ownership (calling `ProjectsService.getProjectById`)
  - Validate categories (calling `CategoriesService.findCategoryInProject`)
  - Enforce business rules (amount > 0, valid date, valid status enum)
  - Persist via TypeORM Repository
  - Return `ExpenseResponseDto`

### Queries (Read Path)
- **`GetExpensesQuery`**, **`GetExpenseByIdQuery`**, **`GetTotalSpentQuery`**, **`GetExpensesByDateRangeQuery`**: Plain objects carrying read intent.
- **Query Handlers**: `@QueryHandler()` classes that:
  - **Bypass the domain model entirely** — no `Expense`/`Money` domain objects
  - Use TypeORM **QueryBuilder** for direct database access
  - Use SQL aggregation (`COALESCE(SUM(amount), 0)`) for `total-spent`
  - Use `WHERE e.date BETWEEN` for date-range filtering (eliminates the in-memory filter the baseline uses)
  - Return plain DTOs directly from query results

### Controller
- **`CqrsController`**: Injects `CommandBus` and `QueryBus`. Each endpoint dispatches to the appropriate bus with zero business logic in the controller.

### Registration
- All command/query handlers are registered as providers in `CqrsArchModule`. The `CqrsModule` from `@nestjs/cqrs` is imported to wire the buses.

## Consequences & Trade-offs

### Benefits
- **Read optimization** — `total-spent` uses database aggregation instead of loading all rows into memory. `date-range` filtering happens in SQL instead of application memory. This matters at scale (100k+ expenses).
- **Separation of concerns** — the read path can evolve independently from the write path. A new read model (e.g., monthly spending summary) can query different columns or tables without affecting write logic.
- **Command/Query isolation** — a read-only API key could be introduced that allows access only to queries, not commands. This is a natural fit for CQRS.
- **Audit clarity** — every state change goes through a named command. You can log commands for audit trails or replay them for event sourcing.
- **Performance independence** — the read path can use raw SQL, materialized views, or even a separate read-optimized database without changing the write path.

### Drawbacks
- **Ceremony per endpoint** — every operation requires a command/query class AND a handler class. A simple CRUD endpoint goes from 1 service method to 4 files (command, handler, plus the existing controller and module changes).
- **No shared validation** — validation logic is duplicated across command handlers (write path) and could diverge from query handler logic if not careful.
- **Overkill for simple CRUD** — if 90% of endpoints are simple CRUD with no asymmetric read/write patterns, CQRS adds complexity without proportional benefit.
- **Eventual consistency complexity** — if we later split read/write databases, the team must handle replication lag and stale reads. Not yet a concern, but the pattern sets the stage.
- **Cross-cutting concerns** — authorization exists in both command and query handlers separately. A global auth guard handles HTTP-level auth, but business-level authorization must be re-checked in each handler.
- **No domain model in queries** — query handlers work with raw database rows, not domain objects. If read-side logic becomes complex (e.g., derived fields, computed statuses), it must be duplicated or extracted.
