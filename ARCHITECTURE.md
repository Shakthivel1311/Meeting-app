# UniMeet AI - System Architecture & Data Flow

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                            USER BROWSER                                      │
│                         http://localhost:5173                                │
└──────────────────────────────────┬──────────────────────────────────────────┘
                                   │
                                   │ HTTP/WebSocket
                                   ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                         REACT FRONTEND (Vite)                                │
│  ┌────────────────┐  ┌────────────────┐  ┌────────────────────────────┐   │
│  │  Pages         │  │  Components    │  │  Services                  │   │
│  │  - Dashboard   │  │  - Layout      │  │  - API (Axios)             │   │
│  │  - Meetings    │  │  - Header      │  │  - Socket.io Client        │   │
│  │  - LiveMeeting │  │  - Sidebar     │  │  - meetingService          │   │
│  │  - AIInsights  │  │  - VideoPlayer │  │  - actionItemService       │   │
│  │  - Insights    │  └────────────────┘  └────────────────────────────┘   │
│  └────────────────┘                                                          │
│                                                                               │
│  Features: Lazy Loading, Code Splitting, React.memo Optimization            │
└───────────────────────────┬──────────────────────────┬───────────────────────┘
                            │                          │
                    HTTP/REST                  WebSocket (Socket.io)
                            │                          │
                            ▼                          ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                      NODE.JS BACKEND (Express)                               │
│                         http://localhost:5000                                │
│                                                                               │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │  API Routes (/api)                                                   │   │
│  │  ├── /auth          → Authentication (JWT)                          │   │
│  │  ├── /users         → User Management                               │   │
│  │  ├── /meetings      → Meeting CRUD                                  │   │
│  │  ├── /action-items  → Action Items                                  │   │
│  │  ├── /analytics     → Statistics                                    │   │
│  │  └── /ai            → AI Features Integration (NEW)                 │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                               │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │  Controllers                                                         │   │
│  │  - auth.controller.js                                               │   │
│  │  - meeting.controller.js                                            │   │
│  │  - actionItem.controller.js                                         │   │
│  │  - ai.controller.js  (NEW)                                          │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                               │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │  Services                                                            │   │
│  │  - ai.service.js          → OpenAI GPT-4o Direct                   │   │
│  │  - ai-python.service.js   → Python AI Service Client (NEW)         │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                               │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │  Socket.io Server                                                    │   │
│  │  - Real-time Chat                                                    │   │
│  │  - Collaborative Notes                                               │   │
│  │  - Participant Updates                                               │   │
│  │  - Reactions & Hand Raise                                            │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
└────────┬──────────────────────────────┬────────────────────────────┬────────┘
         │                              │                            │
         │ MongoDB Driver               │ HTTP                       │ OpenAI API
         │ (Mongoose)                   │                            │ (GPT-4o)
         ▼                              ▼                            ▼
┌──────────────────┐    ┌───────────────────────────────────┐   ┌──────────────┐
│                  │    │   PYTHON AI SERVICE (FastAPI)     │   │  OpenAI API  │
│    MongoDB       │    │   http://localhost:8000           │   │              │
│   Port 27017     │    │                                   │   │  GPT-4       │
│                  │    │  ┌─────────────────────────────┐ │   │  Whisper     │
│  Collections:    │    │  │  Endpoints (/api/ai)        │ │   │  Ada         │
│  - users         │    │  │  - POST /transcribe         │ │   └──────────────┘
│  - meetings      │    │  │  - POST /generate-mom       │ │           ▲
│  - actionitems   │    │  │  - POST /extract-decisions  │ │           │
│                  │    │  │  - POST /extract-actions    │ │           │
│  Indexes:        │    │  │  - POST /recommend-actions  │ │    OpenAI Python SDK
│  - date          │    │  │  - POST /analyze-insights   │ │           │
│  - status        │    │  │  - POST /detect-issues      │ │           │
│  - participants  │    │  │  - GET  /health             │ │           │
└──────────────────┘    │  └─────────────────────────────┘ │           │
         ▲              │                                   │           │
         │              │  ┌─────────────────────────────┐ │           │
         │              │  │  AI Models & Processing     │ │           │
         │              │  │  - OpenAI GPT-4 (MoM)       │◄├───────────┘
         │              │  │  - Whisper (Transcription)  │ │
         │              │  │  - NLTK (NLP)               │ │
         │              │  │  - spaCy (Entity Extract)   │ │
         │              │  │  - scikit-learn (Patterns)  │ │
         │              │  └─────────────────────────────┘ │
         │              │                                   │
         │              │  MongoDB Client (PyMongo)         │
         │              └───────────────┬───────────────────┘
         │                              │
         └──────────────────────────────┘
