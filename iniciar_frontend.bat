@echo off
TITLE Sistema Inmobiliario - Frontend

echo ==========================================
echo           BROKERS INMOBILIARIO
echo          Frontend (interfaz web)
echo ==========================================
echo.
echo IMPORTANTE: El backend debe estar corriendo
echo en otra ventana antes de usar la interfaz.
echo.

REM Verificar Node.js
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js no esta instalado.
    echo Descargalo desde https://nodejs.org/ (version LTS^)
    echo.
    pause
    exit /b 1
)

echo Node.js encontrado:
node --version

cd /d "%~dp0frontend"

REM Instalar dependencias si no existen
if not exist "node_modules" (
    echo.
    echo Instalando dependencias por primera vez (puede tardar unos minutos^)...
    npm install
    if errorlevel 1 (
        echo.
        echo ERROR: Fallo la instalacion de dependencias.
        pause
        exit /b 1
    )
    echo Dependencias instaladas correctamente.
)

echo.
echo ==========================================
echo   Iniciando interfaz web...
echo   Abri tu navegador en:
echo   http://localhost:5173
echo ==========================================
echo.
echo   (Para cerrar, presiona Ctrl+C y luego S)
echo.

npm run dev -- --host

echo.
echo El servidor se detuvo.
pause
