@echo off
setlocal
title AI Setup Atlas
pushd "%~dp0"
if errorlevel 1 goto directory_error

where node.exe >nul 2>nul
if errorlevel 1 goto missing_node
where npm.cmd >nul 2>nul
if errorlevel 1 goto missing_node
node -e "const [major,minor]=process.versions.node.split('.').map(Number);process.exit((major===22&&minor>=20)||major>=24?0:1)"
if errorlevel 1 goto old_node

if exist "node_modules\.package-lock.json" goto start_app
echo Installazione delle dipendenze. Al primo avvio serve una connessione Internet.
call npm.cmd ci
if errorlevel 1 goto failed

:start_app
echo Avvio di AI Setup Atlas...
echo Il browser si aprira quando l'app sara pronta.
echo Lascia aperta questa finestra mentre usi l'app. Premi Ctrl+C per arrestarla.
echo.
call npm.cmd start -- --open
if errorlevel 1 goto failed
popd
exit /b 0

:missing_node
echo Node.js e npm non sono disponibili. Installa Node.js 24 LTS e riapri questo file.
goto failed

:old_node
echo Versione Node.js non supportata. Usa Node.js 22.20+ oppure 24+.
goto failed

:directory_error
echo Impossibile aprire la cartella del progetto.
pause
exit /b 1

:failed
echo.
echo Avvio non riuscito. Leggi l'errore riportato sopra.
echo Se l'app e gia in esecuzione, chiudi la precedente finestra prima di riavviarla.
pause
popd
exit /b 1
