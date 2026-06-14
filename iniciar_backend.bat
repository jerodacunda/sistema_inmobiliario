@echo off
TITLE Sistema Inmobiliario - Backend

echo ==========================================
echo           BROKERS INMOBILIARIO
echo ==========================================
echo.

cd /d "%~dp0backend"

REM ── Buscar Python 3.12 (compatible con todas las dependencias) ──────────────
set PYTHON_EXE=

REM Intentar py launcher primero (instalado con Python en Windows)
py -3.12 --version >nul 2>&1
if not errorlevel 1 (
    set PYTHON_EXE=py -3.12
    goto :found_python
)

REM Intentar python3.12 directo
python3.12 --version >nul 2>&1
if not errorlevel 1 (
    set PYTHON_EXE=python3.12
    goto :found_python
)

REM Verificar version del python por defecto
for /f "tokens=2" %%v in ('python --version 2^>^&1') do set PY_VER=%%v
echo Version de Python detectada: %PY_VER%

REM Extraer major.minor
for /f "tokens=1,2 delims=." %%a in ("%PY_VER%") do (
    set PY_MAJOR=%%a
    set PY_MINOR=%%b
)

if "%PY_MAJOR%"=="3" if %PY_MINOR% LEQ 12 (
    set PYTHON_EXE=python
    goto :found_python
)

REM Python muy nuevo o no encontrado
echo.
echo ERROR: Se necesita Python 3.11 o 3.12.
echo.
echo Tu Python instalado es: %PY_VER%
echo Las dependencias del proyecto no soportan Python 3.13+ aun.
echo.
echo Solucion:
echo   1. Ir a https://www.python.org/downloads/release/python-3128/
echo   2. Descargar "Windows installer (64-bit)" de Python 3.12.8
echo   3. Instalarlo (puede convivir con tu Python actual)
echo   4. Volver a ejecutar este archivo
echo.
pause
exit /b 1

:found_python
echo Python encontrado: %PYTHON_EXE%

REM ── Crear entorno virtual si no existe ─────────────────────────────────────
if not exist "venv" (
    echo Creando entorno virtual por primera vez...
    %PYTHON_EXE% -m venv venv
    if errorlevel 1 (
        echo ERROR: No se pudo crear el entorno virtual.
        pause
        exit /b 1
    )
    echo Entorno virtual creado correctamente.
)

REM ── Activar entorno virtual ─────────────────────────────────────────────────
call venv\Scripts\activate.bat
if errorlevel 1 (
    echo ERROR: No se pudo activar el entorno virtual.
    echo Borra la carpeta "backend\venv" e intenta de nuevo.
    pause
    exit /b 1
)

REM ── Instalar/actualizar dependencias ───────────────────────────────────────
echo.
echo Verificando dependencias (puede tardar unos minutos la primera vez)...
pip install -r requirements.txt --quiet --disable-pip-version-check
if errorlevel 1 (
    echo.
    echo ERROR: Fallo la instalacion de dependencias.
    echo Revisa los mensajes de error arriba e intenta de nuevo.
    pause
    exit /b 1
)
echo Dependencias OK.

REM ── Iniciar servidor ────────────────────────────────────────────────────────
echo.
echo ==========================================
echo   Servidor iniciado correctamente
echo   Abri tu navegador en:
echo   http://localhost:8000/docs
echo ==========================================
echo.
echo   (Para cerrar el servidor, presiona Ctrl+C)
echo.

uvicorn main:app --host 0.0.0.0 --port 8000 --reload

pause
