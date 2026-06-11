# Architecture Guide - Three Patterns Comparison

This project demonstrates three distinct backend architectural patterns, all implemented for the same Finance Tracker application. Each branch showcases different design approaches with identical API contracts and database schema.

## Overview

| Aspect | Layered | DDD | CQRS+ES |
|--------|---------|-----|---------|
| **Branch** | `feature/arch-layered` | `feature/arch-ddd` | `feature/arch-cqrs-eventsourcing` |
| **Complexity** | Low | Medium | High |
| **Best For** | CRUD apps, beginners | Complex domains | Event-driven, audit systems |
| **Scalability** | Good | Very Good | Excellent |
| **Learning Curve** | Easy | Medium | Steep |
| **Code Size** | ~2-3K LOC | ~4-5K LOC | ~5-7K LOC |
| **Testing** | Simple | Medium | Complex |
| **Time to Learn** | 1-2 days | 1-2 weeks | 2-4 weeks |

---

## Pattern 1: Layered Architecture

### Overview
Classic 3-layer separation of concerns: Controllers â†’ Services â†’ Repositories â†’ Database

### Structure
```
src/
â”śâ”€â”€ auth/
â”‚   â”śâ”€â”€ auth.controller.ts         # HTTP endpoints
â”‚   â”śâ”€â”€ auth.service.ts            # Business logic
â”‚   â”śâ”€â”€ user.repository.ts         # Data access
â”‚   â””â”€â”€ dtos/
â”śâ”€â”€ projects/
â”‚   â”śâ”€â”€ projects.controller.ts
â”‚   â”śâ”€â”€ projects.service.ts
â”‚   â”śâ”€â”€ projects.repository.ts
â”‚   â”śâ”€â”€ entities/
â”‚   â”‚   â””â”€â”€ project.entity.ts
â”‚   â””â”€â”€ dtos/
â”śâ”€â”€ common/
â”‚   â”śâ”€â”€ exceptions/
â”‚   â”śâ”€â”€ decorators/
â”‚   â””â”€â”€ guards/
â””â”€â”€ app.module.ts
```

### Key Concepts

**Controllers** - Handle HTTP requests/responses
```typescript
@Controller('projects')
export class ProjectsController {
  constructor(private service: ProjectsService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  async getAll(@GetUser() user) {
    return this.service.findUserProjects(user.id);
  }
}
```

**Services** - Implement business logic
```typescript
@Injectable()
export class ProjectsService {
  constructor(private repository: ProjectsRepository) {}

  async findUserProjects(userId: string) {
    return this.repository.find({ where: { userId } });
  }
}
```

**Repositories** - Manage database access
```typescript
@Injectable()
export class ProjectsRepository {
  constructor(
    @InjectRepository(ProjectEntity)
    private repo: Repository<ProjectEntity>,
  ) {}

  async find(options) {
    return this.repo.find(options);
  }
}
```

### Advantages
âś… **Simple & familiar** - Easy to understand and teach
âś… **Clear separation** - Each layer has single responsibility
âś… **Easy to test** - Can mock repositories and services
âś… **Quick to develop** - Straightforward to add new features
âś… **Good for teams** - Conventional structure

### Disadvantages
âťŚ **Service bloat** - Services can become too large
âťŚ **Weak boundaries** - Hard to enforce business rules
âťŚ **Shared DTOs** - Doesn't isolate domain models
âťŚ **Limited scalability** - Hard to extract microservices
âťŚ **No event history** - Difficult to audit changes

### Use Case
- âś… CRUD-heavy applications
- âś… Small to medium teams
- âś… Fast time-to-market
- âś… Monolithic applications
- âś… Simple business logic

### Testing Strategy
```typescript
describe('ProjectsService', () => {
  let service: ProjectsService;
  let mockRepository: jest.Mocked<ProjectsRepository>;

  beforeEach(() => {
    mockRepository = createMock<ProjectsRepository>();
    service = new ProjectsService(mockRepository);
  });

  it('should find user projects', async () => {
    mockRepository.find.mockResolvedValue([project]);
    const result = await service.findUserProjects('user-1');
    expect(result).toHaveLength(1);
    expect(mockRepository.find).toHaveBeenCalled();
  });
});
```

