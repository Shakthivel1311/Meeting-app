const axios = require('axios');

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

class AIService {
  // AI MoM Generation
  async transcribeAudio(audioFile) {
    try {
      const formData = new FormData();
      formData.append('file', audioFile);
      
      const response = await axios.post(`${AI_SERVICE_URL}/api/ai/transcribe`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      return response.data;
    } catch (error) {
      throw new Error(`AI Transcription failed: ${error.message}`);
    }
  }

  async generateMoM(meetingData) {
    try {
      const response = await axios.post(`${AI_SERVICE_URL}/api/ai/generate-mom`, {
        transcript: meetingData.transcript || '',
        chat_messages: meetingData.chatMessages || [],
        notes: meetingData.collaborativeNotes || '',
        participants: meetingData.participants.map(p => p.user?.name || 'Unknown'),
        duration: meetingData.duration || 0
      });
      
      return response.data.mom;
    } catch (error) {
      throw new Error(`AI MoM Generation failed: ${error.message}`);
    }
  }

  async extractDecisions(meetingData) {
    try {
      const response = await axios.post(`${AI_SERVICE_URL}/api/ai/extract-decisions`, {
        transcript: meetingData.transcript || '',
        notes: meetingData.collaborativeNotes || '',
        participants: meetingData.participants.map(p => p.user?.name || 'Unknown')
      });
      
      return response.data.decisions;
    } catch (error) {
      throw new Error(`Decision extraction failed: ${error.message}`);
    }
  }

  async extractActions(meetingData) {
    try {
      const response = await axios.post(`${AI_SERVICE_URL}/api/ai/extract-actions`, {
        transcript: meetingData.transcript || '',
        chat_messages: meetingData.chatMessages || [],
        notes: meetingData.collaborativeNotes || '',
        participants: meetingData.participants.map(p => p.user?.name || 'Unknown')
      });
      
      return response.data.actions;
    } catch (error) {
      throw new Error(`Action extraction failed: ${error.message}`);
    }
  }

  // AI Action Recommendations
  async recommendActions(meetingTranscript, participants, context = '') {
    try {
      const response = await axios.post(`${AI_SERVICE_URL}/api/ai/recommend-actions`, {
        meeting_transcript: meetingTranscript,
        meeting_context: context,
        participants: participants.map(p => ({
          name: p.user?.name || 'Unknown',
          role: p.user?.role || 'Participant',
          email: p.user?.email || ''
        }))
      });
      
      return response.data.recommended_actions;
    } catch (error) {
      throw new Error(`Action recommendation failed: ${error.message}`);
    }
  }

  // AI Meeting Insights
  async analyzeMeetingInsights(meetingHistory, timePeriod = '30days') {
    try {
      const response = await axios.post(`${AI_SERVICE_URL}/api/ai/analyze-insights`, {
        meeting_history: meetingHistory.map(m => ({
          title: m.title,
          date: m.date,
          summary: m.aiMinutes?.summary || m.collaborativeNotes || '',
          participants: m.participants.length
        })),
        time_period: timePeriod
      });
      
      return response.data.insights;
    } catch (error) {
      throw new Error(`Insights analysis failed: ${error.message}`);
    }
  }

  async detectRepeatedIssues(meetingHistory) {
    try {
      const response = await axios.post(`${AI_SERVICE_URL}/api/ai/detect-repeated-issues`, {
        meeting_history: meetingHistory.map(m => ({
          title: m.title,
          date: m.date,
          summary: m.aiMinutes?.summary || m.collaborativeNotes || ''
        }))
      });
      
      return response.data.repeated_issues;
    } catch (error) {
      throw new Error(`Issue detection failed: ${error.message}`);
    }
  }

  async checkHealth() {
    try {
      const response = await axios.get(`${AI_SERVICE_URL}/api/ai/health`);
      return response.data;
    } catch (error) {
      return { status: 'unavailable', error: error.message };
    }
  }
}

module.exports = new AIService();
