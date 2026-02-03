"""
UniMeet AI Service - Using LLaMA-3 (8B) via Ollama
100% Local, Free, No API limits, Production-ready!
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import requests
import json

app = FastAPI(
    title="UniMeet AI Service (Powered by Local LLaMA-3)",
    description="AI-powered meeting management with self-hosted LLaMA-3 via Ollama",
    version="3.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Ollama configuration
OLLAMA_API_URL = "http://localhost:11434/api/generate"
MODEL_NAME = "llama3"  # or "llama3:8b" for specific version

# Pydantic models
class MeetingRequest(BaseModel):
    transcript: Optional[str] = ""
    notes: Optional[str] = ""
    agenda: Optional[List[dict]] = []
    participants: Optional[List[str]] = []

class InsightsRequest(BaseModel):
    meeting_history: List[dict]
    time_period: str = "30days"

# Helper function to call Ollama
def call_ollama(prompt: str, temperature: float = 0.7) -> str:
    """Call local Ollama API with LLaMA-3"""
    try:
        payload = {
            "model": MODEL_NAME,
            "prompt": prompt,
            "temperature": temperature,
            "stream": False,
            "options": {
                "num_predict": 2000
            }
        }
        
        response = requests.post(OLLAMA_API_URL, json=payload, timeout=60)
        
        if response.status_code != 200:
            raise HTTPException(
                status_code=500, 
                detail=f"Ollama error: {response.text}"
            )
        
        result = response.json()
        return result.get("response", "")
        
    except requests.exceptions.ConnectionError:
        raise HTTPException(
            status_code=503, 
            detail="Ollama is not running. Start it with: ollama serve"
        )
    except Exception as e:
        print(f"Ollama API Error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Ollama error: {str(e)}")

# Root endpoint
@app.get("/")
async def root():
    return {
        "service": "UniMeet AI Service",
        "status": "running",
        "ai_provider": "Ollama (Local)",
        "model": "LLaMA-3 (8B)",
        "version": "3.0.0",
        "advantages": [
            "100% local - no external API",
            "Completely free - no costs",
            "No rate limits",
            "Works offline",
            "Production-ready",
            "Data privacy - stays on your machine"
        ],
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
    """Check if Ollama is running"""
    try:
        # Test Ollama with minimal request
        test_response = call_ollama("Say 'OK' if you're working", temperature=0.1)
        return {
            "status": "healthy",
            "ai_provider": "Ollama (Local)",
            "model": MODEL_NAME,
            "api_status": "connected",
            "test_response": test_response.strip()[:50]
        }
    except HTTPException as e:
        return {
            "status": "unhealthy",
            "error": str(e.detail),
            "solution": "Run: ollama serve"
        }

# 1. Generate Enhanced Meeting Minutes
@app.post("/api/ai/generate-mom")
async def generate_meeting_minutes(request: MeetingRequest):
    """Generate comprehensive meeting minutes using LLaMA-3"""
    
    content = f"""
Meeting Notes:
{request.notes}

Transcript:
{request.transcript}

Participants: {', '.join(request.participants) if request.participants else 'Not specified'}
    """.strip()
    
    prompt = f"""You are a professional meeting secretary. Generate a comprehensive meeting summary in JSON format.

Meeting Content:
{content}

IMPORTANT: Return ONLY valid JSON with this EXACT structure (no markdown, no code blocks):
{{
  "summary": "Brief 2-3 sentence overview of the meeting",
  "keyPoints": ["point 1", "point 2", "point 3"],
  "decisions": ["decision 1", "decision 2"],
  "actionItems": ["action 1", "action 2"]
}}

Make it professional and well-structured. Extract REAL information from the content above."""

    try:
        response = call_ollama(prompt, temperature=0.5)
        
        # Clean up response - remove markdown code blocks if present
        cleaned = response.strip()
        if cleaned.startswith("```"):
            lines = cleaned.split('\n')
            cleaned = '\n'.join(lines[1:-1]) if len(lines) > 2 else cleaned
        cleaned = cleaned.replace("```json", "").replace("```", "").strip()
        
        # Try to parse JSON
        try:
            result = json.loads(cleaned)
        except json.JSONDecodeError:
            # If JSON parsing fails, create structured response
            result = {
                "summary": "Meeting summary generated",
                "keyPoints": ["Review meeting notes for details"],
                "decisions": [],
                "actionItems": []
            }
        
        return result
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# 2. Extract Key Decisions
@app.post("/api/ai/extract-decisions")
async def extract_decisions(request: MeetingRequest):
    """Extract key decisions from meeting"""
    
    content = f"{request.notes}\n{request.transcript}".strip()
    
    prompt = f"""Extract all key decisions from this meeting content.

Meeting Content:
{content}

