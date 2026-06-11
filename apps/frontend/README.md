# Finance Tracker Frontend

A modern, production-ready Angular 17+ frontend application for the Finance Tracker application. Built with standalone components, reactive forms, and a clean, responsive design.

## Features

- **Authentication**
  - User login and registration
  - JWT token management
  - Automatic token refresh
  - Route protection with auth guards
  
- **Dashboard**
  - Overview of projects and expenses
  - Quick statistics
  - Recent projects list
  
- **Project Management**
  - Create, read, update, and delete projects
  - View all projects in a table format
  - Project descriptions
  
- **Responsive Design**
  - Mobile-first approach
  - Works on all screen sizes
  - Touch-friendly interface
  
- **Type Safety**
  - Full TypeScript support
  - Strict mode enabled
  - Type-safe HTTP calls
  
- **Error Handling**
  - User-friendly error messages
  - Automatic token refresh on 401 errors
  - Graceful error states

## Project Structure

```
src/
â”śâ”€â”€ app.component.ts/html/scss      # Root component with navbar
â”śâ”€â”€ app.config.ts                   # Angular configuration
â”śâ”€â”€ app.routes.ts                   # Route configuration
â”śâ”€â”€ main.ts                         # Application bootstrap
â”śâ”€â”€ styles.scss                     # Global styles
â”śâ”€â”€ environments/
â”‚   â”śâ”€â”€ environment.ts              # Development environment
â”‚   â””â”€â”€ environment.prod.ts         # Production environment
â”śâ”€â”€ shared/
â”‚   â”śâ”€â”€ models/                     # TypeScript interfaces
â”‚   â”‚   â”śâ”€â”€ user.model.ts
â”‚   â”‚   â”śâ”€â”€ project.model.ts
â”‚   â”‚   â”śâ”€â”€ budget.model.ts
â”‚   â”‚   â”śâ”€â”€ expense.model.ts
â”‚   â”‚   â””â”€â”€ index.ts
â”‚   â”śâ”€â”€ services/
â”‚   â”‚   â”śâ”€â”€ api.service.ts          # Base HTTP service
â”‚   â”‚   â”śâ”€â”€ auth.service.ts         # Authentication
â”‚   â”‚   â”śâ”€â”€ project.service.ts      # Projects API
â”‚   â”‚   â”śâ”€â”€ budget.service.ts       # Budgets API
â”‚   â”‚   â””â”€â”€ expense.service.ts      # Expenses API
â”‚   â”śâ”€â”€ interceptors/
â”‚   â”‚   â””â”€â”€ auth.interceptor.ts     # JWT token injection
â”‚   â””â”€â”€ guards/
â”‚       â””â”€â”€ auth.guard.ts           # Route protection
â”śâ”€â”€ auth/
â”‚   â”śâ”€â”€ login/
â”‚   â”‚   â”śâ”€â”€ login.component.ts/html/scss
â”‚   â”śâ”€â”€ register/
â”‚   â”‚   â”śâ”€â”€ register.component.ts/html/scss
â”‚   â””â”€â”€ auth.routes.ts
â””â”€â”€ modules/
    â”śâ”€â”€ dashboard/
    â”‚   â”śâ”€â”€ dashboard.component.ts/html/scss
    â”śâ”€â”€ projects/
    â”‚   â”śâ”€â”€ project-list.component.ts/html
    â”‚   â”śâ”€â”€ project-form.component.ts/html/scss
    â”‚   â””â”€â”€ projects.routes.ts
```

## Installation

### Prerequisites

- Node.js 18+ 
- npm 9+ or yarn
- Angular CLI 17+

### Setup

1. Install dependencies:
```bash
npm install
```

2. Configure the API URL in `src/environments/environment.ts`:
```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/api'
};
```

3. Start the development server:
```bash
npm start
```

The application will be available at `http://localhost:4200`

## Development

### Running the application

Development server with hot reload:
```bash
npm start
```

### Building for production

```bash
npm run build:prod
```

Output will be in `dist/frontend/`

### Running tests

```bash
npm test
```

## Configuration

### Environment Variables

- **Development**: `src/environments/environment.ts`
- **Production**: `src/environments/environment.prod.ts`

Key configuration:
```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/api'  // Backend API URL
};
```

### Standalone Components

This application uses Angular 17+ standalone components. Each component is self-contained with its own dependencies declared inline:

```typescript
@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent { }
```

### Services

#### AuthService

Handles authentication and token management:
- `login(credentials: LoginRequest)` - User login
- `register(data: RegisterRequest)` - User registration
- `logout()` - Clear tokens and user data
- `refreshToken()` - Refresh JWT token
- Properties: `currentUser$`, `token$`, `isAuthenticated`

