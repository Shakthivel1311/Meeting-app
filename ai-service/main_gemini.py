"""
UniMeet AI Service - Using Google Gemini (FREE!)
No credit card required - completely free tier
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import google.generativeai as genai
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = FastAPI(
    title="UniMeet AI Service (Powered by Google Gemini)",
    description="AI-powered meeting management with FREE Google Gemini API",
    version="2.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure Gemini
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if not GEMINI_API_KEY or GEMINI_API_KEY == "YOUR_GEMINI_API_KEY_HERE":
    print("⚠️  WARNING: GEMINI_API_KEY not set in .env file!")
    print("   Get your free key at: https://aistudio.google.com/app/apikey")
else:
    genai.configure(api_key=GEMINI_API_KEY)
    print("✅ Gemini API configured successfully!")

# Pydantic models
class MeetingRequest(BaseModel):
    transcript: Optional[str] = ""
    notes: Optional[str] = ""
    agenda: Optional[List[dict]] = []
    participants: Optional[List[str]] = []

class InsightsRequest(BaseModel):
    meeting_history: List[dict]
    time_period: str = "30days"

# Helper function to call Gemini
def call_gemini(prompt: str, temperature: float = 0.7) -> str:
    """Call Google Gemini API"""
    try:
        model = genai.GenerativeModel('gemini-2.5-flash')
        response = model.generate_content(
            prompt,
            generation_config=genai.types.GenerationConfig(
                temperature=temperature,
                max_output_tokens=2000,
            )
        )
        return response.text
    except Exception as e:
        print(f"Gemini API Error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Gemini API error: {str(e)}")

# Root endpoint
@app.get("/")
async def root():
    return {
        "service": "UniMeet AI Service",
        "status": "running",
        "ai_provider": "Google Gemini (FREE)",
        "model": "gemini-2.5-flash",
        "version": "2.0.0",
        "endpoints": [
            "GET /api/ai/health - Health check",
            "POST /api/ai/generate-mom - Generate meeting minutes",
            "POST /api/ai/extract-decisions - Extract key decisions",
            "POST /api/ai/extract-actions - Extract action items",
            "POST /api/ai/recommend-actions - Recommend task assignments",
            "POST /api/ai/analyze-insights - Analyze meeting patterns",
            "POST /api/ai/detect-repeated-issues - Find recurring issues"
        ]
    }

# Health check
@app.get("/api/ai/health")
async def health_check():
    """Check if Gemini API is working"""
    try:
        # Test Gemini with minimal request
        test_response = call_gemini("Say 'OK' if you're working", temperature=0.1)
        return {
            "status": "healthy",
            "ai_provider": "Google Gemini",
            "model": "gemini-2.5-flash",
            "api_status": "connected",
            "test_response": test_response[:50]
        }
    except Exception as e:
        return {
            "status": "unhealthy",
            "error": str(e),
            "message": "Check your GEMINI_API_KEY in .env file"
        }

# Generate Meeting Minutes
@app.post("/api/ai/generate-mom")
async def generate_mom(request: MeetingRequest):
    """Generate comprehensive meeting minutes using Gemini"""
    
    content = f"""
    Transcript: {request.transcript}
    Notes: {request.notes}
    Agenda: {request.agenda}
    Participants: {', '.join(request.participants) if request.participants else 'Not specified'}
    """
    
    prompt = f"""You are an AI assistant helping to generate meeting minutes.

Meeting Content:
{content}

Generate a comprehensive meeting summary in JSON format with these fields:
1. summary: A brief 2-3 sentence overview
2. keyPoints: List of 5-7 main discussion points
3. decisions: List of key decisions made (each with "decision" and "rationale")
4. actionItems: List of tasks (each with "task", "assignee", and "deadline")
5. nextSteps: List of 3-5 next steps

Respond ONLY with valid JSON, no additional text."""

    try:
        response = call_gemini(prompt, temperature=0.5)
        
        # Try to parse as JSON, if fails return structured text
        import json
        try:
            ai_minutes = json.loads(response)
        except:
            # If not valid JSON, create structured response
            ai_minutes = {
                "summary": "Meeting minutes generated successfully",
                "keyPoints": response.split('\n')[:5],
                "decisions": [],
                "actionItems": [],
                "nextSteps": []
            }
        
        return {"aiMinutes": ai_minutes}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Extract Decisions
@app.post("/api/ai/extract-decisions")
async def extract_decisions(request: MeetingRequest):
    """Extract key decisions from meeting"""
    
    content = f"{request.transcript}\n{request.notes}"
    
    prompt = f"""Analyze this meeting content and extract all key decisions made:

