# Database Schema Documentation

## Overview

The Finance Tracker application uses PostgreSQL 12+ with TypeORM as the ORM. All three architectural patterns (Layered, DDD, CQRS+ES) share the same database schema for compatibility.

The event store table (`events`) is created during migration but only actively used in the CQRS branch. Other branches ignore it.

---

## Database Initialization

### 1. Create Database

```bash
createdb budget_manager_dev
```

Or with custom credentials:
```bash
createdb -U postgres -h localhost budget_manager_dev
```

### 2. Run Migrations

```bash
npm run migration:run --workspace=apps/backend
```

This will execute all migrations in order:
1. Create users table
2. Create projects table
3. Create expenses table
4. Create events table

### 3. Seed Demo Data

```bash
npm run seed --workspace=apps/backend
```

Creates demo user and sample project with expenses.

---

## Tables Reference

### 1. Users Table

Stores authentication and user profile information.

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  username VARCHAR(100) UNIQUE NOT NULL,
  passwordHash VARCHAR(255) NOT NULL,
  fullName VARCHAR(255),
  role VARCHAR(50) DEFAULT '"'"'user'"'"',
  isActive BOOLEAN DEFAULT true,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Columns:**
- `id`: Primary key, auto-generated UUID
- `email`: User'"'"'s email (unique)
- `username`: Login username (unique)
- `passwordHash`: Bcrypt hashed password
- `fullName`: User'"'"'s display name
- `role`: User role (user, admin)
- `isActive`: Account status
- `createdAt`: Record creation time
- `updatedAt`: Last modification time

**Indexes:**
- PRIMARY KEY on `id`
- UNIQUE constraint on `email`
- UNIQUE constraint on `username`

**Relationships:**
- One-to-many with `projects` (one user, many projects)

---

### 2. Projects Table

Stores construction project information.

```sql
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  userId UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  location VARCHAR(255),
  startDate DATE,
  endDate DATE,
  status VARCHAR(50) DEFAULT '"'"'planning'"'"',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_projects_userId ON projects(userId);
```

**Columns:**
- `id`: Primary key, auto-generated UUID
- `userId`: Foreign key to users
- `name`: Project name
- `description`: Project description
- `location`: Project location
- `startDate`: Expected start date
- `endDate`: Expected end date
- `status`: Current status (planning, in_progress, completed)
- `createdAt`: Record creation time
- `updatedAt`: Last modification time

**Indexes:**
- PRIMARY KEY on `id`
- INDEX on `userId` (for user project queries)

**Foreign Keys:**
- `userId` references `users.id` ON DELETE CASCADE

**Relationships:**
- Many-to-one with `users`
- One-to-many with `expenses`

---

### 3. Expenses Table

Stores individual expense records.

```sql
CREATE TABLE expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  projectId UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  category VARCHAR(100),
  amount DECIMAL(15, 2) NOT NULL,
  description TEXT,
  date DATE NOT NULL,
  vendor VARCHAR(255),
  receiptUrl VARCHAR(512),
  status VARCHAR(50) DEFAULT '"'"'recorded'"'"',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_expenses_projectId_date ON expenses(projectId, date);
```

**Columns:**
- `id`: Primary key, auto-generated UUID
- `projectId`: Foreign key to projects
- `category`: Optional free-text category (Materials, Labor, etc.)
- `amount`: Expense amount
- `description`: Expense description
- `date`: Date of expense
- `vendor`: Vendor name
- `receiptUrl`: URL to receipt
- `status`: Status (recorded, verified, disputed)
- `createdAt`: Record creation time
- `updatedAt`: Last modification time

**Status Values:**
- `recorded`: Initial state, not verified
- `verified`: Reviewed and confirmed
- `disputed`: Under question

**Indexes:**
- PRIMARY KEY on `id`
- COMPOSITE INDEX on `(projectId, date)` - for expense queries by project and date

**Foreign Keys:**
- `projectId` references `projects.id` ON DELETE CASCADE

**Relationships:**
- Many-to-one with `projects`

---

### 4. Events Table (CQRS Only)

Event sourcing store for the CQRS pattern. Not used in Layered or DDD patterns.

