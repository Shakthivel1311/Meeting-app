@echo off
echo ================================================
echo  UniMeet AI - Switch to Google Gemini (FREE!)
echo ================================================
echo.
echo Step 1: Get your FREE Gemini API key
echo        Visit: https://aistudio.google.com/app/apikey
echo        (No credit card required!)
echo.
echo Step 2: Copy your API key
echo.
echo Step 3: Paste it when prompted below
echo.
echo ================================================
echo.

set /p GEMINI_KEY="Enter your Gemini API key: "

if "%GEMINI_KEY%"=="" (
    echo ERROR: No API key provided!
    pause
    exit /b 1
)

echo.
echo Updating .env file...

(
echo # OpenAI API Key (currently out of credits - using Gemini instead^)
echo # OPENAI_API_KEY=your-openai-key-here
echo.
echo # Google Gemini API Key (FREE - no credit card required!^)
echo GEMINI_API_KEY=%GEMINI_KEY%
echo.
echo MONGODB_URI=mongodb://localhost:27017/unimeet-ai
echo PORT=8000
) > .env

echo.
echo ✅ Configuration updated!
echo.
echo Starting AI Service with Gemini...
echo.

python main_gemini.py

pause
