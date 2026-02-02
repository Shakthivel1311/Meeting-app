# UniMeet AI Service

Python-based AI service for advanced meeting intelligence features.

## Features

### 1. AI MoM Generation
- **Speech-to-Text**: Convert audio recordings to text using OpenAI Whisper
- **Summarize Discussions**: Generate executive summaries
- **Extract Decisions**: Identify all decisions made in meetings
- **Extract Actions**: Automatically detect action items

### 2. AI Action Recommendations
- **Suggest Action Items**: AI identifies tasks from discussions
- **Suggest Assignees**: Match tasks to participants based on expertise
- **Suggest Due Dates**: Realistic deadlines based on task complexity

### 3. AI Meeting Insights
- **Topic Analysis**: Identify frequently discussed topics
- **Detect Repeated Issues**: Find recurring problems across meetings
- **Trend Analysis**: Meeting patterns and team collaboration insights

## Setup

### 1. Install Python Dependencies
```bash
cd ai-service
pip install -r requirements.txt
```

### 2. Download NLP Models (Optional)
```bash
python -m spacy download en_core_web_sm
```

### 3. Configure Environment
Update `.env` file with your OpenAI API key (already configured).

### 4. Start the Service
```bash
python main.py
```

The service will run on `http://localhost:8000`

## API Endpoints

### AI MoM Generation
- `POST /api/ai/transcribe` - Convert audio to text
- `POST /api/ai/generate-mom` - Generate full Minutes of Meeting
- `POST /api/ai/extract-decisions` - Extract decisions
- `POST /api/ai/extract-actions` - Extract action items

### AI Recommendations
- `POST /api/ai/recommend-actions` - Get AI action recommendations

### AI Insights
- `POST /api/ai/analyze-insights` - Comprehensive insights analysis
- `POST /api/ai/detect-repeated-issues` - Find recurring problems

### Health
- `GET /api/ai/health` - Service health check

## Integration with Node.js Backend

The Node.js backend will call this Python service for AI features:

```javascript
// Example: Call Python AI service from Node.js
const aiServiceUrl = 'http://localhost:8000';

const response = await axios.post(`${aiServiceUrl}/api/ai/generate-mom`, {
  transcript: meetingTranscript,
  participants: participantsList,
  // ... other data
});
```

## Technology Stack

- **FastAPI**: Modern Python web framework
- **OpenAI GPT-4**: Advanced language understanding
- **Whisper**: Speech-to-text conversion
- **NLTK & spaCy**: Natural language processing
- **scikit-learn**: Machine learning for pattern detection
