# 🚀 Deployment Checklist

## Pre-Deployment

### Security
- [ ] Regenerate OpenAI API key (current key exposed in conversation)
- [ ] Change JWT_SECRET to strong random string
- [ ] Update all `.env` files with production values
- [ ] Remove all console.log statements from production code
- [ ] Add rate limiting to API endpoints
- [ ] Implement request validation on all endpoints
- [ ] Set up HTTPS/SSL certificates
- [ ] Configure CORS for production domains only
- [ ] Enable MongoDB authentication
- [ ] Add input sanitization

### Code Quality
- [ ] Run linter: `npm run lint`
- [ ] Fix all TypeScript/ESLint warnings
- [ ] Remove unused dependencies
- [ ] Optimize bundle size
- [ ] Test all features end-to-end
- [ ] Review and update error messages
- [ ] Add proper error boundaries in React
- [ ] Test on different browsers

### Documentation
- [ ] Update README with production URLs
- [ ] Document all API endpoints
- [ ] Create user guide
- [ ] Add deployment guide
- [ ] Document environment variables
- [ ] Create troubleshooting guide

## Local Testing

### Frontend
```bash
cd frontend
npm run build
npm run preview
# Test at http://localhost:4173
```

### Backend
```bash
cd backend
npm test
# Check all tests pass
```

### AI Service
```bash
cd ai-service
python test_service.py
# Verify all tests pass
```

### Integration Tests
- [ ] Test user registration and login
- [ ] Create and join a meeting
- [ ] Test video and screen sharing
- [ ] Record a meeting
- [ ] Generate AI minutes
- [ ] Extract decisions and actions
- [ ] View meeting insights
- [ ] Test all API endpoints
- [ ] Check Socket.io real-time features

## Database Setup

### MongoDB Atlas (Recommended)
1. [ ] Create MongoDB Atlas account
2. [ ] Create new cluster
3. [ ] Whitelist deployment IPs
4. [ ] Create database user
5. [ ] Get connection string
6. [ ] Update MONGODB_URI in all .env files
7. [ ] Test connection
8. [ ] Set up automated backups

### Indexes (if not auto-created)
```javascript
// Run in MongoDB shell
db.meetings.createIndex({ date: 1, status: 1 });
db.meetings.createIndex({ organizer: 1 });
db.meetings.createIndex({ "participants.user": 1 });
db.actionitems.createIndex({ meeting: 1, status: 1 });
db.users.createIndex({ email: 1 }, { unique: true });
```

## Backend Deployment

### Option 1: Heroku
```bash
# Install Heroku CLI
# Login
heroku login

# Create app
heroku create unimeet-backend

# Set environment variables
heroku config:set MONGODB_URI=<your-uri>
heroku config:set JWT_SECRET=<your-secret>
heroku config:set OPENAI_API_KEY=<your-key>
heroku config:set CLIENT_URL=<frontend-url>
heroku config:set AI_SERVICE_URL=<ai-service-url>

# Deploy
git subtree push --prefix backend heroku main

# Check logs
heroku logs --tail
```

### Option 2: Railway
1. [ ] Connect GitHub repository
2. [ ] Select backend directory
3. [ ] Set environment variables
4. [ ] Deploy automatically on push
5. [ ] Get deployment URL

### Option 3: AWS EC2
1. [ ] Launch EC2 instance (Ubuntu)
2. [ ] Install Node.js and npm
3. [ ] Install PM2: `npm install -g pm2`
4. [ ] Clone repository
5. [ ] Install dependencies
6. [ ] Set environment variables
7. [ ] Start with PM2: `pm2 start src/server.js --name unimeet-backend`
8. [ ] Configure nginx as reverse proxy
9. [ ] Set up SSL with Let's Encrypt

## Frontend Deployment

### Option 1: Vercel (Recommended)
```bash
# Install Vercel CLI
npm install -g vercel

# Login
vercel login

# Deploy
cd frontend
vercel --prod

# Set environment variables in Vercel dashboard
# - VITE_API_URL
# - VITE_SOCKET_URL
```