```sql
CREATE TABLE events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  eventType VARCHAR(255) NOT NULL,
  aggregateId UUID NOT NULL,
  aggregateType VARCHAR(100) NOT NULL,
  payload JSONB NOT NULL,
  metadata JSONB,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  version INT NOT NULL,
  UNIQUE(aggregateId, version)
);

CREATE INDEX idx_events_aggregateId ON events(aggregateId);
```

**Columns:**
- `id`: Primary key, auto-generated UUID
- `eventType`: Type of event (ProjectCreated, ProjectUpdated, etc.)
- `aggregateId`: ID of the aggregate (project, expense, etc.)
- `aggregateType`: Type of aggregate (Project, Expense)
- `payload`: Event data as JSONB
- `metadata`: Additional metadata as JSONB
- `timestamp`: When event occurred
- `version`: Event version for this aggregate (1, 2, 3, ...)

**Constraints:**
- UNIQUE(aggregateId, version): Ensure consistent versioning

**Indexes:**
- PRIMARY KEY on `id`
- INDEX on `aggregateId` - for event retrieval

**Example Event:**
```json
{
  "id": "evt-123",
  "eventType": "ProjectCreatedEvent",
  "aggregateId": "proj-456",
  "aggregateType": "Project",
  "payload": {
    "name": "House Renovation",
    "description": "Main house renovation",
    "userId": "user-789"
  },
  "metadata": {
    "userId": "user-789",
    "correlationId": "corr-123"
  },
  "timestamp": "2024-06-08T10:30:00Z",
  "version": 1
}
```

---

## Data Type Specifications

### Numeric Types
```
DECIMAL(15, 2)
- Max value: 999,999,999.99
- Min value: -999,999,999.99
- 2 decimal places for currency
```

### String Types
```
VARCHAR(n) - Fixed max length
- email: 255
- username: 100
- category: 100
- eventType: 255
- aggregateType: 100
- vendor: 255
- receiptUrl: 512
```

### UUID Type
```
UUID - 36 characters, universally unique
- Used for all IDs
- Auto-generated with gen_random_uuid()
```

### Date/Time Types
```
DATE - Date only (YYYY-MM-DD)
TIMESTAMP - Date and time with timezone
```

### JSON Type
```
JSONB - Binary JSON
- Used in events table for payload storage
- Queryable and indexable
```

---

## Relationships Diagram

```
Users (1) ──── (M) Projects

Projects (1) ──── (M) Expenses

Events (Event Sourcing)
├─ Many events per aggregate
└─ Immutable event log
```

---

## Indexes for Performance

Already created during migration:
- `idx_projects_userId` - User project queries
- `idx_expenses_projectId_date` - Expense filtering
- `idx_events_aggregateId` - Event store lookups

---

## Backup & Restore

### Backup Database

```bash
# Full backup
pg_dump budget_manager_dev > budget_manager_dev.sql

# With compression
pg_dump -Fc budget_manager_dev > budget_manager_dev.dump
```

### Restore Database

```bash
# From SQL file
psql budget_manager_dev < budget_manager_dev.sql

# From dump file
pg_restore -d budget_manager_dev budget_manager_dev.dump
```

---

## Migration Management

### Generate Migration from Entities

```bash
npm run migration:generate --workspace=apps/backend -- src/database/migrations/AddNewColumn
```

### Run Migrations

```bash
npm run migration:run --workspace=apps/backend
```

### Revert Last Migration

```bash
npm run migration:revert --workspace=apps/backend
```

---

## Constraints & Validation

### Database Constraints
- NOT NULL: Required fields
- UNIQUE: Unique emails, usernames
- FOREIGN KEY: Referential integrity
- CHECK: Implicit through data types

### Application Validation (TypeORM DTOs)
- Email format validation
- Amount validation (positive, decimal)
- Date validation
- Status enum validation
- Length validation

---

## Security Considerations

1. **Passwords**: Bcrypt hashed, never stored plain text
2. **Sensitive Data**: Users table accessed only during auth
3. **Data Isolation**: User can only see own projects
4. **Timestamps**: Track when records were created/modified
5. **Soft Deletes**: Not used - hard deletes cascade
6. **Audit Trail**: Events table (CQRS) provides full audit

---

## Notes

- All UUIDs are generated at application level
- Timestamps use server timezone
- Currency codes follow ISO 4217 standard (USD, EUR, GBP)
- Status values are enums in application layer
- Events table is append-only, never updated or deleted

---

**For questions about the schema, refer to ARCHITECTURE.md for pattern-specific details.**