#### ProjectService

Manages project HTTP calls:
- `getProjects()` - Get all projects
- `getProject(id)` - Get single project
- `createProject(data)` - Create new project
- `updateProject(id, data)` - Update project
- `deleteProject(id)` - Delete project

Manages budget HTTP calls:
- `getBudgets(projectId)` - Get project budgets
- `getBudget(projectId, budgetId)` - Get single budget
- `createBudget(data)` - Create budget
- `updateBudget(projectId, budgetId, data)` - Update budget
- `deleteBudget(projectId, budgetId)` - Delete budget

#### ExpenseService

Manages expense HTTP calls:
- `getExpenses(projectId, budgetId?)` - Get expenses
- `getExpense(projectId, expenseId)` - Get single expense
- `createExpense(data)` - Create expense
- `updateExpense(projectId, expenseId, data)` - Update expense
- `deleteExpense(projectId, expenseId)` - Delete expense

### Authentication Flow

1. User logs in with email and password
2. Backend returns JWT token and user info
3. Token stored in localStorage
4. AuthInterceptor adds token to all HTTP requests
5. If 401 response, AuthInterceptor attempts token refresh
6. On failed refresh or explicit logout, user is redirected to login

### Type Definitions

All API models are defined in `src/shared/models/`:

```typescript
// User
export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

// Project
export interface Project {
  id: string;
  name: string;
  description?: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

// Budget
export interface Budget {
  id: string;
  projectId: string;
  name: string;
  limit: number;
  spent: number;
  currency: string;
  startDate: string;
  endDate: string;
  createdAt: string;
  updatedAt: string;
}

// Expense
export interface Expense {
  id: string;
  budgetId: string;
  projectId: string;
  description: string;
  amount: number;
  category: string;
  date: string;
  createdAt: string;
  updatedAt: string;
}
```

## Styling

The application uses SCSS with a consistent design system:

- **Colors**: 
  - Primary: `#667eea` (Purple)
  - Secondary: `#2c3e50` (Dark Blue)
  - Success: `#27ae60` (Green)
  - Warning: `#f39c12` (Orange)
  - Danger: `#e74c3c` (Red)
  
- **Spacing**: 8px base unit (0.5rem = 4px, 1rem = 8px, etc.)
- **Breakpoints**: Mobile-first, main breakpoint at 768px

### Responsive Design

All components are fully responsive:
- Mobile (< 768px): Single column, vertical navigation
- Tablet (768px - 1024px): Optimized for medium screens
- Desktop (> 1024px): Full multi-column layout

## Error Handling

The application includes comprehensive error handling:

1. **HTTP Errors**: ApiService intercepts and formats errors
2. **Authentication Errors**: AuthService handles 401 responses
3. **User Feedback**: Error messages displayed in UI
4. **Graceful Degradation**: App continues functioning on service errors

## Form Validation

All forms use reactive forms with validation:

```typescript
form = this.fb.group({
  email: ['', [Validators.required, Validators.email]],
  password: ['', [Validators.required, Validators.minLength(6)]]
});
```

Validation is shown on submission or field touch.

## Security

- **JWT Tokens**: Stored securely in localStorage
- **HTTPS**: Use environment.prod.ts for production URLs
- **CORS**: Configured on backend
- **XSS Protection**: Angular's built-in sanitization
- **CSRF Protection**: XSRF interceptor configured in app.config.ts

## Performance Optimizations

- Standalone components for better tree-shaking
- Lazy loading of feature modules
- OnPush change detection (where applicable)
- Unsubscribe patterns using async pipe
- Efficient HTTP request batching

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Deployment

### Vercel

```bash
npm run build:prod
# Deploy dist/frontend/ folder
```

### Docker

```dockerfile
FROM node:18-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build:prod

FROM nginx:alpine
COPY --from=build /app/dist/frontend /usr/share/nginx/html
EXPOSE 80
```

### AWS S3 + CloudFront

```bash
npm run build:prod
aws s3 sync dist/frontend/ s3://your-bucket/
```

## Troubleshooting

### Port 4200 already in use
```bash
ng serve --port 4300
```

### CORS errors
Ensure backend is configured with correct CORS headers:
```
Access-Control-Allow-Origin: http://localhost:4200
```

### Authentication issues
1. Check token is being stored in localStorage
2. Verify AuthInterceptor is registered
3. Check backend API URL in environment.ts

### Build errors
```bash
rm -rf node_modules dist
npm install
npm run build:prod
```

## Contributing

1. Create a feature branch
2. Make your changes
3. Submit a pull request

## License

MIT

## Support

For issues and questions, please create an issue in the repository.
