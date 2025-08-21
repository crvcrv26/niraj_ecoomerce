@echo off
echo ========================================
echo   Vedika Mini Mart - Setup Script
echo ========================================
echo.

echo Checking for Node.js...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)
echo Node.js found ✓
echo.

echo Installing dependencies...
npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install dependencies
    pause
    exit /b 1
)
echo Dependencies installed ✓
echo.

echo Adding sample data (without images)...
npm run sample-data
if %errorlevel% neq 0 (
    echo ERROR: Failed to add sample data
    pause
    exit /b 1
)
echo Sample data added ✓
echo.

echo ========================================
echo   Setup Complete!
echo ========================================
echo.
echo To start the application:
echo   1. Make sure MongoDB is running
echo   2. Run: npm start
echo   3. Open: http://localhost:3000
echo.
echo Admin Dashboard: http://localhost:3000/admin
echo Default credentials: admin / admin123
echo.
echo Note: Products are added without images.
echo Admin can add images later through the dashboard.
echo.
pause
