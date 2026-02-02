# 🚀 UniMeet AI - Quick Reference Card

## Getting Started in 5 Minutes

### 1️⃣ Install Everything
```bash
# From project root
npm run install:all

# Install Python AI service
cd ai-service
install.bat
```

### 2️⃣ Start All Services
```bash
# From project root
start-all.bat
```

### 3️⃣ Open Application
```
http://localhost:5173
```

---

## 🎯 Common Tasks

### Create a Meeting
1. Dashboard → "Create New Meeting"
2. Fill in title, date, time, participants
3. Add agenda items
4. Click "Create Meeting"

### Start a Live Meeting
1. Go to Meeting Details
2. Click "Start Meeting" or "Join Meeting"
3. Allow camera/microphone permissions
4. Use controls at bottom

### Record a Meeting
1. In live meeting, click 📹 Record button
2. Recording saves screen + webcam
3. Stop recording when done
4. View in Meeting Details → Recordings

### Generate AI Minutes
1. Complete the meeting first
2. Go to Meeting Details
3. Click "AI Insights" button
4. Click "Generate AI MoM"
5. Wait for AI to process (~10-30 seconds)

### Create Action Items
**Manual:**
1. Meeting Details → Action Items section
2. Click "Add Action Item"
3. Fill in details and assign

**AI-Powered:**
1. Meeting Details → "AI Insights"
2. Click "Extract Actions"
3. AI creates action items automatically

---

## 🎥 Live Meeting Controls

| Button | Function |
|--------|----------|
| 🎤 | Toggle microphone on/off |
| 📹 | Toggle camera on/off |
| 🖥️ | Start/stop screen sharing |
| ✋ | Raise hand |
| 😊 | Send reactions (6 emojis) |
| 👥 | Show/hide participants |
| ⋮ | More options menu |
| 📹 | Start/stop recording |
| ☎️ | End call |

### Video Controls
- **Drag**: Click and drag video to move
- **Resize**: Drag corner handle to resize
- **Range**: 240x135 to 640x360 pixels

---

## 🤖 AI Features Quick Guide

### AI MoM Generation
**What**: Comprehensive meeting minutes with GPT-4
**When**: After meeting completes
**How**: AI Insights → "Generate AI MoM"
**Output**: 
- Executive summary
- Discussion points
- Key decisions
- Action items
- Follow-ups

### Extract Decisions
**What**: Identifies all key decisions made
**When**: After meeting with discussions
**How**: AI Insights → "Extract Decisions"
**Output**: Decision + maker + rationale + impact

### Extract Actions
**What**: Auto-creates action items from content
**When**: After meeting with tasks mentioned
**How**: AI Insights → "Extract Actions"
**Output**: Tasks with suggested assignees & priorities

### Get Recommendations
**What**: AI suggests optimal task assignments
**When**: Need help distributing work
**How**: AI Insights → "Get Recommendations"
**Output**: Tasks matched to participant skills

### Meeting Insights
**What**: Patterns and trends across all meetings
**When**: Want to see organizational insights
**How**: Sidebar → "AI Insights"
**Output**:
- Frequent topics
- Trends
- Bottlenecks
- Recurring issues

---

## 🔧 Troubleshooting

### AI Features Not Working
1. Check AI service is running (port 8000)
2. Visit http://localhost:8000/api/ai/health
3. Verify OpenAI API key in `ai-service/.env`

### Video Not Working
1. Allow browser camera/microphone permissions
2. Check no other app is using camera
3. Refresh page and try again

### Recording Failed
1. Start screen sharing first
2. Turn on camera
3. Then click Record button

### Slow Performance
1. Close unused browser tabs
2. Stop screen sharing when not needed
3. Check internet connection

---

## 📍 Important URLs

| Service | URL | Purpose |
|---------|-----|---------|
| Frontend | http://localhost:5173 | Main application |
| Backend | http://localhost:5000 | API server |
| AI Service | http://localhost:8000 | AI features |
| AI Docs | http://localhost:8000/docs | API documentation |
| MongoDB | mongodb://localhost:27017 | Database |

---

## 🎨 UI Navigation

```
├── 🏠 Dashboard          → Overview & upcoming meetings
├── 📅 Meetings          → All meetings list
├── 📊 Analytics         → Statistics & reports
├── 🤖 AI Insights       → Organization-wide insights (NEW)
├── 👥 Directory         → Team members
└── 👤 Profile           → User settings & logout
```

---

## ⌨️ Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `Ctrl + M` | Mute/unmute microphone |
| `Ctrl + E` | Turn camera on/off |
| `Ctrl + D` | Start/stop screen share |
| `Space` | Push to talk (in muted state) |

*(Coming soon)*

---

## 🎯 Best Practices

### Before Meeting
- ✅ Test camera and microphone
- ✅ Prepare agenda items
- ✅ Invite all participants
- ✅ Set clear meeting objectives

### During Meeting
- ✅ Start recording for AI analysis
- ✅ Use collaborative notes
- ✅ Take key decision points
- ✅ Use reactions for engagement

### After Meeting
- ✅ Generate AI minutes
- ✅ Extract and assign action items
- ✅ Share recording with participants
- ✅ Review AI recommendations

---

## 💡 Pro Tips

1. **Better AI Minutes**: Include detailed notes during meeting
2. **Faster Analysis**: Mention names when discussing actions
3. **Better Insights**: Complete meetings regularly
4. **Organized Recordings**: Name recordings descriptively
5. **Efficient Meetings**: Use raise hand feature
6. **Clear Communication**: Use reactions to show agreement

---

## 🆘 Get Help

### Service Status Check
```bash
# Check all services
netstat -ano | findstr "5173 5000 8000 27017"
```

### Restart Services
```bash
# Stop all (Ctrl+C in each terminal)
# Then run:
start-all.bat
```

### Clear Cache
```bash
# Frontend
cd frontend
rm -rf node_modules .vite
npm install

# Backend  
cd backend
rm -rf node_modules
npm install
```

---

## 📞 Support

- **Documentation**: See README.md, AI-SERVICE-GUIDE.md
- **API Docs**: http://localhost:8000/docs
- **Logs**: Check terminal windows for errors

---

**Version**: 1.0.0 | **Status**: ✅ Production Ready

*For detailed documentation, see the full README.md and AI-SERVICE-GUIDE.md*
