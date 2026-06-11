@echo off
REM Budget Manager Frontend - Installation Script for Windows
REM This script sets up the Angular frontend application

echo ================================
echo Budget Manager Frontend Setup
echo ================================
echo.

REM Check Node.js version
echo Checking Node.js...
node -v >nul 2>&1
if errorlevel 1 (
    echo ✗ Node.js not found. Please install Node.js 18+ from https://nodejs.org/
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('node -v') do set node_version=%%i
echo ✓ Node.js %node_version% found

REM Check npm version
echo Checking npm...
npm -v >nul 2>&1
if errorlevel 1 (
    echo ✗ npm not found
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('npm -v') do set npm_version=%%i
echo ✓ npm %npm_version% found

echo.
echo Installing dependencies...
call npm install

echo.
echo ================================
echo ✓ Installation Complete!
echo ================================
echo.
echo Next steps:
echo 1. Ensure backend is running on http://localhost:3000
echo 2. Start the dev server: npm start
echo 3. Open http://localhost:4200 in your browser
echo.
echo Available commands:
echo   npm start          - Start development server
echo   npm run build      - Build for development
echo   npm run build:prod - Build for production
echo   npm test           - Run tests
echo.
pause
