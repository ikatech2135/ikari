@echo off
setlocal
cd /d "%~dp0"

where py >nul 2>nul
if not errorlevel 1 goto use_py
where python3 >nul 2>nul
if not errorlevel 1 goto use_python3
where python >nul 2>nul
if not errorlevel 1 goto use_python
echo No se encuentra Python 3. Instala Python 3 o define PANEL_PYTHON.
endlocal & exit /b 1

:use_py
py -3 panel_server.py
set "RESULT=%ERRORLEVEL%"
endlocal & exit /b %RESULT%

:use_python3
python3 panel_server.py
set "RESULT=%ERRORLEVEL%"
endlocal & exit /b %RESULT%

:use_python
python panel_server.py
set "RESULT=%ERRORLEVEL%"
endlocal & exit /b %RESULT%
