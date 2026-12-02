@echo off
setlocal
cd /d "%~dp0.."
if "%SERVER_JAR%"=="" set "SERVER_JAR=paper.jar"
if not exist eula.txt (
  echo Read https://aka.ms/MinecraftEULA and accept it manually in eula.txt first.
  exit /b 1
)
powershell -NoProfile -ExecutionPolicy Bypass -Command "$text=(Get-Content -Raw 'eula.txt') -replace \"`r\",\"\"; if(($text -split \"`n\") -notcontains 'eula=true'){exit 1}"
if errorlevel 1 (
  echo Read https://aka.ms/MinecraftEULA and accept it manually in eula.txt first.
  exit /b 1
)
if not exist "%SERVER_JAR%" (
  echo Missing %SERVER_JAR%. Download the file for your game version and loader, or set SERVER_JAR.
  exit /b 1
)
java -Xms4G -Xmx16G -jar "%SERVER_JAR%" --nogui
set "RESULT=%ERRORLEVEL%"
endlocal & exit /b %RESULT%