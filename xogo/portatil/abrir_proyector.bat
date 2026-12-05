@echo off
REM ============================================================
REM  O Corazon do Nadal - abre el PROYECTOR (sala 1)
REM  - Windows en modo "Extender" (Win+P) con el proyector por HDMI
REM  - Abre Chrome a pantalla completa en el proyector, con sonido
REM    automatico (no hace falta pulsar "Activar pantalla")
REM  - Si tu pantalla del portatil no mide 1920 de ancho, cambia
REM    ANCHO por su ancho (por ejemplo 1366 o 1536)
REM ============================================================
set ANCHO=1920
set URL=https://mendalerenda89-droid.github.io/o-corazon-do-nadal/xogo/pantalla.html?p=proyector

set CHROME=C:\Program Files\Google\Chrome\Application\chrome.exe
if not exist "%CHROME%" set CHROME=C:\Program Files (x86)\Google\Chrome\Application\chrome.exe
if not exist "%CHROME%" set CHROME=%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe

start "" "%CHROME%" --user-data-dir="%LOCALAPPDATA%\CorazonNadalProyector" --no-first-run --autoplay-policy=no-user-gesture-required --window-position=%ANCHO%,0 --kiosk "%URL%"
REM Para cerrar el proyector: haz clic en el y pulsa Alt+F4