### Option 2: Netlify
1. [ ] Connect GitHub repository
2. [ ] Set build command: `npm run build`
3. [ ] Set publish directory: `dist`
4. [ ] Add environment variables
5. [ ] Deploy

### Option 3: AWS S3 + CloudFront
```bash
# Build
cd frontend
npm run build

# Upload to S3
aws s3 sync dist/ s3://unimeet-frontend

# Configure CloudFront
# - Create distribution
# - Point to S3 bucket
# - Set default root object: index.html
# - Configure custom domain
```

## AI Service Deployment

### Option 1: Render
1. [ ] Create new Web Service
2. [ ] Connect GitHub repository
3. [ ] Set root directory: `ai-service`
4. [ ] Set build command: `pip install -r requirements.txt`
5. [ ] Set start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
6. [ ] Add environment variables:
   - OPENAI_API_KEY
   - MONGODB_URI
7. [ ] Deploy

### Option 2: Railway
1. [ ] Connect repository
2. [ ] Select ai-service directory
3. [ ] Railway auto-detects Python
4. [ ] Set environment variables
5. [ ] Deploy

### Option 3: AWS Lambda (Serverless)
```bash
# Install Mangum adapter
pip install mangum

# Modify main.py
from mangum import Mangum
handler = Mangum(app)

# Deploy with AWS SAM or Serverless Framework
```

### Option 4: Docker Container
```dockerfile
# Create Dockerfile in ai-service/
FROM python:3.9-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
RUN python -m spacy download en_core_web_sm

COPY . .

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

```bash
# Build and run
docker build -t unimeet-ai .
docker run -p 8000:8000 --env-file .env unimeet-ai

# Push to registry
docker tag unimeet-ai:latest <your-registry>/unimeet-ai:latest
docker push <your-registry>/unimeet-ai:latest
```

## Environment Variables Setup

### Production .env Files

**Backend (.env)**
```env
PORT=5000
MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/unimeet-ai
JWT_SECRET=<generate-strong-random-string>
OPENAI_API_KEY=<new-openai-key>
CLIENT_URL=https://unimeet-ai.vercel.app
AI_SERVICE_URL=https://unimeet-ai-service.onrender.com
NODE_ENV=production
```

**Frontend (.env.production)**
```env
VITE_API_URL=https://unimeet-backend.herokuapp.com
VITE_SOCKET_URL=https://unimeet-backend.herokuapp.com
```

**AI Service (.env)**
```env
OPENAI_API_KEY=<new-openai-key>
MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/unimeet-ai
PORT=8000
ENVIRONMENT=production
```

## DNS & Domain Setup

### Custom Domain (Optional)
1. [ ] Purchase domain (e.g., unimeet.ai)
2. [ ] Configure DNS records:
   - A record: `@` → Frontend IP
   - A record: `api` → Backend IP
   - A record: `ai` → AI Service IP
3. [ ] Set up SSL certificates
4. [ ] Update CORS origins
5. [ ] Update environment variables

### SSL/TLS
- [ ] Use Let's Encrypt for free SSL
- [ ] Or cloud provider SSL (Vercel, Netlify auto-SSL)
- [ ] Ensure all services use HTTPS
- [ ] Update Socket.io to use secure websockets (wss://)

## Monitoring & Logging

### Application Monitoring
- [ ] Set up error tracking (Sentry)
- [ ] Configure application logs
- [ ] Set up uptime monitoring (UptimeRobot)
- [ ] Configure performance monitoring
- [ ] Set up alerts for errors

### Database Monitoring
- [ ] MongoDB Atlas monitoring dashboard
- [ ] Set up alerts for high CPU/memory
- [ ] Monitor query performance
- [ ] Set up automated backups

### AI Service Monitoring
- [ ] Monitor OpenAI API usage
- [ ] Track response times
- [ ] Set up budget alerts
- [ ] Monitor error rates

## Performance Optimization

### CDN Setup
- [ ] Configure CloudFlare or CloudFront
- [ ] Enable caching for static assets
- [ ] Optimize images with CDN
- [ ] Enable gzip/brotli compression

### Backend Optimization
- [ ] Enable response compression
- [ ] Set up Redis for caching
- [ ] Optimize database queries
- [ ] Configure connection pooling

### Frontend Optimization
- [ ] Verify code splitting is working
- [ ] Check bundle sizes
- [ ] Optimize images
- [ ] Enable service worker for PWA

## Scaling Strategy

### Horizontal Scaling
- [ ] Set up load balancer
- [ ] Configure auto-scaling
- [ ] Use managed services for scaling

### Database Scaling
- [ ] MongoDB Atlas auto-scaling
- [ ] Set up read replicas
- [ ] Configure sharding if needed

### Caching Layer
- [ ] Set up Redis for sessions
- [ ] Cache frequent AI requests
- [ ] Implement CDN caching

## CI/CD Pipeline

### GitHub Actions
```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [ main ]