---

## Pattern 2: Domain-Driven Design (DDD)

### Overview
Business logic-centric architecture with bounded contexts, aggregates, and value objects

### Structure
```
src/modules/
â”śâ”€â”€ projects/                    # Bounded Context
â”‚   â”śâ”€â”€ domain/
â”‚   â”‚   â”śâ”€â”€ project.aggregate.ts        # Business rules
â”‚   â”‚   â”śâ”€â”€ project-status.vo.ts        # Value object
â”‚   â”‚   â”śâ”€â”€ project.repository.ts       # Interface
â”‚   â”‚   â””â”€â”€ project-created.event.ts    # Domain event
â”‚   â”śâ”€â”€ application/
â”‚   â”‚   â”śâ”€â”€ create-project.usecase.ts   # Use case
â”‚   â”‚   â”śâ”€â”€ project.app.service.ts      # Application service
â”‚   â”‚   â””â”€â”€ dtos/
â”‚   â”śâ”€â”€ infrastructure/
â”‚   â”‚   â”śâ”€â”€ typeorm-project.repo.ts     # Repository impl
â”‚   â”‚   â””â”€â”€ project.mapper.ts           # Domain â†” ORM
â”‚   â”śâ”€â”€ presentation/
â”‚   â”‚   â”śâ”€â”€ projects.controller.ts      # HTTP endpoints
â”‚   â”‚   â””â”€â”€ dtos/
â”‚   â””â”€â”€ projects.module.ts
â”śâ”€â”€ shared/
â”‚   â”śâ”€â”€ domain/
â”‚   â”‚   â”śâ”€â”€ aggregate-root.ts
â”‚   â”‚   â”śâ”€â”€ value-object.ts
â”‚   â”‚   â””â”€â”€ event.interface.ts
â”‚   â””â”€â”€ application/
â”‚       â”śâ”€â”€ application-service.ts
â”‚       â””â”€â”€ event-bus.ts
â””â”€â”€ app.module.ts
```

### Key Concepts

**Aggregates** - Consistent business units
```typescript
export class Project extends AggregateRoot {
  private id: ProjectId;
  private name: ProjectName;
  private status: ProjectStatus;
  private expenses: Money[] = [];

  static create(command: CreateProjectCommand): Project {
    const project = new Project(command);
    project.addEvent(new ProjectCreatedEvent(project.id));
    return project;
  }

  updateStatus(newStatus: ProjectStatus): void {
    if (!this.canTransitionTo(newStatus)) {
      throw new InvalidProjectStatusException(newStatus);
    }
    this.status = newStatus;
    this.addEvent(new ProjectUpdatedEvent(this.id, this.status));
  }
}
```

**Value Objects** - Encapsulate domain values
```typescript
export class ProjectStatus extends ValueObject {
  static readonly PLANNING = new ProjectStatus('planning');
  static readonly IN_PROGRESS = new ProjectStatus('in_progress');
  static readonly COMPLETED = new ProjectStatus('completed');

  private constructor(private readonly value: string) {
    if (!['planning', 'in_progress', 'completed'].includes(value)) {
      throw new InvalidProjectStatusException(value);
    }
  }
}
```

**Repositories** - Persist aggregates
```typescript
export interface ProjectRepository {
  save(project: Project): Promise<void>;
  findById(id: ProjectId): Promise<Project | null>;
  delete(id: ProjectId): Promise<void>;
}

@Injectable()
export class TypeOrmProjectRepository implements ProjectRepository {
  constructor(
    @InjectRepository(ProjectEntity)
    private repo: Repository<ProjectEntity>,
  ) {}

  async save(project: Project): Promise<void> {
    const entity = ProjectMapper.toPersistence(project);
    await this.repo.save(entity);
  }
}
```

**Use Cases** - Application logic
```typescript
@Injectable()
export class CreateProjectUseCase {
  constructor(
    private projectRepository: ProjectRepository,
    private eventBus: EventBus,
  ) {}

  async execute(command: CreateProjectCommand): Promise<ProjectResponseDto> {
    const project = Project.create(command);
    await this.projectRepository.save(project);
    
    // Publish domain events
    for (const event of project.getDomainEvents()) {
      await this.eventBus.publish(event);
    }

    return ProjectMapper.toResponse(project);
  }
}
```

