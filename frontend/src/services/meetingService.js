import api from './api';

export const meetingService = {
  async getAllMeetings(params = {}) {
    const response = await api.get('/meetings', { params });
    return response.data;
  },

  async getMeeting(id) {
    const response = await api.get(`/meetings/${id}`);
    return response.data;
  },

  async createMeeting(meetingData) {
    const response = await api.post('/meetings', meetingData);
    return response.data;
  },

  async updateMeeting(id, updates) {
    const response = await api.put(`/meetings/${id}`, updates);
    return response.data;
  },

  async deleteMeeting(id) {
    const response = await api.delete(`/meetings/${id}`);
    return response.data;
  },

  async generateMinutes(id) {
    const response = await api.post(`/meetings/${id}/generate-minutes`);
    return response.data;
  },

  async updateStatus(id, status) {
    const response = await api.patch(`/meetings/${id}/status`, { status });
    return response.data;
  },

  async addChatMessage(id, message) {
    const response = await api.post(`/meetings/${id}/chat`, { message });
    return response.data;
  },

  async updateNotes(id, notes) {
    const response = await api.put(`/meetings/${id}/notes`, { notes });
    return response.data;
  },

  async uploadRecording(id, recordingData) {
    const response = await api.post(`/meetings/${id}/recordings`, recordingData);
    return response.data;
  },

  async deleteRecording(id, recordingId) {
    const response = await api.delete(`/meetings/${id}/recordings/${recordingId}`);
    return response.data;
  }
};