```

## 📊 Data Flow Diagrams

### 1. User Authentication Flow
```
User → Login Page → POST /api/auth/login → Verify Credentials
                                           ↓
                    JWT Token ← Backend ← Hash Check ← MongoDB
                         ↓
                    Store Token
                         ↓
                    Redirect to Dashboard
```

### 2. Create Meeting Flow
```
User → Create Meeting Form → Fill Details → POST /api/meetings
                                                    ↓
                                            Save to MongoDB
                                                    ↓
                                            Send Invites (Socket.io)
                                                    ↓
                                            Return Meeting ID
                                                    ↓
                                            Redirect to Meeting Details
```

### 3. Live Meeting Flow
```
User → Join Meeting → Initialize Media
                           ↓
                      getUserMedia() → Camera/Mic Access
                           ↓
                      Connect Socket.io → Join Room
                           ↓
                      ┌────┴────┐
                      │         │
                   Camera    Screen Share
                      │         │
                      └────┬────┘
                           ↓
                      Canvas API → Combine Streams
                           ↓
                      MediaRecorder → Record
                           ↓
                      POST /api/meetings/:id/recordings → Save
```

### 4. AI Minutes Generation Flow (NEW)
```
Meeting Complete → Navigate to AI Insights → Click "Generate AI MoM"
                                                       ↓
                                              GET /api/meetings/:id
                                                       ↓
                                              Extract Meeting Data:
                                              - Transcript
                                              - Chat Messages
                                              - Notes
                                              - Participants
                                                       ↓
                                      POST /api/ai/meetings/:id/generate-enhanced-mom
                                                       ↓
                                              Node.js Backend
                                                       ↓
                                      POST http://localhost:8000/api/ai/generate-mom
                                                       ↓
                                              Python AI Service
                                                       ↓
                                              Process with GPT-4:
                                              - Temperature: 0.3
                                              - JSON Response
                                              - Structured Prompt
                                                       ↓
                                              OpenAI API
                                                       ↓
                                              Return MoM:
                                              - Executive Summary
                                              - Discussion Points
                                              - Decisions
                                              - Action Items
                                              - Follow-ups
                                                       ↓
                                              Save to MongoDB
                                                       ↓
                                              Return to Frontend
                                                       ↓
                                              Display AI Insights
```

### 5. Action Item Extraction Flow (NEW)
```
AI Insights Page → Click "Extract Actions"
                          ↓
              POST /api/ai/meetings/:id/extract-actions
                          ↓
              Node.js Backend → Python AI Service
                          ↓
              POST /api/ai/extract-actions
                          ↓
              GPT-4 Analysis:
              - Identify tasks from transcript
              - Match with participants
              - Assign priority
              - Suggest due dates
                          ↓
              Return action items array
                          ↓
              Node.js creates ActionItem documents
                          ↓
              Save to MongoDB
                          ↓
              Return created actions
                          ↓
              Navigate to Meeting Details
```

### 6. Meeting Insights Flow (NEW)
```
Insights Dashboard → Select Time Period → Click Analyze
                                                ↓
                                    GET /api/ai/insights/analyze?timePeriod=30days
                                                ↓
                                    Node.js Backend
                                                ↓
                                    Fetch meetings from MongoDB
                                                ↓
                                    POST http://localhost:8000/api/ai/analyze-insights
                                                ↓
                                    Python AI Service
                                                ↓
                                    GPT-4 + ML Analysis:
                                    - Topic clustering (scikit-learn)
                                    - Trend detection
                                    - NLP processing (spaCy, NLTK)
                                    - Pattern recognition
                                                ↓
                                    Return insights:
                                    - Frequent topics
                                    - Trends
                                    - Bottlenecks
                                    - Collaboration patterns
                                                ↓
                                    Display visualizations
```

## 🔄 Real-time Communication Flow

### Socket.io Events
```
Client A                    Server                      Client B
   │                          │                            │
   │─────Chat Message─────────>│                            │
   │                          │────Broadcast Message───────>│
   │                          │                            │
   │<────Reaction────────────>│<───────Reaction───────────>│
   │                          │                            │
   │─────Hand Raise──────────>│                            │
   │                          │────Notify Others──────────>│
   │                          │                            │
   │<────Notes Update────────>│<───Notes Update───────────>│
