import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import Header from '../components/Header';
import { meetingService } from '../services/meetingService';
import { Calendar, Clock, Users, Plus, Filter } from 'lucide-react';
import { format } from 'date-fns';

const Meetings = () => {
  const navigate = useNavigate();
  const [meetings, setMeetings] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchMeetings();
  }, [filter]);

  const fetchMeetings = async () => {
    try {
      const params = {};
      if (filter === 'upcoming') {
        params.upcoming = 'true';
      } else if (filter !== 'all') {
        params.status = filter;
      }

      const data = await meetingService.getAllMeetings(params);
      setMeetings(data.meetings);
    } catch (error) {
      console.error('Error fetching meetings:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      scheduled: 'bg-blue-100 text-blue-800',
      'in-progress': 'bg-green-100 text-green-800',
      completed: 'bg-gray-100 text-gray-800',
      cancelled: 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getPriorityColor = (priority) => {
    const colors = {
      High: 'bg-red-100 text-red-800',
      Medium: 'bg-yellow-100 text-yellow-800',
      Low: 'bg-green-100 text-green-800'
    };
    return colors[priority] || 'bg-gray-100 text-gray-800';
  };

  return (
    <Layout>
      <Header 
        title="Meetings"
        subtitle="Manage and view all your meetings"
        action={
          <button
            onClick={() => navigate('/meetings/create')}
            className="btn-primary flex items-center gap-2"
          >
            <Plus size={20} />
            Create Meeting
          </button>
        }
      />

      <div className="p-8">
        {/* Filter Tabs */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-2 mb-6 flex gap-2">
          {['all', 'upcoming', 'scheduled', 'in-progress', 'completed'].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-4 py-2 rounded-lg font-medium capitalize transition-colors ${
                filter === tab
                  ? 'bg-primary-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {tab.replace('-', ' ')}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-pulse">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white rounded-lg p-6 border border-gray-200">
                <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-2/3"></div>
              </div>
            ))}
          </div>
        ) : meetings.length === 0 ? (
          <div className="card text-center py-12">
            <Calendar className="mx-auto mb-4 text-gray-400" size={64} />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No meetings found</h3>
            <p className="text-gray-600 mb-6">Create your first meeting to get started</p>
            <button
              onClick={() => navigate('/meetings/create')}
              className="btn-primary"
            >
              Create Meeting
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {meetings.map((meeting) => (
              <div
                key={meeting._id}
                className="card hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => navigate(`/meetings/${meeting._id}`)}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      {meeting.title}
                    </h3>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <Calendar size={16} />
                        <span>{format(new Date(meeting.date), 'MMM dd, yyyy')}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock size={16} />
                        <span>{meeting.time}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(meeting.status)}`}>
                      {meeting.status}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getPriorityColor(meeting.priority)}`}>
                      {meeting.priority}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <Users size={16} />
                    <span>{meeting.participants?.length || 0} participants</span>
                  </div>
                  <div>
                    <span className="text-gray-500">•</span>
                    <span className="ml-2">{meeting.department}</span>
                  </div>
                </div>

                {meeting.description && (
                  <p className="mt-3 text-sm text-gray-600 line-clamp-2">
                    {meeting.description}
                  </p>
                )}

                <div className="mt-4 pt-4 border-t border-gray-200 flex items-center justify-between">
                  <div className="text-sm text-gray-600">
                    Organized by <span className="font-medium">{meeting.organizer?.name}</span>
                  </div>
                  {meeting.status === 'scheduled' && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/meetings/${meeting._id}/live`);
                      }}
                      className="btn-primary text-sm"
                    >
                      Start Meeting
                    </button>
                  )}
                  {meeting.status === 'in-progress' && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/meetings/${meeting._id}/live`);
                      }}
                      className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 text-sm"
                    >
                      Join Meeting
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Meetings;
