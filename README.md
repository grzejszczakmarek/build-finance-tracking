# Home Construction Finance Tracker

A finance tracking application for managing construction project expenses, built with NestJS and Angular.

## Quick Start

### Prerequisites
- Node.js 18+ and npm 9+
- PostgreSQL 12+ running locally **OR** a Supabase project

### Installation

**Option A — Local PostgreSQL:**
```bash
createdb budget_manager_dev
```

**Option B — Supabase (no local DB needed):**
1. Create a project at https://supabase.com
2. Go to Project Settings → Database → Connection string (URI)
3. Copy the `postgresql://...` connection string
4. In `apps/backend/.env`, set:
```env
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@db.xxxxx.supabase.co:6543/postgres
DB_SSL=true
DB_SSL_IGNORE_UNAUTHORIZED=true
```

Then continue with the steps below.

4. **Run migrations:**
```bash
npm run migration:run --workspace=apps/backend
```

5. **Seed demo data:**
```bash
npm run seed --workspace=apps/backend
```

6. **Start backend (dev mode):**
```bash
npm run backend:dev
```

Backend runs on `http://localhost:3000`
API docs: `http://localhost:3000/api/docs`

## Project Structure

```
apps/
├── backend/              # NestJS backend (3 architecture branches)
│   ├── src/
│   │   ├── auth/         # Authentication module
│   │   ├── projects/     # Projects management
│   │   ├── expenses/     # Expense tracking
│   │   ├── common/       # Shared infrastructure
│   │   ├── database/     # Migrations & seeds
│   │   └── main.ts
│   └── ...
└── frontend/             # Angular frontend (single app for all backends)
    ├── src/app/
    │   ├── auth/         # Login, register pages
    │   ├── modules/      # Feature modules
    │   └── shared/       # Services, models, interceptors
    └── ...
```

## Architecture Branches

### Main Branch
- Stable, working baseline
- Both frontend and backend infrastructure

### feature/arch-layered
Simple 3-layer architecture: Controllers → Services → Repositories → Database
- Best for: CRUD-heavy applications, beginners
- Complexity: Low
- Learning curve: Easy

### feature/arch-ddd  
Domain-Driven Design with bounded contexts, aggregates, value objects
- Best for: Complex business domains
- Complexity: Medium
- Learning curve: Medium

### feature/arch-cqrs-eventsourcing
CQRS + Event Sourcing with command/query separation
- Best for: Event-driven, audit-heavy systems
- Complexity: High
- Learning curve: Steep

## API Documentation

Swagger docs available at: `http://localhost:3000/api/docs`

### Demo Credentials
- Email: `demo@example.com`
- Password: `Demo@123456`

### Core Endpoints

**Authentication**
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login and get JWT
- `POST /api/auth/refresh` - Refresh token
- `GET /api/auth/profile` - Get current user

**Projects**
- `GET /api/projects` - List user's projects
- `POST /api/projects` - Create project
- `GET /api/projects/:id` - Get project details
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project

**Expenses**
- `GET /api/projects/:id/expenses` - List expenses
- `POST /api/projects/:id/expenses` - Record expense
- `GET /api/projects/:id/expenses/:expenseId` - Get expense
- `PUT /api/projects/:id/expenses/:expenseId` - Update expense
- `DELETE /api/projects/:id/expenses/:expenseId` - Delete expense

## Database Schema

### Users Table
- id (UUID)
- email (unique)
- username (unique)
- passwordHash
- fullName
- role
- isActive
- createdAt, updatedAt

### Projects Table
- id (UUID)
- userId (FK to users)
- name
- description
- location
- startDate, endDate
- status (planning|in_progress|completed)
- createdAt, updatedAt

### Expenses Table
- id (UUID)
- projectId (FK)
- category
- amount
- description
- date
- vendor
- receiptUrl
- status (recorded|verified|disputed)
- createdAt, updatedAt

### Events Table (CQRS only)
- id (UUID)
- eventType
- aggregateId
- aggregateType
- payload (JSON)
- metadata (JSON)
- timestamp
- version
- Unique constraint: (aggregateId, version)

## Testing

### Unit Tests
```bash
npm run test --workspace=apps/backend
```

### Test Coverage
```bash
npm run test:cov --workspace=apps/backend
```

### Watch Mode
```bash
npm run test:watch --workspace=apps/backend
```

## Development Commands

### Backend
```bash
npm run backend:dev        # Start dev server with hot reload
npm run backend:build      # Build for production
npm run backend:test       # Run tests
npm run backend:seed       # Seed demo data
```

### Database
```bash
npm run migration:generate --workspace=apps/backend    # Generate migration from entities
npm run migration:run --workspace=apps/backend         # Run pending migrations
npm run migration:revert --workspace=apps/backend      # Revert last migration
```

### Code Quality
```bash
npm run lint --workspace=apps/backend    # Lint code
npm run format --workspace=apps/backend  # Format code
```

## Environment Variables

Create `.env` file in `apps/backend/`:

```
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=budget_manager_dev

JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRY=24h
JWT_REFRESH_SECRET=your-refresh-secret-key
JWT_REFRESH_EXPIRY=7d

NODE_ENV=development
PORT=3000
API_URL=http://localhost:3000
CORS_ORIGIN=http://localhost:4200
```

## Architecture Documentation

See `/docs` folder for detailed architecture guides:
- `ARCHITECTURE.md` - Comparison of all 3 patterns
- `DATABASE.md` - Schema documentation
- `SETUP.md` - Detailed setup instructions
- `architecture/` - Pattern-specific guides

## Demo Project

When seeded, the database includes:
- **User:** demo@example.com / Demo@123456
- **Project:** Modern House Renovation (in_progress)
- **Expenses:** 7 sample expenses (~$62,000 total)

## Key Features

✅ **JWT Authentication** with Bearer tokens and refresh capability
✅ **Swagger/OpenAPI** documentation with try-it-out UI
✅ **Centralized Error Handling** with typed error codes
✅ **Request/Response Format** - Consistent across all endpoints
✅ **Input Validation** - Class validators on DTOs
✅ **Security** - CORS, Helmet protection
✅ **Multi-tenant** - User-isolated data
✅ **Comprehensive Tests** - Unit & integration tests
✅ **Production Ready** - Clean code, error handling, logging

## Contributing

When working on feature branches:
1. Keep API contract identical across architectures
2. Maintain same database schema
3. Use same DTOs and error codes
4. Test with Swagger docs
5. Ensure seed data works

## License

MIT

---

**Next Steps:**
- [ ] Install dependencies: `npm install`
- [ ] Configure PostgreSQL and .env
- [ ] Run migrations: `npm run migration:run --workspace=apps/backend`
- [ ] Seed data: `npm run seed --workspace=apps/backend`
- [ ] Start backend: `npm run backend:dev`
- [ ] Visit docs: `http://localhost:3000/api/docs`