@echo off
setlocal
cd /d "%~dp0"
if "%SERVER_JAR%"=="" set "SERVER_JAR=paper.jar"

if not exist eula.txt (
  echo Read https://aka.ms/MinecraftEULA and create eula.txt with eula=true only after accepting it.
  exit /b 1
)
powershell -NoProfile -ExecutionPolicy Bypass -Command "$text=(Get-Content -Raw 'eula.txt') -replace \"`r\",\"\"; if(($text -split \"`n\") -notcontains 'eula=true'){exit 1}"
if errorlevel 1 (
  echo Read https://aka.ms/MinecraftEULA and accept it in eula.txt before starting.
  exit /b 1
)
if not exist "%SERVER_JAR%" (
  echo Missing %SERVER_JAR%. Set SERVER_JAR or place the official Paper JAR here.
  exit /b 1
)
if "%JAVA_OPTS%"=="" set "JAVA_OPTS=-Xms2G -Xmx4G"
java %JAVA_OPTS% -jar "%SERVER_JAR%" --nogui
set "RESULT=%ERRORLEVEL%"
endlocal & exit /b %RESULT%