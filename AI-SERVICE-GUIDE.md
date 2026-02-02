# 🚀 AI Service Deployment Guide

## Prerequisites
- Python 3.8+ installed
- pip (Python package manager)
- OpenAI API key configured

## Quick Start

### 1. Install Dependencies
```bash
cd ai-service
pip install -r requirements.txt
```

### 2. Download NLP Model (Optional)
For advanced NLP features with spaCy:
```bash
python -m spacy download en_core_web_sm
```

### 3. Configure Environment
Make sure `.env` file exists with:
```
OPENAI_API_KEY=your-openai-api-key
MONGODB_URI=mongodb://localhost:27017/unimeet-ai
PORT=8000
```

### 4. Start the Service

**Windows:**
```bash
run.bat
```

**Linux/Mac:**
```bash
python main.py
```

Or using uvicorn directly:
```bash
uvicorn main:app --reload --port 8000
```

### 5. Verify Service
Open browser and navigate to:
- Health Check: http://localhost:8000/api/ai/health
- API Documentation: http://localhost:8000/docs (Swagger UI)

## Integration with Node.js Backend

The Node.js backend automatically connects to the Python AI service at `http://localhost:8000`.

### Available Endpoints

#### 1. **Speech-to-Text Transcription**
```
POST /api/ai/transcribe
Content-Type: multipart/form-data
Body: audio file
```

#### 2. **Generate Meeting Minutes**
```
POST /api/ai/generate-mom
Body: {
  "transcript": "...",
  "chat_messages": [...],
  "notes": "...",
  "participants": [...],
  "duration": 3600
}
```

#### 3. **Extract Decisions**
```
POST /api/ai/extract-decisions
Body: {
  "transcript": "...",
  "notes": "...",
  "participants": [...]
}
```

#### 4. **Extract Action Items**
```
POST /api/ai/extract-actions
Body: {
  "transcript": "...",
  "chat_messages": [...],
  "notes": "...",
  "participants": [...]
}
```

#### 5. **AI Action Recommendations**
```
POST /api/ai/recommend-actions
Body: {
  "meeting_transcript": "...",
  "meeting_context": "...",
  "participants": [...]
}
```

#### 6. **Analyze Meeting Insights**
```
POST /api/ai/analyze-insights
Body: {
  "meeting_history": [...],
  "time_period": "30days"
}
```

#### 7. **Detect Repeated Issues**
```
POST /api/ai/detect-repeated-issues
Body: {
  "meeting_history": [...]
}
```

## Using AI Features in the App

### From Meeting Details Page:
1. Navigate to a completed meeting
2. Click "AI Insights" button
3. Use the action buttons:
   - **Generate AI MoM**: Full meeting minutes with GPT-4
   - **Extract Decisions**: Key decisions with decision makers
   - **Extract Actions**: Automatically create action items
   - **Get Recommendations**: AI-suggested tasks with assignees

### From AI Insights Dashboard:
1. Navigate to "AI Insights" from sidebar
2. View meeting trends and patterns
3. See frequently discussed topics
4. Identify bottlenecks and recurring issues

## Architecture

```
┌─────────────────┐         ┌──────────────────┐         ┌─────────────────┐
│  React Frontend │ ──────> │  Node.js Backend │ ──────> │ Python AI Service│
│   (Port 5173)   │         │   (Port 5000)    │         │   (Port 8000)   │
└─────────────────┘         └──────────────────┘         └─────────────────┘
                                     │                            │
                                     │                            │
                                     ▼                            ▼
                            ┌─────────────────┐         ┌────────────────┐
                            │    MongoDB      │         │   OpenAI API   │
                            │  (Port 27017)   │         │   (GPT-4/Whisper)│
                            └─────────────────┘         └────────────────┘
```

## Features

### AI MoM Generation
- **Speech-to-Text**: Whisper-based audio transcription
- **Summarization**: GPT-4 powered executive summaries
- **Decision Extraction**: Identifies key decisions with context
- **Action Items**: Extracts tasks with suggested assignees
- **Follow-ups**: Identifies items needing attention

### AI Action Recommendations
- **Smart Assignment**: Matches tasks to participant expertise
- **Priority Detection**: Automatically assigns priority levels
- **Effort Estimation**: Suggests time estimates for tasks
- **Due Date Suggestions**: Recommends realistic deadlines

### AI Meeting Insights
- **Topic Analysis**: Identifies frequently discussed topics
- **Trend Detection**: Spots patterns across meetings
- **Bottleneck Identification**: Finds recurring blockers
- **Collaboration Patterns**: Analyzes team dynamics
- **Repeated Issues**: Detects problems appearing multiple times

## Performance Optimization

- Uses temperature control (0.2-0.5) for consistent AI outputs
- JSON response format for structured data
- Efficient prompt engineering for faster responses
- Temporary file cleanup for audio processing

## Troubleshooting

### Service Won't Start
```bash
# Check Python version
python --version  # Should be 3.8+

# Install dependencies again
pip install -r requirements.txt

# Check port availability
netstat -ano | findstr :8000
```

### OpenAI API Errors
- Verify API key in `.env` file
- Check API quota: https://platform.openai.com/usage
- Ensure billing is set up

### Connection Issues
- Confirm service is running on port 8000
- Check firewall settings
- Verify `AI_SERVICE_URL` in backend `.env`

### CORS Errors
- Service already configured for `localhost:5173` and `localhost:5000`
- Check origins in `main.py` if using different ports

## Cost Optimization

- GPT-4 calls are optimized with specific temperatures
- Use GPT-3.5-turbo for less critical tasks (modify in `main.py`)
- Cache repeated insights queries
- Limit history analysis to recent meetings

## Security

⚠️ **Important**: Never commit `.env` file with real API keys!

- Regenerate OpenAI API key after sharing code
- Use environment variables in production
- Implement rate limiting for production deployments
- Add authentication between services in production

## Production Deployment

### Docker (Recommended)
```dockerfile
FROM python:3.9-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### Cloud Platforms
- **Heroku**: Use `Procfile` with `web: uvicorn main:app --host 0.0.0.0 --port $PORT`
- **AWS Lambda**: Use Mangum adapter for serverless
- **Google Cloud Run**: Container-based deployment
- **Azure App Service**: Python web app

## Monitoring

Check service health regularly:
```bash
curl http://localhost:8000/api/ai/health
```

Expected response:
```json
{
  "status": "healthy",
  "version": "1.0.0",
  "openai_configured": true,
  "timestamp": "2024-01-15T10:30:00Z"
}
```

## Next Steps

1. ✅ Install dependencies
2. ✅ Start the AI service
3. ✅ Verify health endpoint
4. 🎯 Complete a meeting in the app
5. 🎯 Try AI Insights features
6. 🎯 View meeting insights dashboard
7. 🚀 Deploy to production

For support or questions, check the API documentation at http://localhost:8000/docs
