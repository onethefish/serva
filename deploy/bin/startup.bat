@echo off
rem serva backend startup script (non-Docker deployment, Windows).
rem Usage: bin\startup.bat [Spring Boot args...]
setlocal

set "APP_NAME=serva"
for %%I in ("%~dp0..") do set "BASE_DIR=%%~fI"
set "JAR_FILE=%BASE_DIR%\target\%APP_NAME%.jar"
set "CONF_DIR=%BASE_DIR%\conf"
set "LOGGING_CONFIG=%CONF_DIR%\logback-spring.xml"

if not exist "%JAR_FILE%" (
    echo ERROR: "%JAR_FILE%" not found. Run mvn -f backend/pom.xml clean package -DskipTests first.
    exit /b 1
)
if not defined JAVA_HOME (
    echo ERROR: JAVA_HOME is not set. JDK 21 or later is required.
    exit /b 1
)
if not exist "%JAVA_HOME%\bin\java.exe" (
    echo ERROR: "%JAVA_HOME%\bin\java.exe" not found. Check JAVA_HOME.
    exit /b 1
)

if not defined JAVA_OPT set "JAVA_OPT=-server -Xms512m -Xmx1024m -XX:MetaspaceSize=128m -XX:MaxMetaspaceSize=256m -Dfile.encoding=UTF-8 -Duser.timezone=Asia/Shanghai"
if not defined SERVA_LOG_PATH set "SERVA_LOG_PATH=%BASE_DIR%\logs"
if not defined SERVA_FILE_PATH set "SERVA_FILE_PATH=%BASE_DIR%\data\files"

if not exist "%SERVA_LOG_PATH%" mkdir "%SERVA_LOG_PATH%"
if not exist "%SERVA_FILE_PATH%" mkdir "%SERVA_FILE_PATH%"

rem Normalize paths for Spring config locations and logging.config
set "CONF_URL=%CONF_DIR:\=/%"
set "LOG_PATH_URL=%SERVA_LOG_PATH:\=/%"
set "LOGGING_CONFIG_OPT="
if exist "%LOGGING_CONFIG%" set LOGGING_CONFIG_OPT="--logging.config=file:%CONF_URL%/logback-spring.xml"

cd /d "%BASE_DIR%"
echo %APP_NAME% is starting (foreground, press Ctrl+C to stop)...
echo Log file: %LOG_PATH_URL%/%APP_NAME%.log
"%JAVA_HOME%\bin\java.exe" %JAVA_OPT% ^
    -XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath="%SERVA_LOG_PATH%\java_heapdump.hprof" ^
    -jar "%JAR_FILE%" ^
    "--spring.config.additional-location=optional:file:%CONF_URL%/" ^
    %LOGGING_CONFIG_OPT% ^
    %*