{content}

For each decision, provide:
1. The decision made
2. The rationale/reasoning
3. Who made it (if mentioned)

Return as a JSON array of decisions."""

    try:
        response = call_gemini(prompt, temperature=0.3)
        
        import json
        try:
            decisions = json.loads(response)
            if not isinstance(decisions, list):
                decisions = [{"decision": response, "rationale": "Extracted from meeting"}]
        except:
            decisions = [{"decision": response, "rationale": "Extracted from meeting"}]
        
        return {"decisions": decisions}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Extract Action Items
@app.post("/api/ai/extract-actions")
async def extract_actions(request: MeetingRequest):
    """Extract action items from meeting"""
    
    content = f"{request.transcript}\n{request.notes}"
    
    prompt = f"""Extract all action items and tasks from this meeting:

{content}

For each action item, identify:
1. task: What needs to be done
2. assignee: Who should do it (if mentioned, otherwise "Unassigned")
3. deadline: When it's due (if mentioned, otherwise "TBD")
4. priority: high/medium/low

Return as JSON array."""

    try:
        response = call_gemini(prompt, temperature=0.3)
        
        import json
        try:
            actions = json.loads(response)
            if not isinstance(actions, list):
                actions = []
        except:
            actions = []
        
        return {"actionItems": actions, "count": len(actions)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Recommend Actions
@app.post("/api/ai/recommend-actions")
async def recommend_actions(request: MeetingRequest):
    """Recommend task assignments based on meeting content"""
    
    content = f"{request.transcript}\n{request.notes}"
    participants = request.participants or []
    
    prompt = f"""Based on this meeting, recommend task assignments:

Meeting Content:
{content}

Participants: {', '.join(participants)}

Suggest 3-5 action items with optimal assignees and realistic deadlines.
Return as JSON array with task, assignee, deadline, and reasoning."""

    try:
        response = call_gemini(prompt, temperature=0.6)
        
        import json
        try:
            recommendations = json.loads(response)
            if not isinstance(recommendations, list):
                recommendations = []
        except:
            recommendations = []
        
        return {"recommendations": recommendations}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Analyze Insights
@app.post("/api/ai/analyze-insights")
async def analyze_insights(request: InsightsRequest):
    """Analyze meeting patterns and provide insights"""
    
    meetings_summary = "\n".join([
        f"- {m.get('title', 'Meeting')}: {m.get('summary', '')[:100]}"
        for m in request.meeting_history[:10]  # Limit to recent meetings
    ])
    
    prompt = f"""Analyze these recent meetings and identify:

{meetings_summary}

Provide insights on:
1. frequent_topics: Most discussed topics
2. trends: Key trends or patterns
3. bottlenecks: Identified bottlenecks or issues
4. suggestions: Recommendations for improvement

Return as JSON."""

    try:
        response = call_gemini(prompt, temperature=0.5)
        
        import json
        try:
            insights = json.loads(response)
        except:
            insights = {
                "frequent_topics": [],
                "trends": [],
                "bottlenecks": [],
                "suggestions": []
            }
        
        return {"insights": insights}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Detect Repeated Issues
@app.post("/api/ai/detect-repeated-issues")
async def detect_repeated_issues(request: InsightsRequest):
    """Identify recurring issues across meetings"""
    
    meetings_summary = "\n".join([
        f"Meeting: {m.get('title', 'Unknown')}\nIssues: {m.get('summary', '')[:100]}"
        for m in request.meeting_history[:15]
    ])
    
    prompt = f"""Identify recurring issues or problems across these meetings:

{meetings_summary}

For each recurring issue:
1. issue: Description of the problem
2. frequency: How often it appears
3. impact: Estimated impact (high/medium/low)
4. suggested_resolution: How to resolve it

Return as JSON array."""

    try:
        response = call_gemini(prompt, temperature=0.4)
        
        import json
        try:
            repeated_issues = json.loads(response)
            if not isinstance(repeated_issues, list):
                repeated_issues = []
        except:
            repeated_issues = []
        
        return {"repeatedIssues": repeated_issues}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    print(f"\n{'='*60}")
    print(f"🚀 Starting UniMeet AI Service (Google Gemini)")
    print(f"{'='*60}")
    print(f"📍 Server: http://localhost:{port}")
    print(f"📚 API Docs: http://localhost:{port}/docs")
    print(f"🤖 AI Provider: Google Gemini (FREE)")
    print(f"💡 Model: gemini-2.5-flash")
    print(f"{'='*60}\n")
    
    uvicorn.run(app, host="0.0.0.0", port=port)
