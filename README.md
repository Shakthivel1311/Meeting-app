# UniMeet AI - Intelligent Meeting Management System

An AI-powered meeting management application with OpenAI GPT-4 integration for automatic meeting minutes generation, advanced AI insights, action item tracking, and Google Meet-like video conferencing.

## 🌟 Features

### Core Features
- 🎯 **Dashboard**: Overview of upcoming meetings, action items progress, and quick access
- 📅 **Meeting Scheduling**: Create and manage meetings with agenda and participant invitations
- 👥 **Directory**: Search and manage university personnel (faculty, students, admins)
- 🎥 **Live Meetings**: Google Meet-like interface with video, screen sharing, and collaboration
- ✅ **Action Items**: Track and assign action items with status monitoring
- 📊 **Analytics**: Meeting insights and performance metrics

### Advanced AI Features (NEW!)
- 🤖 **AI Meeting Minutes**: Comprehensive MoM generation with GPT-4
- 🎙️ **Speech-to-Text**: Automatic transcription using OpenAI Whisper
- 📋 **Decision Extraction**: AI identifies and documents key decisions
- ✨ **Action Item Extraction**: Automatically creates tasks from meeting content
- 🎯 **Smart Recommendations**: AI suggests tasks with optimal assignees
- 📈 **Meeting Insights**: Trend analysis, bottleneck detection, and pattern recognition
- 🔄 **Repeated Issue Detection**: Identifies recurring problems with resolutions

### Live Meeting Features
- 📹 **HD Video**: 1280x720 webcam capture
- 🖥️ **Screen Sharing**: Full screen sharing with audio
- 🎬 **Recording**: Combined screen + webcam picture-in-picture
- 🎯 **Draggable Video**: Move and resize webcam feed
- 💬 **Real-time Chat**: Instant messaging during meetings
- ✋ **Raise Hand**: Visual indicator for speaking requests
- 😊 **Reactions**: 6 emoji reactions with auto-clear
- 📝 **Collaborative Notes**: Shared note-taking
- 👥 **Participants List**: Live participant tracking

## 🏗️ Architecture

### Three-Tier Microservices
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

## 💻 Tech Stack

### Frontend (React)
- React 18.2.0 with Vite 5.0.11
- React Router 6.21.1
- Tailwind CSS 3.4.1
- Socket.io Client 4.6.1
- Axios 1.6.5
- Lucide React Icons
- Lazy Loading & Code Splitting

### Backend (Node.js)
- Express.js 4.18.2
- MongoDB & Mongoose 8.0.3
- Socket.io 4.6.1
- JWT Authentication
- bcryptjs
- OpenAI API Integration

### AI Service (Python - NEW!)
- FastAPI 0.109.0
- OpenAI 1.10.0 (GPT-4, Whisper)
- NLTK 3.8.1
- spaCy 3.7.2
- scikit-learn 1.4.0
- PyMongo 4.6.1

## 🚀 Quick Start

### Prerequisites
- Node.js (v18 or higher)
- Python 3.8+
- MongoDB (local or MongoDB Atlas)
- OpenAI API Key

### Option 1: Automated Setup (Recommended)

1. **Install Dependencies**
   ```bash
   npm run install:all
   cd ai-service
   install.bat     # Windows
   ```

2. **Configure Environment**
   - Copy `backend/.env.example` to `backend/.env`
   - Copy `ai-service/.env.example` to `ai-service/.env`
   - Add your OpenAI API key to both files

3. **Start All Services**
   ```bash
   start-all.bat   # Windows (runs all 3 services)
   ```

### Option 2: Manual Setup

1. **Backend Setup**
   ```bash
   cd backend
   npm install
   # Configure .env file
   npm run dev
   ```

2. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   # Configure .env file
   npm run dev
   ```

3. **AI Service Setup**
   ```bash
   cd ai-service
   pip install -r requirements.txt
   python -m spacy download en_core_web_sm
   python main.py
   ```

### Access the Application
- 🌐 **Frontend**: http://localhost:5173
- 🔧 **Backend API**: http://localhost:5000
- 🤖 **AI Service**: http://localhost:8000
- 📚 **AI Docs**: http://localhost:8000/docs

## ⚙️ Environment Variables

### Backend (.env)
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/unimeet-ai
JWT_SECRET=your-secret-key
OPENAI_API_KEY=your-openai-api-key
CLIENT_URL=http://localhost:5173
AI_SERVICE_URL=http://localhost:8000
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:5000
VITE_SOCKET_URL=http://localhost:5000
```

### AI Service (.env)
```env
OPENAI_API_KEY=your-openai-api-key
MONGODB_URI=mongodb://localhost:27017/unimeet-ai
PORT=8000
```

## 📁 Project Structure

```
unimeet-ai/
├── backend/                 # Node.js Express Backend
│   ├── src/
│   │   ├── controllers/     # API route controllers
│   │   ├── models/          # MongoDB Mongoose models
│   │   ├── routes/          # Express routes
│   │   ├── middleware/      # Auth & validation
│   │   ├── services/        # Business logic & AI integration
│   │   │   ├── ai.service.js         # OpenAI GPT-4o
│   │   │   └── ai-python.service.js  # Python AI service client
│   │   ├── utils/           # Helper functions & socket.io
│   │   └── server.js        # Express app entry point
│   └── package.json
│
├── frontend/                # React Frontend
│   ├── src/
│   │   ├── components/      # Reusable React components
│   │   ├── pages/           # Page components
│   │   │   ├── Dashboard.jsx
│   │   │   ├── LiveMeeting.jsx       # Google Meet-like interface
│   │   │   ├── AIInsights.jsx        # AI analysis page (NEW)
│   │   │   └── MeetingInsights.jsx   # Insights dashboard (NEW)
│   │   ├── services/        # API service layer
│   │   ├── context/         # React Context (Auth)
│   │   └── App.jsx          # Main app with routing
│   └── package.json
│
├── ai-service/              # Python FastAPI AI Service (NEW)
│   ├── main.py              # FastAPI application
│   ├── requirements.txt     # Python dependencies
│   ├── .env                 # Environment config
│   ├── install.bat          # Windows installer
│   ├── run.bat              # Windows starter
│   ├── test_service.py      # Test suite
│   └── README.md            # AI service docs
│
├── start-all.bat            # Start all services (Windows)
├── AI-SERVICE-GUIDE.md      # Complete AI deployment guide
├── FEATURES-SUMMARY.md      # Comprehensive feature list
├── README.md                # This file
└── package.json             # Root package scripts
```

