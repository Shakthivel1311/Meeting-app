import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import Header from '../components/Header';
import { analyticsService } from '../services/analyticsService';
import { BarChart3, TrendingUp, Calendar, CheckCircle } from 'lucide-react';

const Analytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const [analyticsData, statsData] = await Promise.all([
        analyticsService.getDashboardAnalytics(),
        analyticsService.getMeetingStatistics()
      ]);
      setAnalytics(analyticsData);
      setStatistics(statsData);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-screen">
          <div className="text-xl text-gray-600">Loading analytics...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <Header title="Analytics" subtitle="Meeting insights and performance metrics" />

      <div className="p-8">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Total Meetings</span>
              <Calendar className="text-primary-600" size={20} />
            </div>
            <p className="text-3xl font-bold text-gray-900">{analytics?.totalMeetings || 0}</p>
            <p className="text-sm text-gray-500 mt-1">All time</p>
          </div>

          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Completed</span>
              <CheckCircle className="text-green-600" size={20} />
            </div>
            <p className="text-3xl font-bold text-gray-900">{analytics?.completedMeetings || 0}</p>
            <p className="text-sm text-gray-500 mt-1">Successfully completed</p>
          </div>

          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Upcoming</span>
              <TrendingUp className="text-blue-600" size={20} />
            </div>
            <p className="text-3xl font-bold text-gray-900">{analytics?.upcomingMeetingsCount || 0}</p>
            <p className="text-sm text-gray-500 mt-1">Next 7 days</p>
          </div>

          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Action Items</span>
              <BarChart3 className="text-purple-600" size={20} />
            </div>
            <p className="text-3xl font-bold text-gray-900">{analytics?.completedActionItems || 0}/{analytics?.totalActionItems || 0}</p>
            <p className="text-sm text-gray-500 mt-1">Completed</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Meetings by Status */}
          <div className="card">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Meetings by Status</h2>
            {statistics?.meetingsByStatus && statistics.meetingsByStatus.length > 0 ? (
              <div className="space-y-4">
                {statistics.meetingsByStatus.map((item) => (
                  <div key={item._id}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-gray-700 capitalize">{item._id || 'Unknown'}</span>
                      <span className="font-semibold text-gray-900">{item.count}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-primary-600 h-2 rounded-full"
                        style={{
                          width: `${(item.count / analytics.totalMeetings) * 100}%`
                        }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">No data available</p>
            )}
          </div>

          {/* Meetings by Department */}
          <div className="card">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Meetings by Department</h2>
            {statistics?.meetingsByDepartment && statistics.meetingsByDepartment.length > 0 ? (
              <div className="space-y-4">
                {statistics.meetingsByDepartment.map((item) => (
                  <div key={item._id}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-gray-700">{item._id || 'Unknown'}</span>
                      <span className="font-semibold text-gray-900">{item.count}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-green-600 h-2 rounded-full"
                        style={{
                          width: `${(item.count / analytics.totalMeetings) * 100}%`
                        }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">No data available</p>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Analytics;