```

## 💾 Database Schema

### Meeting Document
```javascript
{
  _id: ObjectId,
  title: String,
  description: String,
  date: Date,
  status: "scheduled" | "in-progress" | "completed",
  organizer: ObjectId (User),
  participants: [
    {
      user: ObjectId,
      status: "invited" | "accepted" | "attended"
    }
  ],
  agenda: [{ title, priority, order }],
  chatMessages: [{ sender, message, timestamp }],
  collaborativeNotes: String,
  transcript: String,  // NEW
  aiMinutes: {         // ENHANCED
    executiveSummary: String,
    discussionPoints: [String],
    decisions: [{
      decision: String,
      decisionMaker: String,
      rationale: String,
      impact: String
    }],
    actionItems: [{
      task: String,
      suggestedAssignee: String,
      priority: "High|Medium|Low",
      dueDate: Date,
      dependencies: [String]
    }],
    followUps: [String],
    generatedAt: Date
  },
  recordings: [{
    filename: String,
    url: String,
    duration: Number,
    size: Number
  }]
}
```

## 🚀 Request/Response Examples

### Generate AI MoM
**Request:**
```http
POST /api/ai/meetings/123abc/generate-enhanced-mom
Authorization: Bearer <jwt_token>
```

**Response:**
```json
{
  "success": true,
  "aiMinutes": {
    "executiveSummary": "Team discussed Q4 roadmap...",
    "discussionPoints": [
      "Feature prioritization for Q4",
      "Resource allocation concerns"
    ],
    "decisions": [
      {
        "decision": "Adopt microservices architecture",
        "decisionMaker": "John Smith",
        "rationale": "Better scalability",
        "impact": "Requires 2 sprint migration"
      }
    ],
    "actionItems": [
      {
        "task": "Create architecture diagram",
        "suggestedAssignee": "Alice Johnson",
        "priority": "High",
        "dueDate": "2024-02-01",
        "dependencies": []
      }
    ]
  }
}
```

## 🎯 Component Hierarchy

```
App
├── AuthProvider
│   └── Router
│       ├── Login
│       ├── Register
│       └── PrivateRoute
│           ├── Layout
│           │   ├── Sidebar
│           │   └── Content
│           │       ├── Dashboard
│           │       ├── Meetings
│           │       ├── MeetingDetails
│           │       ├── LiveMeeting
│           │       │   ├── VideoPlayer (draggable, resizable)
│           │       │   ├── Controls
│           │       │   ├── Chat
│           │       │   ├── Participants
│           │       │   └── Notes
│           │       ├── AIInsights (NEW)
│           │       │   ├── MoMDisplay
│           │       │   ├── DecisionsList
│           │       │   ├── ActionsList
│           │       │   └── RecommendationsList
│           │       ├── MeetingInsights (NEW)
│           │       │   ├── TopicsChart
│           │       │   ├── TrendsList
│           │       │   ├── BottlenecksGrid
│           │       │   └── IssuesList
│           │       ├── Directory
│           │       └── Analytics
```

## 📈 Performance Optimization Strategy

```
┌─────────────────────────────────────────────────────────────┐
│  Frontend Optimization                                       │
│  ├── Lazy Loading (React.lazy)                             │
│  ├── Code Splitting (Vite manual chunks)                   │
│  ├── React.memo (Layout, Header, Sidebar)                  │
│  ├── Debouncing (Search, Notes)                            │
│  └── Image Optimization (WebP, lazy load)                  │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│  Backend Optimization                                        │
│  ├── MongoDB Indexing (date, status, participants)         │
│  ├── Query Pagination                                       │
│  ├── Response Compression (gzip)                           │
│  ├── Connection Pooling                                    │
│  └── Caching (planned: Redis)                              │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│  AI Service Optimization                                     │
│  ├── Temperature Control (0.2-0.5)                         │
│  ├── Structured Outputs (JSON mode)                        │
│  ├── Prompt Optimization                                   │
│  ├── Response Streaming (planned)                          │
│  └── Result Caching (planned)                              │
└─────────────────────────────────────────────────────────────┘
```

---

**Legend:**
- `→` : Synchronous request/response
- `↓` : Data flow direction
- `◄├` : Connection/integration
- `┌─┐` : Component/service boundary
