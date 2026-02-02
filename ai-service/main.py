from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict
import os
from dotenv import load_dotenv
from openai import OpenAI
from datetime import datetime, timedelta
import json

load_dotenv()

app = FastAPI(title="UniMeet AI Service")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5000", "http://localhost:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# OpenAI Configuration
client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

# Models
class TranscriptionRequest(BaseModel):
    audio_url: str

class MeetingContent(BaseModel):
    transcript: str
    chat_messages: Optional[List[Dict]] = []
    notes: Optional[str] = ""
    participants: List[str]
    duration: Optional[int] = 0

class ActionRecommendationRequest(BaseModel):
    meeting_transcript: str
    meeting_context: Optional[str] = ""
    participants: List[Dict]

class InsightsRequest(BaseModel):
    meeting_history: List[Dict]
    time_period: Optional[str] = "30days"

# AI MoM Generation Endpoints

@app.post("/api/ai/transcribe")
async def transcribe_audio(file: UploadFile = File(...)):
    """Convert speech to text using OpenAI Whisper"""
    try:
        # Save uploaded file temporarily
        temp_path = f"temp_{file.filename}"
        with open(temp_path, "wb") as f:
            content = await file.read()
            f.write(content)
        
        # Transcribe using OpenAI Whisper
        with open(temp_path, "rb") as audio_file:
            transcript = client.audio.transcriptions.create(
                model="whisper-1",
                file=audio_file,
                response_format="text"
            )
        
        # Clean up
        os.remove(temp_path)
        
        return {
            "success": True,
            "transcript": transcript,
            "timestamp": datetime.now().isoformat()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/ai/generate-mom")
async def generate_mom(content: MeetingContent):
    """Generate comprehensive Minutes of Meeting"""
    try:
        # Prepare context
        context = f"""
Meeting Transcript:
{content.transcript}

Chat Messages:
{json.dumps(content.chat_messages, indent=2) if content.chat_messages else "No chat messages"}

Collaborative Notes:
{content.notes if content.notes else "No notes"}

Participants: {', '.join(content.participants)}
Duration: {content.duration} minutes
"""
        
        # Generate MoM using GPT-4
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {
                    "role": "system",
                    "content": """You are an expert meeting assistant. Generate comprehensive Minutes of Meeting (MoM) with:
1. Executive Summary (2-3 sentences)
2. Key Discussion Points (bullet points)
3. Decisions Made (numbered list with decision maker)
4. Action Items (with description, priority, suggested assignee)
5. Follow-up Topics
6. Next Steps

Be precise, professional, and extract all important information."""
                },
                {
                    "role": "user",
                    "content": context
                }
            ],
            temperature=0.3,
            response_format={"type": "json_object"}
        )
        
        mom = json.loads(response.choices[0].message.content)
        
        return {
            "success": True,
            "mom": mom,
            "generated_at": datetime.now().isoformat()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/ai/extract-decisions")
async def extract_decisions(content: MeetingContent):
    """Extract key decisions from meeting"""
    try:
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {
                    "role": "system",
                    "content": """Extract all decisions made in the meeting. For each decision:
- What was decided
- Who made the decision
- Rationale (if mentioned)
- Impact
Return as JSON array."""
                },
                {
                    "role": "user",
                    "content": f"Transcript: {content.transcript}\nNotes: {content.notes}"
                }
            ],
            temperature=0.2,
            response_format={"type": "json_object"}
        )
        
        decisions = json.loads(response.choices[0].message.content)
        
        return {
            "success": True,
            "decisions": decisions.get("decisions", [])
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/ai/extract-actions")
async def extract_actions(content: MeetingContent):
    """Extract action items from meeting"""
    try:
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {
                    "role": "system",
                    "content": """Extract all action items from the meeting. For each action:
- Task description
- Suggested assignee (from participants list)
- Priority (High/Medium/Low)
- Suggested due date (relative to meeting date)
- Dependencies (if any)
Return as JSON array with these fields."""
                },
                {
                    "role": "user",
                    "content": f"""Transcript: {content.transcript}
Participants: {', '.join(content.participants)}
Notes: {content.notes}"""
                }
            ],
            temperature=0.3,
            response_format={"type": "json_object"}
        )
        
        actions = json.loads(response.choices[0].message.content)
        
        return {
            "success": True,
            "actions": actions.get("actions", [])
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# AI Action Recommendation Endpoints

@app.post("/api/ai/recommend-actions")
async def recommend_actions(request: ActionRecommendationRequest):
    """AI-powered action item recommendations"""
    try:
        participants_info = "\n".join([
            f"- {p['name']} ({p.get('role', 'Participant')}) - {p.get('email', '')}"
            for p in request.participants
        ])
        
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {
                    "role": "system",
                    "content": """You are an AI assistant that suggests action items based on meeting discussions.
Analyze the transcript and suggest:
1. Actionable tasks (be specific)
2. Best assignee from participants (match expertise to task)
3. Realistic due dates (consider task complexity)
4. Priority level (High/Medium/Low)
5. Estimated effort (hours)

Return JSON array with: description, suggested_assignee, due_date, priority, effort_hours, rationale"""
                },
                {
                    "role": "user",
                    "content": f"""Meeting Transcript:
{request.meeting_transcript}

Context: {request.meeting_context}

Available Participants:
{participants_info}

Suggest action items with assignees and due dates."""
                }
            ],
            temperature=0.4,
            response_format={"type": "json_object"}
        )
        
        recommendations = json.loads(response.choices[0].message.content)
        
        return {
            "success": True,
            "recommended_actions": recommendations.get("actions", [])
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# AI Meeting Insights Endpoints

@app.post("/api/ai/analyze-insights")
async def analyze_insights(request: InsightsRequest):
    """Generate meeting insights and trends"""
    try:
        # Prepare meeting history
        meetings_summary = "\n\n".join([
            f"Meeting {i+1}:\nTitle: {m.get('title', 'Untitled')}\nDate: {m.get('date', 'N/A')}\nKey Points: {m.get('summary', 'N/A')}"
            for i, m in enumerate(request.meeting_history)
        ])
        
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {
                    "role": "system",
                    "content": """Analyze meeting history and provide insights:

1. Frequently Discussed Topics (ranked by frequency)
2. Recurring Issues (problems mentioned multiple times)
3. Trend Analysis:
   - Meeting frequency trends
   - Action item completion rate
   - Common bottlenecks
   - Team collaboration patterns
4. Recommendations for improvement

Return comprehensive JSON analysis."""
                },
                {
                    "role": "user",
                    "content": f"""Analyze these meetings from the past {request.time_period}:

{meetings_summary}

Provide actionable insights."""
                }
            ],
            temperature=0.5,
            response_format={"type": "json_object"}
        )
        
        insights = json.loads(response.choices[0].message.content)
        
        return {
            "success": True,
            "insights": insights,
            "analyzed_period": request.time_period,
            "total_meetings": len(request.meeting_history),
            "generated_at": datetime.now().isoformat()
        }
    except Exception as e:
        print(f"Error in analyze_insights: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/ai/detect-repeated-issues")