## 🎯 How to Use AI Features

### 1. Generate AI Meeting Minutes
- Complete a meeting
- Navigate to Meeting Details
- Click "AI Insights" button
- Click "Generate AI MoM"
- View comprehensive minutes with decisions and actions

### 2. Extract Decisions & Actions
- From AI Insights page
- Click "Extract Decisions" for key decisions
- Click "Extract Actions" to auto-create action items
- Click "Get Recommendations" for AI task suggestions

### 3. View Organization Insights
- Navigate to "AI Insights" from sidebar
- Select time period (7/30/90 days)
- View:
  - Frequently discussed topics
  - Key trends and patterns
  - Identified bottlenecks
  - Recurring issues with resolutions

## 📚 API Documentation

### Node.js Backend API
- `/api/auth/*` - Authentication
- `/api/users/*` - User management
- `/api/meetings/*` - Meeting CRUD
- `/api/action-items/*` - Action items
- `/api/analytics/*` - Analytics
- `/api/ai/*` - AI features (NEW)

### Python AI Service API
Interactive docs: http://localhost:8000/docs

- `POST /api/ai/transcribe` - Speech-to-text
- `POST /api/ai/generate-mom` - Generate minutes
- `POST /api/ai/extract-decisions` - Extract decisions
- `POST /api/ai/extract-actions` - Extract actions
- `POST /api/ai/recommend-actions` - Recommend tasks
- `POST /api/ai/analyze-insights` - Analyze patterns
- `POST /api/ai/detect-repeated-issues` - Find recurring issues
- `GET /api/ai/health` - Health check

## 🧪 Testing

### Test AI Service
```bash
cd ai-service
python test_service.py
```

### Test Backend
```bash
cd backend
npm test
```

### Test Frontend
```bash
cd frontend
npm test
```

## 🔒 Security

- JWT token-based authentication
- Password hashing with bcryptjs
- CORS protection
- Environment variable configuration
- Input validation
- Secure file uploads

⚠️ **Important**: Never commit `.env` files with real API keys!

## 📈 Performance

- Lazy loading for all pages
- Code splitting (vendor chunks)
- React.memo for components
- MongoDB indexing
- Socket.io optimization
- AI response caching (planned)

## 🐛 Troubleshooting

### AI Service Won't Start
```bash
# Check Python version
python --version

# Reinstall dependencies
cd ai-service
pip install -r requirements.txt
```

### Backend Connection Issues
- Verify MongoDB is running
- Check environment variables
- Ensure ports 5000, 5173, 8000 are available

### Frontend Build Errors
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```

## 📖 Documentation

- **AI Service Guide**: See [AI-SERVICE-GUIDE.md](AI-SERVICE-GUIDE.md)
- **Feature Summary**: See [FEATURES-SUMMARY.md](FEATURES-SUMMARY.md)
- **AI Service Docs**: http://localhost:8000/docs (when running)

## 🚀 Deployment

### Production Checklist
- [ ] Regenerate OpenAI API key
- [ ] Set up environment variables
- [ ] Configure CORS for production domain
- [ ] Set up MongoDB Atlas
- [ ] Deploy backend to cloud (Heroku/AWS/GCP)
- [ ] Deploy frontend to Vercel/Netlify
- [ ] Deploy AI service to cloud (Render/Railway)
- [ ] Set up monitoring
- [ ] Configure CI/CD pipeline

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License.

## 👥 Authors

- Development Team
- AI Integration Team

## 🙏 Acknowledgments

- OpenAI for GPT-4 and Whisper APIs
- React and FastAPI communities
- All contributors and testers

---

**Status**: ✅ Feature Complete | 🚀 Ready for Deployment

For detailed setup instructions, see [AI-SERVICE-GUIDE.md](AI-SERVICE-GUIDE.md)
│   │   ├── pages/          # Page components
│   │   ├── services/       # API services
│   │   ├── context/        # React Context
│   │   ├── hooks/          # Custom hooks
│   │   └── App.jsx         # Main app component
│   └── package.json
└── package.json
```

## API Documentation

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Meetings
- `GET /api/meetings` - Get all meetings
- `POST /api/meetings` - Create meeting
- `GET /api/meetings/:id` - Get meeting details
- `PUT /api/meetings/:id` - Update meeting
- `DELETE /api/meetings/:id` - Delete meeting
- `POST /api/meetings/:id/generate-minutes` - Generate AI minutes

### Users
- `GET /api/users` - Get all users (directory)
- `GET /api/users/:id` - Get user details

### Action Items
- `GET /api/action-items` - Get all action items
- `POST /api/action-items` - Create action item
- `PUT /api/action-items/:id` - Update action item status

## Socket.io Events

- `join-meeting` - Join a meeting room
- `leave-meeting` - Leave a meeting room
- `chat-message` - Send/receive chat messages
- `note-update` - Real-time collaborative notes
- `participant-joined` - Notification when participant joins
- `participant-left` - Notification when participant leaves

## License

MIT