### Advantages
âś… **Domain-focused** - Business logic protected in aggregates
âś… **Clear boundaries** - Bounded contexts define module structure
âś… **Testable** - Pure domain logic easily unit tested
âś… **Microservices-ready** - Can extract contexts as services
âś… **Self-documenting** - Code reflects business language
âś… **Flexible** - Easy to modify business rules

### Disadvantages
âťŚ **More complex** - Requires understanding of DDD concepts
âťŚ **Boilerplate code** - More files and structure needed
âťŚ **Steeper learning curve** - Not for beginners
âťŚ **Overkill for CRUD** - Over-engineered for simple apps
âťŚ **Team knowledge** - Requires DDD expertise

### Use Case
- âś… Complex business domains
- âś… Large applications with clear domains
- âś… Multi-tenant systems
- âś… Enterprise applications
- âś… Future microservices architecture

### Testing Strategy
```typescript
describe('Project Aggregate', () => {
  it('should create project with valid status', () => {
    const command = new CreateProjectCommand('House Reno', 'user-1');
    const project = Project.create(command);
    
    expect(project.status).toBe(ProjectStatus.PLANNING);
    expect(project.getDomainEvents()).toHaveLength(1);
    expect(project.getDomainEvents()[0]).toBeInstanceOf(ProjectCreatedEvent);
  });

  it('should reject invalid status transition', () => {
    const project = Project.create(/* ... */);
    
    expect(() => {
      project.updateStatus(ProjectStatus.COMPLETED); // Skip in_progress
    }).toThrow(InvalidProjectStatusException);
  });
});
```

---

## Pattern 3: CQRS + Event Sourcing

### Overview
Command Query Responsibility Segregation (write vs read optimization) with Event Sourcing (event-driven state)

### Structure
```
src/modules/
â”śâ”€â”€ projects/                          # Feature
â”‚   â”śâ”€â”€ commands/
â”‚   â”‚   â”śâ”€â”€ create-project.command.ts
â”‚   â”‚   â”śâ”€â”€ create-project.handler.ts  # Write operation
â”‚   â”‚   â”śâ”€â”€ update-project.command.ts
â”‚   â”‚   â””â”€â”€ update-project.handler.ts
â”‚   â”śâ”€â”€ queries/
â”‚   â”‚   â”śâ”€â”€ get-project.query.ts
â”‚   â”‚   â”śâ”€â”€ get-project.handler.ts     # Read operation
â”‚   â”‚   â””â”€â”€ get-all-projects.handler.ts
â”‚   â”śâ”€â”€ aggregates/
â”‚   â”‚   â””â”€â”€ project.aggregate.ts       # Event sourced
â”‚   â”śâ”€â”€ events/
â”‚   â”‚   â”śâ”€â”€ project-created.event.ts
â”‚   â”‚   â”śâ”€â”€ project.event-handler.ts   # Event subscribers
â”‚   â”‚   â””â”€â”€ project.saga.ts            # Complex workflows
â”‚   â”śâ”€â”€ projections/
â”‚   â”‚   â”śâ”€â”€ project.projection.ts      # Read model
â”‚   â”‚   â””â”€â”€ project-summary.projection.ts
â”‚   â””â”€â”€ projects.module.ts
â”śâ”€â”€ shared/
â”‚   â”śâ”€â”€ cqrs/
â”‚   â”‚   â”śâ”€â”€ command-bus.ts
â”‚   â”‚   â”śâ”€â”€ query-bus.ts
â”‚   â”‚   â”śâ”€â”€ command.handler.ts
â”‚   â”‚   â””â”€â”€ query.handler.ts
â”‚   â”śâ”€â”€ event-store/
â”‚   â”‚   â”śâ”€â”€ event.repository.ts
â”‚   â”‚   â””â”€â”€ event.store.ts
â”‚   â””â”€â”€ projections/
â”‚       â”śâ”€â”€ projection.handler.ts
â”‚       â””â”€â”€ projection-manager.ts
â””â”€â”€ app.module.ts
```

### Key Concepts

