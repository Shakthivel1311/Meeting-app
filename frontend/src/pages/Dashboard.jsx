import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import Header from '../components/Header';
import { useAuth } from '../context/AuthContext';
import { analyticsService } from '../services/analyticsService';
import { meetingService } from '../services/meetingService';
import { Calendar, Clock, CheckCircle, Plus, FileText } from 'lucide-react';
import { format } from 'date-fns';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const data = await analyticsService.getDashboardAnalytics();
      setAnalytics(data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="p-8 animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2 mb-8"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="h-32 bg-gray-200 rounded"></div>
            <div className="h-32 bg-gray-200 rounded"></div>
            <div className="h-32 bg-gray-200 rounded"></div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <Header 
        title={`Good ${getGreeting()}, ${user?.name?.split(' ')[0]}!`}
        subtitle="Welcome back to your UniMeet AI dashboard. Here's your overview."
        action={
          <button
            onClick={() => navigate('/meetings/create')}
            className="btn-primary flex items-center gap-2"
          >
            <Plus size={20} />
            Create New Meeting
          </button>
        }
      />

      <div className="p-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Upcoming Meetings */}
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Upcoming Meetings</p>
                <p className="text-sm text-gray-500 mt-1">In the next 7 days</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <Calendar className="text-blue-600" size={24} />
              </div>
            </div>
            <p className="text-4xl font-bold text-gray-900 mt-4">
              {analytics?.upcomingMeetingsCount || 0}
            </p>
          </div>

          {/* Action Item Progress */}
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Action Item Progress</p>
                <p className="text-sm text-gray-500 mt-1">of tasks completed</p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <CheckCircle className="text-green-600" size={24} />
              </div>
            </div>
            <div className="mt-4">
              <p className="text-4xl font-bold text-gray-900">
                {analytics?.actionItemProgress || 0}%
              </p>
              <div className="w-full bg-gray-200 rounded-full h-2 mt-3">
                <div 
                  className="bg-green-600 h-2 rounded-full transition-all"
                  style={{ width: `${analytics?.actionItemProgress || 0}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Schedule New Meeting */}
          <div className="card bg-primary-50 border-2 border-primary-200 cursor-pointer hover:bg-primary-100 transition-colors"
               onClick={() => navigate('/meetings/create')}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-primary-900 font-semibold">Schedule New Meeting</p>
                <p className="text-sm text-primary-700 mt-1">Initiate a new meeting session</p>
              </div>
              <div className="p-3 bg-primary-600 rounded-lg">
                <Plus className="text-white" size={24} />
              </div>
            </div>
            <button className="mt-4 text-primary-600 font-medium hover:text-primary-700">
              Click to schedule →
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="card mb-8">
          <input
            type="text"
            placeholder="Search dashboard content, recent minutes, participants..."
            className="input-field"
          />
        </div>

        {/* Recent Meeting Minutes */}
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Recent Meeting Minutes</h2>
          
          {analytics?.recentMeetings && analytics.recentMeetings.length > 0 ? (
            <div className="space-y-4">
              {analytics.recentMeetings.map((meeting) => (
                <div 
                  key={meeting._id}
                  className="border border-gray-200 rounded-lg p-4 hover:border-primary-300 hover:shadow-md transition-all cursor-pointer"
                  onClick={() => navigate(`/meetings/${meeting._id}`)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <FileText className="text-gray-400 mt-1" size={20} />
                      <div>
                        <h3 className="font-semibold text-gray-900">{meeting.title}</h3>
                        <p className="text-sm text-gray-600 mt-1">
                          {format(new Date(meeting.date), 'MMMM dd, yyyy')} • {meeting.organizer?.name}
                        </p>
                      </div>
                    </div>
                    <button className="btn-secondary text-sm">
                      View Minutes
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <FileText className="mx-auto mb-4 text-gray-400" size={48} />
              <p>No recent meeting minutes available</p>
              <button 
                onClick={() => navigate('/meetings')}
                className="btn-primary mt-4"
              >
                View All Meetings
              </button>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'morning';
  if (hour < 18) return 'afternoon';
  return 'evening';
};

export default Dashboard;
