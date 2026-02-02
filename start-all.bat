@echo off
echo ====================================
echo   UniMeet AI - Complete Startup
echo ====================================
echo.

echo [1/6] Checking Node.js...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js not found! Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)
echo ✅ Node.js installed

echo.
echo [2/6] Checking Python...
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Python not found! Please install Python 3.8+ from https://python.org/
    pause
    exit /b 1
)
echo ✅ Python installed

echo.
echo [3/6] Checking MongoDB...
tasklist /FI "IMAGENAME eq mongod.exe" 2>NUL | find /I /N "mongod.exe">NUL
if %errorlevel% neq 0 (
    echo ⚠️  MongoDB not running. Please start MongoDB first.
    echo    You can start it with: net start MongoDB
    pause
)
echo ✅ MongoDB is running

echo.
echo [4/6] Starting Backend Server...
start "UniMeet Backend" cmd /k "cd backend && npm run dev"
timeout /t 3 /nobreak >nul
echo ✅ Backend started on http://localhost:5000

echo.
echo [5/6] Starting Frontend Server...
start "UniMeet Frontend" cmd /k "cd frontend && npm run dev"
timeout /t 3 /nobreak >nul
echo ✅ Frontend started on http://localhost:5173

echo.
echo [6/6] Starting AI Service...
start "UniMeet AI Service" cmd /k "cd ai-service && python main.py"
timeout /t 3 /nobreak >nul
echo ✅ AI Service started on http://localhost:8000

echo.
echo ====================================
echo   All Services Started Successfully!
echo ====================================
echo.
echo 📱 Frontend:  http://localhost:5173
echo 🔧 Backend:   http://localhost:5000
echo 🤖 AI Service: http://localhost:8000
echo 📊 AI Docs:   http://localhost:8000/docs
echo.
echo Press any key to open the application...
pause >nul
start http://localhost:5173
