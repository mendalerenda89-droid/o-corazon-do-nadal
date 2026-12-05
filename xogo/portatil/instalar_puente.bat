@echo off
REM Instala lo que necesita el puente de enchufes (una sola vez)
REM Antes: instala Python 3 desde python.org marcando "Add Python to PATH"
py -m pip install --upgrade tapo==0.13.0 requests
if not exist "%~dp0enchufes.json" copy "%~dp0enchufes.ejemplo.json" "%~dp0enchufes.json"
echo.
echo Listo. Ahora abre enchufes.json con el Bloc de notas y pon tu cuenta de Tapo y las IP.
pause
