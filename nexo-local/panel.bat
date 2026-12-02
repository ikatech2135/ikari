@echo off
setlocal
cd /d "%~dp0"

where py >nul 2>nul
if not errorlevel 1 (
  py -3 panel_server.py
  set "RESULT=%ERRORLEVEL%"
  endlocal & exit /b %RESULT%
)

where python3 >nul 2>nul
if not errorlevel 1 (
  python3 panel_server.py
  set "RESULT=%ERRORLEVEL%"
  endlocal & exit /b %RESULT%
)

where python >nul 2>nul
if not errorlevel 1 (
  python panel_server.py
  set "RESULT=%ERRORLEVEL%"
  endlocal & exit /b %RESULT%
)

echo No se encuentra Python 3. Instala Python 3 o define PANEL_PYTHON.
endlocal & exit /b 1