@echo off
setlocal
cd /d "%~dp0"

set "PROFILE_ARG=-Dspring-boot.run.profiles=local"
if /I "%~1"=="mysql" (
    set "PROFILE_ARG="
)

echo ==================================================
echo   VeloRide - Starting Backend & Frontend
echo ==================================================

REM Start Backend on port 8080 if not already listening
netstat -ano | findstr ":8080 " | findstr "LISTENING" >nul
if errorlevel 1 (
    echo [1/3] Starting Spring Boot Backend on http://localhost:8080 ...
    start "VeloRide Backend (:8080)" cmd /k "cd /d "%~dp0backend" && mvn spring-boot:run %PROFILE_ARG%"
) else (
    echo [1/3] Backend is already listening on port 8080.
)

REM Install frontend dependencies if missing
if not exist "%~dp0frontend\node_modules" (
    echo [2/3] Installing frontend dependencies...
    pushd "%~dp0frontend"
    call npm install
    popd
)

REM Start Frontend on port 5173 if not already listening
netstat -ano | findstr ":5173 " | findstr "LISTENING" >nul
if errorlevel 1 (
    echo [2/3] Starting Vite Frontend on http://localhost:5173 ...
    start "VeloRide Frontend (:5173)" cmd /k "cd /d "%~dp0frontend" && npm run dev"
) else (
    echo [2/3] Frontend is already listening on port 5173.
)

echo [3/3] Opening VeloRide Portals in your browser...
timeout /t 4 /nobreak >nul
start "" "http://localhost:5173/portals"

echo.
echo VeloRide is launching!
echo   - Portals:  http://localhost:5173/portals
echo   - Customer: http://localhost:5173/book
echo   - Driver:   http://localhost:5173/driver
echo   - Admin:    http://localhost:5173/admin
echo.
endlocal
