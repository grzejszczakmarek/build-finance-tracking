# Quick Start Guide - Budget Manager Frontend

## Installation

### Automatic Installation

**Windows:**
```cmd
cd apps\frontend
install.bat
```

**Mac/Linux:**
```bash
cd apps/frontend
chmod +x install.sh
./install.sh
```

### Manual Installation

```bash
cd apps/frontend
npm install
```

## Starting Development

```bash
npm start
```

The application will open at `http://localhost:4200`

## First Time Setup

1. **Backend must be running** on `http://localhost:3000`
   - The API URL is configured in `src/environments/environment.ts`
   - Update if your backend runs on a different port

2. **Create a test account**:
   - Go to `http://localhost:4200/auth/register`
   - Fill in the form and create your account
   - You'll be logged in automatically

3. **Start using the app**:
   - Create your first project from the Projects page
   - Create budgets within projects
   - Track expenses

## Build for Production

```bash
npm run build:prod
```

Output will be in `dist/frontend/`

## Project Structure

```
src/
├── app/                  # Root app component
├── auth/                 # Login & Register pages
├── modules/
│   ├── dashboard/       # Dashboard page
│   └── projects/        # Projects management
├── shared/
│   ├── models/          # TypeScript interfaces
│   ├── services/        # API services
│   ├── guards/          # Route guards
│   └── interceptors/    # HTTP interceptors
└── environments/        # Environment configs
```

## Common Tasks

### Add a new feature component

```bash
ng generate component modules/my-feature
```

### Add a new service

```bash
ng generate service shared/services/my-service
```

### Run tests

```bash
npm test
```

### Check for errors

```bash
ng build
```

## Configuration

### API URL

Edit `src/environments/environment.ts` to change the API endpoint:

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/api'  // Change this
};
```

For production, also update `src/environments/environment.prod.ts`:

```typescript
export const environment = {
  production: true,
  apiUrl: 'https://your-production-api.com/api'
};
```

## Troubleshooting

### "Port 4200 already in use"
```bash
ng serve --port 4300
```

### "Cannot GET / errors"
Ensure:
1. Frontend is running: `npm start`
2. Backend is running: `npm start` in backend directory
3. API URL is correct in environment.ts

### "Login not working"
1. Check browser console for errors
2. Ensure backend is running
3. Verify API URL in environment.ts
4. Check backend logs

### "node_modules issues"
```bash
rm -rf node_modules package-lock.json
npm install
npm start
```

## Available npm Scripts

```bash
npm start           # Start dev server (port 4200)
npm run build       # Build for development
npm run build:prod  # Build for production
npm test            # Run unit tests
npm run watch       # Watch mode build
```

## Editor Setup

### VS Code Extensions (Recommended)

- Angular Language Service
- SCSS IntelliSense
- Prettier - Code formatter
- ESLint
- Thunder Client (for API testing)

### Settings (`.vscode/settings.json`)

```json
{
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.formatOnSave": true,
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  }
}
```

## Deployment

### Vercel

1. Connect GitHub repository
2. Set build command: `npm run build:prod`
3. Set output directory: `dist/frontend`

### AWS S3 + CloudFront

```bash
npm run build:prod
aws s3 sync dist/frontend/ s3://your-bucket/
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
CMD ["nginx", "-g", "daemon off;"]
```

Build and run:
```bash
docker build -t budget-manager-frontend .
docker run -p 80:80 budget-manager-frontend
```

## Getting Help

- Check the [README.md](./README.md) for detailed documentation
- Review [GENERATION_SUMMARY.md](./GENERATION_SUMMARY.md) for architecture overview
- Check Angular docs: https://angular.io/docs
- Check RxJS docs: https://rxjs.dev/

## Next Steps

1. ✅ Install dependencies
2. ✅ Start development server
3. ⬜ Create a backend account
4. ⬜ Create first project
5. ⬜ Create budgets and track expenses

---

Happy coding! 🚀
