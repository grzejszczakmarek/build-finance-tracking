# ADR: Modular Monolith Architecture

## Context
The current codebase has circular-ish module dependencies: `ExpenseEntity` imports `ProjectEntity`, and `ProjectEntity` imports `ExpenseEntity`. The Expenses service directly imports `ProjectsService` and calls `getProjectById` for ownership verification. As the application grows, this creates a tightly coupled graph where changing the Projects module can break the Expenses module, and vice versa. We want to enforce module boundaries while keeping deployment as a single unit (a monolith).

The goal is to prove that the Expenses domain can operate without knowing the internal structure of the Projects domain — communicating only through a well-defined public contract (Facade) and events.

## Decision
We structure the Modular Monolith sandbox with explicit boundary enforcement:

### Public Contract: ProjectsFacade
- **Interface** (`shared/projects-facade.interface.ts`): Defines the minimal public API that the Expenses module is allowed to call: `findProjectOrThrow()` and `verifyOwnership()`. This is the **only** way the Expenses module interacts with the Projects domain.
- **Token-based injection**: The facade is injected via a custom provider token `PROJECTS_FACADE`, NOT by importing `ProjectsService` directly.
- **Implementation** (`adapters/projects-facade.impl.ts`): Wraps the real `ProjectsService`. This is the ONLY bridge between the two modules. If the Projects module's internal API changes, only this one file breaks.

### Expenses Module
- **No direct imports** from `ProjectsService`, `ProjectEntity`, or any `projects/*` internal file.
- **Uses the facade** for project ownership verification.
- **Uses `CategoriesService`** (category validation is a legitimate dependency since categories are a sub-resource of projects).

### Internal Application Events
- **`ExpenseCreatedEvent`**: Published via `@nestjs/cqrs` EventBus when a new expense is created. Other modules (including Projects) can subscribe to this event without the Expenses module knowing about them. This enables loose coupling for cross-module side effects (e.g., updating project budget spent total).

### Module Composition
- **`ModularMonolithModule`**: Imports `CqrsModule` (for EventBus), `TypeOrmModule.forFeature([ExpenseEntity])`, `CategoriesModule`, and `ProjectsModule` (only to provide `ProjectsService` to the facade implementation — NOT to the expenses service). The expenses service receives only the facade.

## Consequences & Trade-offs

### Benefits
- **Module autonomy** — the Expenses module can be developed, tested, and reasoned about without understanding the Projects module's internals. The facade is the contract, and the contract is small.
- **Refactoring resilience** — if the Projects module refactors its service or entity, only `ProjectsFacadeImpl` needs updating. The Expenses module is shielded.
- **Event-driven extensibility** — other modules can react to `ExpenseCreatedEvent` without the Expenses module knowing they exist. This enables features like budget tracking, notifications, or analytics without adding direct dependencies.
- **Pattern is deployable** — this is still deployed as a single monolith. But the boundaries are clear enough that splitting into microservices later (e.g., extracting Expenses as a separate service) would mean extracting the facade into an HTTP/gRPC client and the events into a message broker — the module code itself doesn't change.
- **Dependency direction is controlled** — the facade is a unidirectional dependency: Expenses -> Facade -> Projects. There is no reverse dependency.

### Drawbacks
- **Facade maintenance** — every capability the Expenses module needs from Projects must be explicitly added to the facade interface. This is good for clarity but requires discipline to keep the facade from becoming a "god object".
- **Indirection overhead** — an ownership check goes: ExpensesService -> Facade interface -> FacadeImpl -> ProjectsService. This is more hops than the direct call in the baseline architecture.
- **Event bus dependency** — introducing `@nestjs/cqrs` EventBus purely for one event may feel like over-engineering. A simpler alternative would be NestJS `EventEmitter2` or a direct method call.
- **No enforcement tooling** — nothing COMPILES to prevent someone from adding an `import { ProjectsService } from '...'` in the expenses module. This pattern relies on CODE REVIEW discipline and, ideally, tools like ESLint `import/no-restricted-paths` or Nx dependency tags.
- **Facade duplication** — if Projects needs data FROM Expenses in another scenario, we need a symmetrical `ExpensesFacade`. This pattern can lead to many facade interfaces over time.
- **Bounded context boundaries are subjective** — whether project ownership verification belongs in the Projects domain or could be in a shared "ownership" service is debatable. The facade pattern forces explicit ownership of that decision.
