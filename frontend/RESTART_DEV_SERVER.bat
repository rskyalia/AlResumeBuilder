@echo off
echo ============================================
echo Restarting Next.js Development Server
echo ============================================
echo.

echo [1/3] Stopping existing Node processes...
taskkill /F /IM node.exe 2>nul
if errorlevel 1 (
    echo No Node processes found to kill.
) else (
    echo Node processes stopped.
)
echo.

echo [2/3] Clearing Next.js cache...
if exist ".next" (
    rmdir /s /q ".next"
    echo .next folder deleted.
) else (
    echo No .next folder to delete.
)
echo.

echo [3/3] Starting development server...
echo.
echo ============================================
echo Server will start at: http://localhost:3000
echo Loker page at: http://localhost:3000/dashboard/loker
echo ============================================
echo.

npm run dev
