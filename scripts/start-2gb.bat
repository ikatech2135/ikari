@echo off
setlocal
cd /d "%~dp0.."
if "%SERVER_JAR%"=="" set "SERVER_JAR=paper.jar"
if not exist eula.txt exit /b 1
powershell -NoProfile -ExecutionPolicy Bypass -Command "$text=(Get-Content -Raw 'eula.txt') -replace \"`r\",\"\"; if(($text -split \"`n\") -notcontains 'eula=true'){exit 1}"
if errorlevel 1 exit /b 1
if not exist "%SERVER_JAR%" exit /b 1
java -Xms512M -Xmx2G -jar "%SERVER_JAR%" --nogui
set "RESULT=%ERRORLEVEL%"
endlocal & exit /b %RESULT%
