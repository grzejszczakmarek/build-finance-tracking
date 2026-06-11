# Local Development Setup Guide

Complete step-by-step guide to set up the Finance Tracker locally.

---

## Prerequisites

### System Requirements
- **OS**: Windows, macOS, or Linux
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher
- **PostgreSQL**: v12 or higher **OR** a [Supabase](https://supabase.com) project
- **Git**: v2.30 or higher

### Installation Verification

```bash
# Check Node.js version
node --version    # Should be v18.0.0+

# Check npm version
npm --version     # Should be v9.0.0+

# Check PostgreSQL version
psql --version    # Should be 12+

# Check Git version
git --version     # Should be 2.30+
```

---

## Step 1: Clone the Repository

```bash
git clone https://github.com/your-repo/build-finance-tracking.git
cd build-finance-tracking
```

---

## Step 2: Install Dependencies

### Install All Workspace Dependencies

```bash
# Install root and workspace dependencies
npm install
```

This will install dependencies for both backend and frontend.

### Verify Installation

```bash
# Check installed packages
npm list --depth=0

# You should see both workspaces:
# - build-finance-tracking-backend
# - build-finance-tracking-frontend
```

---

## Step 3: Setup PostgreSQL Database

### Option A â€” Local PostgreSQL (Recommended for first run)

#### Create PostgreSQL User (if not exists)

```bash
# Open PostgreSQL CLI
psql -U postgres

# Create user
CREATE USER budget_user WITH PASSWORD 'budget_password';
ALTER ROLE budget_user WITH CREATEDB;
\q
```

### Create Database

```bash
# Create database with owner
createdb -O budget_user budget_manager_dev

# Or from psql
psql -U postgres
CREATE DATABASE budget_manager_dev OWNER budget_user;
\q
```

### Verify Connection

```bash
psql -U budget_user -d budget_manager_dev -h localhost

# If successful, you'll see the psql prompt
budget_manager_dev=>
\q
```

---

### Option B â€” Supabase (No local PostgreSQL required)

1. Create a project at https://supabase.com
2. Go to **Project Settings â†’ Database â†’ Connection string** and copy the URI
3. In `apps/backend/.env`, replace the database section with:
```env
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@db.xxxxx.supabase.co:6543/postgres
DB_SSL=true
DB_SSL_IGNORE_UNAUTHORIZED=true
```
4. The individual `DB_HOST`, `DB_PORT`, etc. can be commented out â€” `DATABASE_URL` takes priority
5. Continue to Step 4 (you only need migrations, not database creation)

---

## Step 4: Configure Backend Environment

### Create .env File

```bash
cd apps/backend

# Copy example to .env
cp .env.example .env

# Or manually create:
cat > .env << EOF
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=budget_user
DB_PASSWORD=budget_password
DB_NAME=budget_manager_dev

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRY=24h
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-this-too
JWT_REFRESH_EXPIRY=7d

# Application
NODE_ENV=development
PORT=3000
API_URL=http://localhost:3000

# CORS
CORS_ORIGIN=http://localhost:4200
EOF
```

### Verify .env File

```bash
# Check that .env exists and has values
cat .env

# Should display all environment variables
```

---

## Step 5: Run Database Migrations

### Run Migrations

```bash
cd apps/backend

# Run all pending migrations
npm run migration:run
```

**Expected Output:**
```
âś“ Migration CreateUsersTable1704000000001 has been executed successfully.
âś“ Migration CreateProjectsTable1704000000002 has been executed successfully.
âś“ Migration CreateBudgetsTable1704000000003 has been executed successfully.
âś“ Migration CreateBudgetCategoriesTable1704000000004 has been executed successfully.
âś“ Migration CreateExpensesTable1704000000005 has been executed successfully.
âś“ Migration CreateEventsTable1704000000006 has been executed successfully.
âś“ Migration CreateProjectSummariesTable1704000000007 has been executed successfully.
```

### Verify Database Schema

```bash
# Connect to database
psql -U budget_user -d budget_manager_dev

# List tables
\dt

# You should see:
# - events
# - expenses
# - projects
# - project_summaries
# - users

\q
```

---

## Step 6: Seed Demo Data

### Run Seed Script

```bash
cd apps/backend

npm run seed
```

**Expected Output:**
```
đźŚ± Starting seed...
âś… Demo user created
âś… Demo project created
âś… Demo budget created
âś… Demo budget categories created
âś… Demo expenses created
đźŽ‰ Seeding completed successfully!
```

### Verify Seed Data

```bash
# Connect to database
psql -U budget_user -d budget_manager_dev

# Check users
SELECT id, email, username FROM users;

# Check projects
SELECT id, name, status FROM projects;

# Check expenses
SELECT amount, description FROM expenses;

\q
```

---

## Step 7: Start Backend Server

### Start in Development Mode

```bash
cd apps/backend

npm run start:dev
```

**Expected Output:**
```
[Nest] 12345 - 06/08/2024, 10:30:00 AM LOG [NestFactory] Starting Nest application...
[Nest] 12345 - 06/08/2024, 10:30:00 AM LOG [InstanceLoader] AppModule dependencies initialized +500ms
...
[Nest] 12345 - 06/08/2024, 10:30:02 AM LOG [NestApplication] Nest application successfully started +1500ms
```

### Verify Backend is Running

```bash
# In another terminal, test the API
curl http://localhost:3000/api/docs

# Or open in browser: http://localhost:3000/api/docs
```

---

## Step 8: Test Backend Authentication

### Register New User

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "username": "testuser",
    "password": "Test@123456",
    "fullName": "Test User"
  }'

