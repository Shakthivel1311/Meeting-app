# How to Test AI Features - Quick Guide

## Option 1: Complete an Existing Meeting

1. **Login to the app** (http://localhost:5174)
2. **Go to Meetings page**
3. **Click on any meeting**
4. **Click "Start Meeting"** button
5. **Join the live meeting**
6. **End the meeting** - this will mark it as "completed"
7. **Go back to Meeting Details**
8. **NOW YOU'LL SEE**: "AI Insights" button appears! 🎉

## Option 2: Use MongoDB to Mark Meeting as Completed

If backend is running, you can mark a meeting as completed:

```javascript
// In MongoDB Compass or mongosh:
db.meetings.updateOne(
  { _id: ObjectId("YOUR_MEETING_ID") },
  {
    $set: {
      status: "completed",
      transcript:
        "This is a sample meeting discussion about project planning and deadlines.",
      notes: "Team discussed Q1 goals and assigned action items.",
    },
  },
);
```

## Option 3: Create Meeting via API with "completed" status

```bash
# Using curl or Postman
POST http://localhost:5000/api/meetings
{
  "title": "Test AI Features Meeting",
  "description": "Meeting to test AI capabilities",
  "date": "2026-02-03",
  "time": "10:00 AM",
  "status": "completed",
  "transcript": "We discussed project milestones, assigned tasks to team members, and decided to implement new AI features by next week.",
  "notes": "Important decisions: Use GPT-4 for analysis, Complete testing by Friday"
}
```

## What You'll See After Meeting is "Completed":

### 1. Meeting Details Page

- ✅ **AI Insights** button (purple gradient)
- ✅ **Generate AI Minutes** button

### 2. AI Insights Page (`/meetings/:id/ai-insights`)

Shows 4 action buttons:

- 🤖 **Generate AI MoM** - Creates comprehensive minutes
- 📋 **Extract Decisions** - Lists all key decisions
- ✨ **Extract Actions** - Auto-creates action items
- 🎯 **Get Recommendations** - AI suggests optimal task assignments

### 3. Global Insights Page (`/insights`)

Click "AI Insights" in sidebar to see:

- 📊 Frequently discussed topics
- 📈 Meeting trends and patterns
- 🚧 Identified bottlenecks
- 🔄 Recurring issues with resolutions

## Start AI Service (if not running)

```bash
cd ai-service
python main.py
```

Or use the automated script:

```bash
start-all.bat
```

## Verify AI Service is Running

Visit: http://localhost:8000

You should see: "UniMeet AI Service is Running"

## Test AI Endpoints Directly

Visit: http://localhost:8000/docs

This shows all 7 AI endpoints with interactive testing!

---

## Current AI Features Implemented:

✅ Speech-to-text transcription
✅ AI Meeting Minutes generation
✅ Decision extraction
✅ Action item extraction  
✅ Smart task recommendations
✅ Pattern analysis & insights
✅ Recurring issue detection

**The features are fully implemented - you just need a completed meeting to test them!**