jobs:
  deploy-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy to Heroku
        # ... deployment steps

  deploy-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy to Vercel
        # ... deployment steps

  deploy-ai-service:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy to Render
        # ... deployment steps
```

## Post-Deployment

### Verification
- [ ] Test all features on production
- [ ] Verify all API endpoints
- [ ] Test AI features with real OpenAI key
- [ ] Check Socket.io connections
- [ ] Test video recording and playback
- [ ] Verify database connections
- [ ] Test user authentication
- [ ] Check email notifications (if implemented)

### Documentation Updates
- [ ] Update README with production URLs
- [ ] Document deployment process
- [ ] Create runbook for common issues
- [ ] Update API documentation

### User Onboarding
- [ ] Create welcome email
- [ ] Prepare user guide
- [ ] Set up support channels
- [ ] Create demo video

### Backup & Recovery
- [ ] Test database backup
- [ ] Document recovery process
- [ ] Set up automated backups
- [ ] Test restore procedure

## Maintenance

### Regular Tasks
- [ ] Monitor application logs
- [ ] Check error rates
- [ ] Review OpenAI usage
- [ ] Update dependencies monthly
- [ ] Review security advisories
- [ ] Check database performance
- [ ] Monitor disk usage
- [ ] Review user feedback

### Cost Optimization
- [ ] Review OpenAI API usage
- [ ] Optimize database queries
- [ ] Monitor bandwidth usage
- [ ] Review cloud costs monthly
- [ ] Implement caching to reduce API calls

## Rollback Plan

### If deployment fails:
1. [ ] Revert to previous version
2. [ ] Check logs for errors
3. [ ] Test in staging environment
4. [ ] Fix issues
5. [ ] Re-deploy

### Emergency Contacts
- [ ] Document on-call rotation
- [ ] Set up alerting
- [ ] Create escalation process

## Success Metrics

### Track These KPIs:
- [ ] User registration rate
- [ ] Daily active users
- [ ] Meetings created per day
- [ ] AI features usage
- [ ] Error rate (< 1%)
- [ ] Response time (< 500ms)
- [ ] Uptime (> 99.9%)

---

## Estimated Costs (Monthly)

### Infrastructure
- **Vercel (Frontend)**: $0 - $20 (Hobby/Pro)
- **Heroku (Backend)**: $7 - $25 (Eco/Basic)
- **Render (AI Service)**: $7 - $25 (Free/Starter)
- **MongoDB Atlas**: $0 - $25 (Free/Shared)
- **CloudFlare CDN**: $0 (Free)

### APIs
- **OpenAI API**: $50 - $500 (usage-based)
  - GPT-4: ~$0.03/1K tokens
  - Whisper: ~$0.006/minute

### Total Estimate: $64 - $595/month

---

**Status**: Ready for deployment after completing this checklist!

**Priority Items** (Must do before going live):
1. ✅ Regenerate OpenAI API key
2. ✅ Set up MongoDB Atlas
3. ✅ Deploy backend
4. ✅ Deploy frontend
5. ✅ Deploy AI service
6. ✅ Test all features
7. ✅ Set up monitoring

Good luck with your deployment! 🚀
