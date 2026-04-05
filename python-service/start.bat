@echo off
echo Starting CV Document Processing Service...
echo.

:: Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo Error: Python is not installed or not in PATH
    echo Please install Python 3.10 or higher
    exit /b 1
)

:: Check if virtual environment exists
if not exist "venv\Scripts\activate.bat" (
    echo Creating virtual environment...
    python -m venv venv
)

:: Activate virtual environment
call venv\Scripts\activate.bat

:: Install dependencies
echo Installing dependencies...
pip install -q -r requirements.txt

:: Start the service
echo.
echo Starting FastAPI server on port 8000...
echo API docs available at: http://localhost:8000/docs
echo.

python main.py

:: Deactivate on exit
call venv\Scripts\deactivate.bat