# Expected response:
# {
#   "success": true,
#   "data": {
#     "accessToken": "eyJhbGc...",
#     "refreshToken": "eyJhbGc...",
#     "user": {...}
#   }
# }
```

### Login with Demo User

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "demo@example.com",
    "password": "Demo@123456"
  }'
```

---

## Step 9: Setup Frontend Configuration

### Create Frontend Environment

```bash
cd apps/frontend

# Check if environment files exist
ls -la src/environments/

# They should already be created by the generation process
```

### Verify API URL

```bash
# Check environment.ts
cat src/environments/environment.ts

# Should have:
# apiUrl: 'http://localhost:3000/api'
```

---

## Step 10: Start Frontend Server

### In New Terminal

```bash
cd apps/frontend

npm start
```

**Expected Output:**
```
âś” Compiled successfully.
âś” Built successfully.

âś” Development server running on: http://localhost:4200/
```

### Access Frontend

Open browser and navigate to: **http://localhost:4200**

---

## Step 11: Test Full Application

### Login to Application

1. Go to http://localhost:4200
2. Click "Login"
3. Enter credentials:
   - Email: `demo@example.com`
   - Password: `Demo@123456`
4. Click "Sign In"

### Verify Features

- âś… Dashboard displays
- âś… Projects list shows demo project
- âś… Can view project details
- âś… Can see project details
- âś… Can view expenses

---

## Terminal Setup (Optional)

### Run Both Servers Simultaneously

**Windows (Command Prompt):**
```bash
# Terminal 1
cd apps/backend && npm run start:dev

# Terminal 2
cd apps/frontend && npm start
```

**macOS/Linux (Bash):**
```bash
# Run both in background
cd apps/backend && npm run start:dev &
cd apps/frontend && npm start
```

**Using npm Workspaces:**
```bash
# From root directory (doesn't work perfectly due to npm limitations)
npm run dev
```

---

## API Documentation

### Swagger UI

Once backend is running, visit:
**http://localhost:3000/api/docs**

Features:
- Browse all endpoints
- View request/response schemas
- Try endpoints with "Try it out" button
- Copy curl commands

### Example: Get Projects

1. Go to http://localhost:3000/api/docs
2. Find "GET /api/projects"
3. Click "Try it out"
4. Click "Execute"
5. View response

---

## Common Issues & Solutions

### Issue: Port Already in Use

**Error:**
```
Error: listen EADDRINUSE :::3000
```

**Solution:**
```bash
# Find process using port
lsof -i :3000          # macOS/Linux
netstat -ano | grep 3000  # Windows

# Kill process
kill -9 <PID>          # macOS/Linux
taskkill /PID <PID> /F # Windows

# Or change port in .env
# PORT=3001
```

### Issue: Database Connection Failed

**Error:**
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```

**Solution:**
```bash
# Check PostgreSQL is running
psql -U postgres -c "SELECT 1"

# Check connection string in .env
cat apps/backend/.env

# Test connection
psql -U budget_user -d budget_manager_dev -h localhost
```

### Issue: Supabase SSL / Connection Timeout

**Error:**
```
Error: self-signed certificate in certificate chain
```
or
```
Error: connect ETIMEDOUT
```

**Solution:**
```bash
# Make sure DATABASE_URL uses port 6543 (connection pooler), not 5432 (direct)
# In .env set:
DB_SSL=true
DB_SSL_IGNORE_UNAUTHORIZED=true

