@echo off
title Iniciador Maestro - AgroControl
chcp 65001 > nul
cd /d "%~dp0"

echo ===============================================================================
echo                🌾  INICIANDO ENTORNO COMPLETO DE AGROCONTROL  🌾
echo ===============================================================================
echo.

:: 1. VENTANA 1: Backend Django (Puerto 8000)
echo [1/4] Iniciando Backend Django (Puerto 8000)...
start "AgroControl - Backend (Django)" cmd /k "title AgroControl - Backend (Django) && cd /d "%~dp0" && "%~dp0venv\Scripts\python.exe" manage.py runserver 0.0.0.0:8000"

timeout /t 3 /nobreak > nul

:: 2. VENTANA 2: Frontend React / Vite (Puerto 5173)
echo [2/4] Iniciando Frontend React/Vite (Puerto 5173)...
start "AgroControl - Frontend (React)" cmd /k "title AgroControl - Frontend (React) && cd /d "%~dp0frontend" && npm run dev"

timeout /t 3 /nobreak > nul

:: 3. VENTANA 3: Túnel Ngrok Frontend (Dominio Fijo)
echo [3/4] Iniciando Túnel Ngrok para Frontend...
start "AgroControl - Túnel Frontend (Ngrok)" cmd /k "title AgroControl - Túnel Frontend (Ngrok) && ngrok http --url=founder-blazing-antihero.ngrok-free.dev 5173"

timeout /t 3 /nobreak > nul

:: 4. VENTANA 4: Túnel Ngrok Backend (Puerto 8000)
echo [4/4] Iniciando Túnel Ngrok para Backend API...
start "AgroControl - Túnel Backend (Ngrok)" cmd /k "title AgroControl - Túnel Backend (Ngrok) && ngrok http 8000"

timeout /t 3 /nobreak > nul

:: 5. Abrir el navegador automáticamente
echo [+] Abriendo navegador en http://localhost:5173...
start http://localhost:5173

echo.
echo ===============================================================================
echo     ✅  Todos los servicios fueron levantados en ventanas independientes.
echo ===============================================================================
timeout /t 3 /nobreak > nul

exit
