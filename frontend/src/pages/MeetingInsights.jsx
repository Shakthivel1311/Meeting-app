import React, { useState, useEffect } from 'react';
import { TrendingUp, AlertTriangle, Calendar, BarChart3, Loader, Brain } from 'lucide-react';
import api from '../services/api';

const MeetingInsights = () => {
  const [insights, setInsights] = useState(null);
  const [repeatedIssues, setRepeatedIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timePeriod, setTimePeriod] = useState('30days');

  useEffect(() => {
    fetchInsights();
  }, [timePeriod]);

  const fetchInsights = async () => {
    try {
      setLoading(true);
      
      // Fetch meeting insights
      const insightsResponse = await api.get(`/ai/insights/analyze?timePeriod=${timePeriod}`);
      setInsights(insightsResponse.data.insights);

      // Fetch repeated issues
      const issuesResponse = await api.get('/ai/insights/repeated-issues');
      setRepeatedIssues(issuesResponse.data.repeatedIssues);
    } catch (error) {
      console.error('Error fetching insights:', error);
      alert('Failed to fetch insights. Make sure the Python AI service is running on port 8000.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Brain className="w-8 h-8 text-indigo-600" />
              <h1 className="text-3xl font-bold text-gray-900">Meeting Insights</h1>
            </div>
            <p className="text-gray-600">AI-powered analysis of your meeting patterns and trends</p>
          </div>
          
          {/* Time Period Selector */}
          <select
            value={timePeriod}
            onChange={(e) => setTimePeriod(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          >
            <option value="7days">Last 7 Days</option>
            <option value="30days">Last 30 Days</option>
            <option value="90days">Last 90 Days</option>
          </select>
        </div>
      </div>

      {/* Meeting Trends */}
      {insights && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* Frequent Topics */}
            {insights.frequent_topics && insights.frequent_topics.length > 0 && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <TrendingUp className="w-6 h-6 text-green-600" />
                  Frequently Discussed Topics
                </h2>
                <div className="space-y-3">
                  {insights.frequent_topics.map((topic, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-gray-700">{topic.topic}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-32 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-green-600 h-2 rounded-full"
                            style={{ width: `${(topic.frequency / insights.frequent_topics[0].frequency) * 100}%` }}
                          />
                        </div>
                        <span className="text-sm text-gray-600 w-12 text-right">{topic.frequency}x</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Trends */}
            {insights.trends && insights.trends.length > 0 && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <BarChart3 className="w-6 h-6 text-blue-600" />
                  Key Trends
                </h2>
                <ul className="space-y-3">
                  {insights.trends.map((trend, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <TrendingUp className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-700">{trend}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Bottlenecks */}
          {insights.bottlenecks && insights.bottlenecks.length > 0 && (
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <AlertTriangle className="w-6 h-6 text-orange-600" />
                Identified Bottlenecks
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {insights.bottlenecks.map((bottleneck, index) => (
                  <div key={index} className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                    <p className="text-gray-700">{bottleneck}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Collaboration Patterns */}
          {insights.collaboration_patterns && insights.collaboration_patterns.length > 0 && (
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Calendar className="w-6 h-6 text-purple-600" />
                Collaboration Patterns
              </h2>
              <ul className="space-y-2">
                {insights.collaboration_patterns.map((pattern, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-purple-600 mt-1">•</span>
                    <span className="text-gray-700">{pattern}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}

      {/* Repeated Issues */}
      {repeatedIssues && repeatedIssues.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <AlertTriangle className="w-6 h-6 text-red-600" />
            Recurring Issues
          </h2>
          <div className="space-y-4">
            {repeatedIssues.map((issue, index) => (
              <div key={index} className="bg-red-50 p-4 rounded-lg border border-red-200">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold text-gray-800">{issue.issue}</h3>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    issue.severity === 'High' ? 'bg-red-200 text-red-800' :
                    issue.severity === 'Medium' ? 'bg-yellow-200 text-yellow-800' :
                    'bg-blue-200 text-blue-800'
                  }`}>
                    {issue.severity} Severity
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-2">
                  Occurred <span className="font-semibold">{issue.frequency}</span> times
                </p>
                {issue.suggested_resolution && (
                  <div className="mt-3 pt-3 border-t border-red-200">
                    <p className="text-sm font-medium text-gray-700 mb-1">Suggested Resolution:</p>
                    <p className="text-sm text-gray-600">{issue.suggested_resolution}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* No Data */}
      {!insights && !repeatedIssues.length && (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <Brain className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-700 mb-2">No Insights Available</h3>
          <p className="text-gray-600 mb-4">
            Not enough meeting data to generate insights yet.
          </p>
          <p className="text-sm text-gray-500">
            Conduct more meetings and use AI features to see patterns and trends.
          </p>
        </div>
      )}
    </div>
  );
};

export default MeetingInsights;