async def detect_repeated_issues(request: InsightsRequest):
    """Detect issues mentioned across multiple meetings"""
    try:
        meetings_text = "\n\n".join([
            f"Meeting: {m.get('title', 'Untitled')} ({m.get('date', '')})\n{m.get('summary', '')}"
            for m in request.meeting_history
        ])
        
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {
                    "role": "system",
                    "content": """Identify issues or problems that appear in multiple meetings.
For each repeated issue:
- Issue description
- Number of occurrences
- First mentioned date
- Last mentioned date
- Severity (Critical/High/Medium/Low)
- Suggested resolution
- Trend (Getting worse/Same/Improving)

Return JSON array."""
                },
                {
                    "role": "user",
                    "content": meetings_text
                }
            ],
            temperature=0.3,
            response_format={"type": "json_object"}
        )
        
        issues = json.loads(response.choices[0].message.content)
        
        return {
            "success": True,
            "repeated_issues": issues.get("issues", [])
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "service": "UniMeet AI Service",
        "version": "1.0.0",
        "status": "running",
        "endpoints": {
            "health": "/api/ai/health",
            "transcribe": "/api/ai/transcribe",
            "generate_mom": "/api/ai/generate-mom",
            "extract_decisions": "/api/ai/extract-decisions",
            "extract_actions": "/api/ai/extract-actions",
            "recommend_actions": "/api/ai/recommend-actions",
            "analyze_insights": "/api/ai/analyze-insights",
            "detect_repeated_issues": "/api/ai/detect-repeated-issues"
        }
    }


@app.get("/api/ai/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "UniMeet AI Service",
        "version": "1.0.0",
        "openai_configured": bool(os.getenv("OPENAI_API_KEY"))
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=int(os.getenv("PORT", 8000)))
