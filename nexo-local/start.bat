@echo off
setlocal
cd /d "%~dp0"
if "%SERVER_JAR%"=="" set "SERVER_JAR=paper.jar"

if not exist eula.txt (
  echo Read https://aka.ms/MinecraftEULA. If you agree, create eula.txt beside the JAR with this exact line: eula=true
  exit /b 1
)
powershell -NoProfile -ExecutionPolicy Bypass -Command "$text=(Get-Content -Raw 'eula.txt') -replace \"`r\",\"\"; if(($text -split \"`n\") -notcontains 'eula=true'){exit 1}"
if errorlevel 1 (
  echo Read https://aka.ms/MinecraftEULA. If you agree, edit eula.txt beside the JAR and leave this exact line: eula=true
  exit /b 1
)
if not exist "%SERVER_JAR%" (
  echo Missing %SERVER_JAR%. Set SERVER_JAR or place the official Paper JAR here.
  exit /b 1
)
where java >nul 2>nul
if errorlevel 1 (
  echo Java was not found in PATH. Install the version required by Minecraft and try again.
  exit /b 127
)
if "%JAVA_OPTS%"=="" set "JAVA_OPTS=-Xms2G -Xmx4G"
echo Starting %SERVER_JAR% with Java options: %JAVA_OPTS%
java %JAVA_OPTS% -jar "%SERVER_JAR%" --nogui
set "RESULT=%ERRORLEVEL%"
endlocal & exit /b %RESULT%
