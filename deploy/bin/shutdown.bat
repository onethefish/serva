@echo off
rem serva backend shutdown script (non-Docker deployment, Windows).
rem Usage: bin\shutdown.bat
setlocal

set "APP_NAME=serva"
for %%I in ("%~dp0..") do set "BASE_DIR=%%~fI"
set "JAR_FILE=%BASE_DIR%\target\%APP_NAME%.jar"

if not defined JAVA_HOME (
    echo ERROR: JAVA_HOME is not set. JDK 21 or later is required.
    exit /b 1
)
if not exist "%JAVA_HOME%\bin\jps.exe" (
    echo ERROR: "%JAVA_HOME%\bin\jps.exe" not found. Check JAVA_HOME.
    exit /b 1
)

set "PATH=%JAVA_HOME%\bin;%PATH%"

echo Stopping %APP_NAME% ...
set "FOUND="
for /f "tokens=1" %%i in ('jps -lm ^| findstr /I /L /C:"%JAR_FILE%"') do (
    taskkill /F /PID %%i >nul 2>&1
    if not errorlevel 1 (
        echo Stopped PID %%i
        set "FOUND=1"
    )
)
if not defined FOUND echo %APP_NAME% is not running
endlocal