**Commands** - Write operations
```typescript
export class CreateProjectCommand {
  constructor(
    readonly projectId: string,
    readonly userId: string,
    readonly name: string,
    readonly description: string,
  ) {}
}

@CommandHandler(CreateProjectCommand)
export class CreateProjectHandler implements ICommandHandler {
  constructor(
    private eventStore: EventStore,
    private eventBus: EventBus,
  ) {}

  async execute(command: CreateProjectCommand): Promise<void> {
    const aggregate = Project.create(command);
    
    // Save all uncommitted events
    await this.eventStore.saveEvents(
      command.projectId,
      aggregate.getUncommittedEvents(),
    );
    
    // Publish for projections and side effects
    this.eventBus.publish(aggregate.getUncommittedEvents());
  }
}
```

**Queries** - Read operations
```typescript
export class GetProjectQuery {
  constructor(readonly projectId: string) {}
}

@QueryHandler(GetProjectQuery)
export class GetProjectHandler implements IQueryHandler {
  constructor(private projection: ProjectProjection) {}

  async execute(query: GetProjectQuery): Promise<ProjectReadModel> {
    return this.projection.findById(query.projectId);
  }
}
```

**Events** - State changes
```typescript
export class ProjectCreatedEvent implements IDomainEvent {
  constructor(
    readonly aggregateId: string,
    readonly name: string,
    readonly userId: string,
    readonly timestamp: Date = new Date(),
  ) {}

  static fromPayload(payload: any): ProjectCreatedEvent {
    return new ProjectCreatedEvent(
      payload.aggregateId,
      payload.name,
      payload.userId,
      new Date(payload.timestamp),
    );
  }
}
```

**Event Sourcing** - Rebuilding state
```typescript
export class Project {
  private id: string;
  private name: string;
  private status: string;

  static createFromEvents(events: IDomainEvent[]): Project {
    const project = new Project();
    
    events.forEach(event => {
      if (event instanceof ProjectCreatedEvent) {
        project.id = event.aggregateId;
        project.name = event.name;
        project.status = 'planning';
      } else if (event instanceof ProjectUpdatedEvent) {
        project.name = event.name;
        project.status = event.status;
      }
    });
    
    return project;
  }
}
```

**Projections** - Optimized read models
```typescript
@Injectable()
export class ProjectProjection {
  constructor(
    @InjectRepository(ProjectEntity)
    private projectRepo: Repository<ProjectEntity>,
  ) {}

  async handleProjectCreated(event: ProjectCreatedEvent): Promise<void> {
    // Update read model
    await this.projectRepo.save({
      id: event.aggregateId,
      name: event.name,
      status: 'planning',
    });
  }

  async findById(projectId: string): Promise<ProjectReadModel> {
    return this.projectRepo.findOne({ where: { id: projectId } });
  }
}
```

### Advantages
âś… **Audit trail** - Complete event history of all changes
âś… **Read optimization** - Separate read models for performance
âś… **Scalability** - Independent command and query scaling
âś… **Temporal queries** - Can query state at any point in time
âś… **Event-driven** - Natural fit for reactive systems
âś… **Replay capability** - Rebuild state from events
âś… **Debugging** - Easy to trace state changes

### Disadvantages
âťŚ **High complexity** - Most complex to understand
âťŚ **Debugging harder** - Requires understanding event flow
âťŚ **Eventual consistency** - Projections eventually consistent
âťŚ **Storage overhead** - Stores all events forever
âťŚ **Learning curve** - Steep, requires CQRS expertise
âťŚ **Operational cost** - More infrastructure needed

### Use Case
- âś… Systems requiring full audit trail
- âś… Highly scalable systems
- âś… Event-driven architectures
- âś… Complex workflows and sagas
- âś… Financial/legal compliance systems
- âś… Real-time systems

### Testing Strategy
```typescript
describe('CreateProjectHandler', () => {
  it('should save events and publish them', async () => {
    const command = new CreateProjectCommand(
      'proj-1', 'user-1', 'House', 'Renovation'
    );
    
    await handler.execute(command);
    
    expect(eventStore.saveEvents).toHaveBeenCalled();
    expect(eventBus.publish).toHaveBeenCalled();
    expect(eventBus.publish.mock.calls[0][0]).toHaveLength(1);
    expect(eventBus.publish.mock.calls[0][0][0])
      .toBeInstanceOf(ProjectCreatedEvent);
  });
});

describe('ProjectProjection', () => {
  it('should update read model on ProjectCreatedEvent', async () => {
    const event = new ProjectCreatedEvent('proj-1', 'House', 'user-1');
    await projection.handleProjectCreated(event);
    
    const result = await projection.findById('proj-1');
    expect(result.name).toBe('House');
    expect(result.status).toBe('planning');
  });
});
```

