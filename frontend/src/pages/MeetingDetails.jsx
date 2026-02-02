import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import Header from '../components/Header';
import { meetingService } from '../services/meetingService';
import { actionItemService } from '../services/actionItemService';
import { Calendar, Clock, Users, FileText, Sparkles, Video, Edit, Trash2, Brain } from 'lucide-react';
import { format } from 'date-fns';

const MeetingDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [meeting, setMeeting] = useState(null);
  const [actionItems, setActionItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generatingMinutes, setGeneratingMinutes] = useState(false);

  useEffect(() => {
    fetchMeetingDetails();
  }, [id]);

  const fetchMeetingDetails = async () => {
    try {
      const [meetingData, actionItemsData] = await Promise.all([
        meetingService.getMeeting(id),
        actionItemService.getActionItemsByMeeting(id)
      ]);
      setMeeting(meetingData.meeting);
      setActionItems(actionItemsData.actionItems);
    } catch (error) {
      console.error('Error fetching meeting details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateMinutes = async () => {
    setGeneratingMinutes(true);
    try {
      const response = await meetingService.generateMinutes(id);
      setMeeting({ ...meeting, aiMinutes: response.aiMinutes });
    } catch (error) {
      console.error('Error generating minutes:', error);
      alert('Failed to generate minutes');
    } finally {
      setGeneratingMinutes(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="p-8 animate-pulse">
          <div className="h-10 bg-gray-200 rounded w-1/2 mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/3 mb-8"></div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <div className="h-64 bg-gray-200 rounded mb-6"></div>
              <div className="h-48 bg-gray-200 rounded"></div>
            </div>
            <div className="h-96 bg-gray-200 rounded"></div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!meeting) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-screen">
          <div className="text-xl text-gray-600">Meeting not found</div>
        </div>
      </Layout>
    );
  }

  const getStatusColor = (status) => {
    const colors = {
      scheduled: 'bg-blue-100 text-blue-800',
      'in-progress': 'bg-green-100 text-green-800',
      completed: 'bg-gray-100 text-gray-800',
      cancelled: 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  return (
    <Layout>
      <Header 
        title={meeting.title}
        subtitle={`${format(new Date(meeting.date), 'MMMM dd, yyyy')} at ${meeting.time}`}
      />

      <div className="p-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Meeting Info */}
            <div className="card">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Meeting Information</h2>
                <span className={`px-4 py-2 rounded-full text-sm font-medium ${getStatusColor(meeting.status)}`}>
                  {meeting.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="flex items-center gap-3">
                  <Calendar className="text-gray-400" size={20} />
                  <div>
                    <p className="text-sm text-gray-600">Date</p>
                    <p className="font-medium">{format(new Date(meeting.date), 'MMMM dd, yyyy')}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="text-gray-400" size={20} />
                  <div>
                    <p className="text-sm text-gray-600">Time</p>
                    <p className="font-medium">{meeting.time}</p>
                  </div>
                </div>
              </div>

              {meeting.description && (
                <div className="mb-6">
                  <p className="text-sm text-gray-600 mb-1">Description</p>
                  <p className="text-gray-900">{meeting.description}</p>
                </div>
              )}

              <div className="flex gap-2">
                {meeting.status !== 'completed' && (
                  <button
                    onClick={() => navigate(`/meetings/${id}/live`)}
                    className="btn-primary flex-1 flex items-center justify-center gap-2"
                  >
                    <Video size={20} />
                    {meeting.status === 'in-progress' ? 'Join Meeting' : 'Start Meeting'}
                  </button>
                )}
                
                {meeting.status === 'completed' && (
                  <button
                    onClick={() => navigate(`/meetings/${id}/ai-insights`)}
                    className="btn-primary flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
                  >
                    <Brain size={20} />
                    AI Insights
                  </button>
                )}
              </div>
            </div>

            {/* Agenda */}
            {meeting.agenda && meeting.agenda.length > 0 && (
              <div className="card">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Agenda Items & Discussions</h2>
                <div className="space-y-3">
                  {meeting.agenda.map((item, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                      <div className="w-6 h-6 rounded-full bg-primary-600 text-white flex items-center justify-center text-sm font-semibold">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{item.title}</p>
                        <span className="text-xs text-gray-600">{item.priority} priority</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* AI Minutes */}
            <div className="card">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <Sparkles className="text-primary-600" size={24} />
                  <h2 className="text-xl font-bold text-gray-900">AI Summary: Key Decisions & Highlights</h2>
                </div>
                {!meeting.aiMinutes && meeting.status === 'completed' && (
                  <button
                    onClick={handleGenerateMinutes}
                    disabled={generatingMinutes}
                    className="btn-primary flex items-center gap-2"
                  >
                    <Sparkles size={16} />
                    {generatingMinutes ? 'Generating...' : 'Assign New Action'}
                  </button>
                )}
              </div>

              {meeting.aiMinutes ? (
                <div>
                  {/* Summary */}
                  <div className="bg-blue-50 border-l-4 border-primary-600 p-4 mb-4">
                    <p className="text-gray-900">{meeting.aiMinutes.summary}</p>
                  </div>

                  {/* Key Decisions */}
                  {meeting.aiMinutes.keyDecisions && meeting.aiMinutes.keyDecisions.length > 0 && (
                    <div className="mb-4">
                      <h3 className="font-semibold text-gray-900 mb-2">Key Decisions:</h3>
                      <ul className="list-disc list-inside space-y-1">
                        {meeting.aiMinutes.keyDecisions.map((decision, idx) => (
                          <li key={idx} className="text-gray-700">{decision}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Highlights */}
                  {meeting.aiMinutes.highlights && meeting.aiMinutes.highlights.length > 0 && (
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-2">Highlights:</h3>
                      <ul className="list-disc list-inside space-y-1">
                        {meeting.aiMinutes.highlights.map((highlight, idx) => (
                          <li key={idx} className="text-gray-700">{highlight}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Full Minutes */}
                  {meeting.aiMinutes.fullMinutes && (
                    <div className="mt-6 pt-6 border-t border-gray-200">
                      <h3 className="font-semibold text-gray-900 mb-3">Full Meeting Minutes</h3>
                      <div className="prose max-w-none text-gray-700 whitespace-pre-wrap">
                        {meeting.aiMinutes.fullMinutes}
                      </div>
                    </div>
                  )}

                  <div className="mt-4 pt-4 border-t border-gray-200 flex justify-between items-center">
                    <p className="text-sm text-gray-500">
                      Generated by GPT-4o on {format(new Date(meeting.aiMinutes.generatedAt), 'MMM dd, yyyy')}
                    </p>
                    <button className="btn-secondary text-sm">Edit</button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <Sparkles className="mx-auto mb-4 text-gray-400" size={48} />
                  <p>AI-generated meeting minutes will appear here</p>
                  {meeting.status === 'completed' && (
                    <button
                      onClick={handleGenerateMinutes}
                      disabled={generatingMinutes}
                      className="btn-primary mt-4"
                    >
                      {generatingMinutes ? 'Generating with GPT-4o...' : 'Generate Minutes'}
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Recordings */}
            {meeting.recordings && meeting.recordings.length > 0 && (
              <div className="card">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Meeting Recordings</h2>
                <div className="space-y-3">
                  {meeting.recordings.map((recording) => (
                    <div key={recording._id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-red-100 rounded-lg">
                            <Video className="text-red-600" size={20} />
                          </div>
                          <div>
                            <h3 className="font-medium text-gray-900">{recording.filename}</h3>
                            <p className="text-sm text-gray-500">
                              {format(new Date(recording.recordedAt), 'MMM dd, yyyy • HH:mm')} • 
                              {recording.duration ? ` ${Math.floor(recording.duration / 60)}:${(recording.duration % 60).toString().padStart(2, '0')}` : ''} • 
                              {recording.size ? ` ${(recording.size / 1024 / 1024).toFixed(2)} MB` : ''}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <a
                            href={recording.url}
                            download={recording.filename}
                            className="btn-secondary text-sm"
                          >
                            Download
                          </a>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Action Items */}
            <div className="card">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Action Items</h2>
                <button className="btn-secondary text-sm">Create Action</button>
              </div>

              {actionItems.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <p>No action items yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {actionItems.map((item) => (
                    <div key={item._id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold text-gray-900">{item.title}</h3>
                          <p className="text-sm text-gray-600 mt-1">{item.description}</p>
                          <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                            <span>Assigned to: {item.assignee?.name}</span>
                            <span>•</span>
                            <span>Due: {format(new Date(item.deadline), 'MMM dd, yyyy')}</span>
                          </div>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          item.status === 'Completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {item.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Participants */}
            <div className="card">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Participants</h2>
              <div className="space-y-3">
                {meeting.participants?.map((participant) => (
                  <div key={participant._id} className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary-600 flex items-center justify-center text-white font-semibold">
                      {participant.user?.name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{participant.user?.name}</p>
                      <p className="text-sm text-gray-500">{participant.user?.role}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="card">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
              <div className="space-y-2">
                <button className="btn-secondary w-full text-sm flex items-center justify-center gap-2">
                  <Edit size={16} />
                  Edit Meeting
                </button>
                <button className="w-full flex items-center justify-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors text-sm">
                  <Trash2 size={16} />
                  Delete Meeting
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default MeetingDetails;