# Verify your Supabase project is not paused (check dashboard)
# If using the connection pooler, ensure IPv4 is enabled in Supabase settings
```

### Issue: Migration Failed

**Error:**
```
Error: Migration not found
```

**Solution:**
```bash
# Check migrations exist
ls apps/backend/src/database/migrations/

# Run migrations with verbose output
npm run migration:run -- --verbose

# Check migration status
npm run typeorm -- migration:show
```

### Issue: Seed Failed

**Error:**
```
Error: Connection to database failed
```

**Solution:**
```bash
# Verify migrations ran first
npm run migration:run

# Run seed with more info
DEBUG=* npm run seed

# Check database has tables
psql -U budget_user -d budget_manager_dev -c "\dt"
```

### Issue: Frontend Can't Reach Backend

**Error:**
```
ERROR in ng serve: ProjectError: Cannot find module '@angular/core'
```

**Solution:**
```bash
cd apps/frontend
npm install
npm start
```

---

## Switching Architectures

### Switch to Different Branch

```bash
# View available branches
git branch -a

# Switch to DDD
git checkout feature/arch-ddd
npm install

# Switch to CQRS
git checkout feature/arch-cqrs-eventsourcing
npm install

# Database is identical, no new migrations needed
npm run start:dev
```

---

## Database Reset

### Complete Reset â€” Local PostgreSQL

```bash
# Drop and recreate database
dropdb -U postgres budget_manager_dev
createdb -U budget_user budget_manager_dev

# Re-run migrations
npm run migration:run

# Re-seed data
npm run seed
```

### Complete Reset â€” Supabase

> Supabase projects don't support `dropdb`/`createdb`. Use SQL in the Supabase Dashboard SQL Editor instead:

1. Open Supabase Dashboard â†’ SQL Editor
2. Reset migrations tracking:
```sql
DELETE FROM migrations;
```
3. Re-run migrations from your terminal:
```bash
npm run migration:run
npm run seed
```

Alternatively, create a new Supabase project and update your `DATABASE_URL`.

### Just Clear Data

```bash
# Truncate all tables (keep schema)
psql -U budget_user -d budget_manager_dev << EOF
TRUNCATE TABLE events CASCADE;
TRUNCATE TABLE expenses CASCADE;
TRUNCATE TABLE projects CASCADE;
TRUNCATE TABLE project_summaries CASCADE;
TRUNCATE TABLE users CASCADE;
EOF

# Re-seed
npm run seed
```

---

## Code Quality

### Run Linting

```bash
cd apps/backend
npm run lint
```

### Format Code

```bash
cd apps/backend
npm run format
```

---

## Testing

### Unit Tests

```bash
cd apps/backend
npm run test
```

### Test Coverage

```bash
cd apps/backend
npm run test:cov
```

### Watch Mode

```bash
cd apps/backend
npm run test:watch
```

---

## Production Build

### Build Backend

```bash
cd apps/backend
npm run build

# Output in ./dist
```

### Build Frontend

```bash
cd apps/frontend
npm run build

# Output in ./dist
```

---

## Environment Checklist

Before starting development, verify:

- âś… Node.js v18+ installed
- âś… npm v9+ installed
- âś… PostgreSQL v12+ running **OR** Supabase DATABASE_URL configured
- âś… Dependencies installed (`npm install`)
- âś… `.env` configured in `apps/backend/`
- âś… Database created
- âś… Migrations executed
- âś… Demo data seeded
- âś… Backend runs on http://localhost:3000
- âś… Frontend runs on http://localhost:4200
- âś… Can login with demo@example.com / Demo@123456

---

## Getting Help

### Check Logs

**Backend:**
```bash
# Check for errors in terminal output
# Look for [ERROR], [WARN], or stack traces
```

**Frontend:**
```bash
# Check browser console (F12)
# Look for red errors
```

**Database:**
```bash
# Connect and check tables
psql -U budget_user -d budget_manager_dev
```

### Documentation

- See `README.md` for quick start
- See `ARCHITECTURE.md` for architecture details
- See `DATABASE.md` for schema reference
- See API docs at `http://localhost:3000/api/docs`

---

**You're all set! Happy coding! đźš€**

Next: See README.md for quick reference and ARCHITECTURE.md for pattern comparison.