---

## Comparing the Three Patterns

### Development Speed
- **Layered**: Days - Quick to prototype
- **DDD**: Weeks - Medium setup time
- **CQRS+ES**: Weeks - More infrastructure

### Code Complexity
- **Layered**: ~2-3K LOC - Simple
- **DDD**: ~4-5K LOC - Medium
- **CQRS+ES**: ~5-7K LOC - Complex

### When to Use Each

| Scenario | Recommended |
|----------|-------------|
| Startup MVP | Layered |
| Growing business | Layered â†’ DDD |
| Complex domains | DDD |
| Financial systems | CQRS+ES |
| High-scale SaaS | DDD or CQRS+ES |
| Real-time systems | CQRS+ES |
| Simple CRUD app | Layered |
| Microservices | DDD or CQRS+ES |
| Learning architecture | Layered |

### Migration Path
```
Layered Architecture
    â†“ (as complexity grows)
Domain-Driven Design
    â†“ (if audit/events needed)
CQRS + Event Sourcing
```

---

## Same API Contract

All three architectures expose the same REST API endpoints and responses:

```typescript
// All return this format:
{
  "success": true,
  "data": { /* entity */ },
  "meta": { "timestamp": "2024-06-08T10:30:00Z" }
}
```

**Endpoints** (identical across all architectures):
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/projects`
- `POST /api/projects`
- `GET /api/projects/:id`
- `PUT /api/projects/:id`
- `DELETE /api/projects/:id`
- ``
- ``
- `POST /api/projects/:id/expenses`
- `GET /api/projects/:id/expenses`
- ... and more

The frontend works with all three architectures - just switch branches!

---

## Database Schema

**Same for all architectures:**
- users
- projects
- expenses
- events (CQRS-only, optional for other patterns)
- project_summaries (CQRS-only, optional for other patterns)

---

## Error Handling

**Centralized across all architectures:**
```typescript
// Consistent error codes
export enum ErrorCode {
  AUTH_INVALID_CREDENTIALS = 'AUTH_001',
  PROJECT_NOT_FOUND = 'PROJECT_001',
  BUDGET_EXCEEDS_TOTAL = 'BUDGET_002',
  // ... more
}

// Consistent error response
{
  "success": false,
  "error": {
    "code": "PROJECT_001",
    "message": "Project not found",
    "statusCode": 404,
    "timestamp": "2024-06-08T10:30:00Z",
    "details": { "projectId": "abc-123" }
  }
}
```

---

## How to Switch Branches

```bash
# View all branches
git branch -a

# Switch to layered architecture
git checkout feature/arch-layered
npm install
npm run migration:run
npm run seed
npm run start:dev

# Switch to DDD
git checkout feature/arch-ddd
npm install
# No new migrations needed (same DB)
npm run start:dev

# Switch to CQRS
git checkout feature/arch-cqrs-eventsourcing
npm install
npm run start:dev
```

The frontend doesn't need changes - it works with all three!

---

## Key Takeaways

1. **All three work** - Each correctly implements the same functionality
2. **Trade-offs** - No silver bullet, choose based on needs
3. **Start simple** - Begin with Layered, evolve as needed
4. **Learn progressively** - Each pattern builds on knowledge
5. **Same API** - Frontend agnostic to backend architecture
6. **Production ready** - All are production-quality code

---

## Resources

- **Layered Architecture**: Classic, well-documented pattern
- **DDD**: Read "Domain-Driven Design" by Eric Evans
- **CQRS+ES**: Read "Building Event-Driven Microservices" by Adam Bellemare
- **NestJS Docs**: https://docs.nestjs.com
- **TypeORM Docs**: https://typeorm.io

---

**Choose your pattern based on your needs, not on hype!**
