@echo off
echo ====================================
echo   Installing AI Service Dependencies
echo ====================================
echo.

cd ai-service

echo [1/3] Installing Python packages...
pip install -r requirements.txt

if %errorlevel% neq 0 (
    echo.
    echo ❌ Failed to install Python packages!
    echo    Please check your Python installation and try again.
    pause
    exit /b 1
)

echo.
echo ✅ Python packages installed successfully!

echo.
echo [2/3] Downloading spaCy language model...
python -m spacy download en_core_web_sm

if %errorlevel% neq 0 (
    echo.
    echo ⚠️  Failed to download spaCy model (optional, AI service will still work)
)

echo.
echo [3/3] Testing installation...
python -c "import fastapi; import openai; print('✅ Core packages imported successfully')"

if %errorlevel% neq 0 (
    echo ❌ Import test failed!
    pause
    exit /b 1
)

echo.
echo ====================================
echo   Installation Complete!
echo ====================================
echo.
echo You can now start the AI service with: python main.py
echo Or simply run: run.bat
echo.
pause