Return ONLY a JSON array of decision strings (no markdown):
["decision 1", "decision 2", "decision 3"]

Focus on concrete decisions made, not discussions."""

    try:
        response = call_ollama(prompt, temperature=0.3)
        cleaned = response.strip().replace("```json", "").replace("```", "").strip()
        
        try:
            decisions = json.loads(cleaned)
            if not isinstance(decisions, list):
                decisions = []
        except:
            decisions = []
        
        return {"decisions": decisions}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# 3. Extract Action Items
@app.post("/api/ai/extract-actions")
async def extract_actions(request: MeetingRequest):
    """Extract action items from meeting"""
    
    content = f"{request.notes}\n{request.transcript}".strip()
    
    prompt = f"""Extract all action items from this meeting content.

Meeting Content:
{content}

Return ONLY a JSON array of action item objects (no markdown):
[
  {{"task": "action description", "assignee": "person name", "priority": "high|medium|low"}}
]

If assignee not mentioned, use "Unassigned"."""

    try:
        response = call_ollama(prompt, temperature=0.3)
        cleaned = response.strip().replace("```json", "").replace("```", "").strip()
        
        try:
            actions = json.loads(cleaned)
            if not isinstance(actions, list):
                actions = []
        except:
            actions = []
        
        return {"actionItems": actions}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# 4. Recommend Action Assignments
@app.post("/api/ai/recommend-actions")
async def recommend_actions(request: MeetingRequest):
    """Recommend task assignments based on context"""
    
    prompt = f"""Based on this meeting information, suggest who should do what.

Participants: {', '.join(request.participants) if request.participants else 'Unknown'}
Notes: {request.notes[:500]}

Return ONLY a JSON array (no markdown):
[
  {{"task": "description", "recommended_assignee": "name", "reason": "why"}}
]"""

    try:
        response = call_ollama(prompt, temperature=0.6)
        cleaned = response.strip().replace("```json", "").replace("```", "").strip()
        
        try:
            recommendations = json.loads(cleaned)
            if not isinstance(recommendations, list):
                recommendations = []
        except:
            recommendations = []
        
        return {"recommendations": recommendations}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# 5. Analyze Meeting Insights
@app.post("/api/ai/analyze-insights")
async def analyze_insights(request: InsightsRequest):
    """Analyze meeting patterns and trends"""
    
    meetings_summary = "\n".join([
        f"- {m.get('title', 'Untitled')}: {m.get('date', 'Unknown date')}"
        for m in request.meeting_history[:10]
    ])
    
    prompt = f"""Analyze these meetings from the past {request.time_period}:

{meetings_summary}

Return ONLY a JSON object (no markdown):
{{
  "patterns": ["pattern 1", "pattern 2"],
  "trends": ["trend 1", "trend 2"],
  "recommendations": ["recommendation 1", "recommendation 2"]
}}"""

    try:
        response = call_ollama(prompt, temperature=0.6)
        cleaned = response.strip().replace("```json", "").replace("```", "").strip()
        
        try:
            insights = json.loads(cleaned)
        except:
            insights = {
                "patterns": [],
                "trends": [],
                "recommendations": []
            }
        
        return insights
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# 6. Detect Repeated Issues
@app.post("/api/ai/detect-repeated-issues")
async def detect_repeated_issues(request: InsightsRequest):
    """Find recurring problems across meetings"""
    
    meetings_summary = "\n".join([
        f"- {m.get('title', 'Untitled')}: {m.get('notes', '')[:100]}"
        for m in request.meeting_history[:10]
    ])
    
    prompt = f"""Find recurring issues or problems in these meetings:

{meetings_summary}

Return ONLY a JSON array (no markdown):
[
  {{"issue": "description", "frequency": "how often", "impact": "high|medium|low"}}
]"""

    try:
        response = call_ollama(prompt, temperature=0.5)
        cleaned = response.strip().replace("```json", "").replace("```", "").strip()
        
        try:
            issues = json.loads(cleaned)
            if not isinstance(issues, list):
                issues = []
        except:
            issues = []
        
        return {"repeatedIssues": issues}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Startup event
@app.on_event("startup")
async def startup_event():
    print("=" * 60)
    print("🦙 UniMeet AI Service - LLaMA-3 (8B) via Ollama")
    print("=" * 60)
    print("✅ 100% Local - No external API")
    print("✅ Completely Free - No costs")
    print("✅ No Rate Limits")
    print("✅ Works Offline")
    print("✅ Production-Ready")
    print("=" * 60)
    print(f"🌐 Model: {MODEL_NAME}")
    print(f"🔗 Ollama URL: {OLLAMA_API_URL}")
    print("=" * 60)
    print("📝 Make sure Ollama is running: ollama serve")
    print("📦 Install model if needed: ollama pull llama3")
    print("=" * 60)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
