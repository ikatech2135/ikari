@echo off
setlocal
if "%SERVER_JAR%"=="" set "SERVER_JAR=paper.jar"
if exist "%~dp0%SERVER_JAR%" (
  cd /d "%~dp0"
) else if exist "%~dp0..\%SERVER_JAR%" (
  cd /d "%~dp0.."
) else if exist "%~dp0eula.txt" (
  cd /d "%~dp0"
) else if exist "%~dp0..\eula.txt" (
  cd /d "%~dp0.."
) else (
  cd /d "%~dp0"
)
if not exist eula.txt (
  echo Lee https://aka.ms/MinecraftEULA. Si estas de acuerdo, crea eula.txt junto al JAR con esta linea exacta: eula=true
  exit /b 1
)
powershell -NoProfile -ExecutionPolicy Bypass -Command "$text=(Get-Content -Raw 'eula.txt') -replace \"`r\",\"\"; if(($text -split \"`n\") -notcontains 'eula=true'){exit 1}"
if errorlevel 1 (
  echo Lee https://aka.ms/MinecraftEULA. Si estas de acuerdo, edita eula.txt junto al JAR y deja esta linea exacta: eula=true
  exit /b 1
)
if not exist "%SERVER_JAR%" (
  echo No existe %SERVER_JAR%. Descarga el archivo de tu version y loader, o define SERVER_JAR.
  exit /b 1
)
where java >nul 2>nul
if errorlevel 1 (
  echo No se encontro Java en PATH. Instala la version requerida por Minecraft y el loader.
  exit /b 127
)
echo Iniciando %SERVER_JAR% con heap maximo 16G
java -Xms4G -Xmx16G -jar "%SERVER_JAR%" --nogui
set "RESULT=%ERRORLEVEL%"
endlocal & exit /b %RESULT%