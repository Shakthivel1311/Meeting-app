import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Brain,
  CheckCircle,
  AlertCircle,
  Users,
  Calendar,
  TrendingUp,
  FileText,
  Loader,
  Sparkles,
  ListChecks,
  Target,
} from "lucide-react";
import api from "../services/api";

const AIInsights = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [meeting, setMeeting] = useState(null);
  const [loading, setLoading] = useState(true);
  const [aiMinutes, setAiMinutes] = useState(null);
  const [decisions, setDecisions] = useState([]);
  const [actionRecommendations, setActionRecommendations] = useState([]);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    fetchMeetingData();
  }, [id]);

  const fetchMeetingData = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/meetings/${id}`);
      setMeeting(response.data);

      // Parse aiMinutes if it exists
      let parsedMinutes = response.data.aiMinutes;
      if (parsedMinutes) {
        // Parse decisions if it's a string
        if (typeof parsedMinutes.decisions === "string") {
          try {
            parsedMinutes.decisions = JSON.parse(parsedMinutes.decisions);
          } catch (e) {
            console.error("Error parsing decisions:", e);
            parsedMinutes.decisions = [];
          }
        }
        // Parse actionItems if it's a string
        if (typeof parsedMinutes.actionItems === "string") {
          try {
            parsedMinutes.actionItems = JSON.parse(parsedMinutes.actionItems);
          } catch (e) {
            console.error("Error parsing actionItems:", e);
            parsedMinutes.actionItems = [];
          }
        }
      }

      setAiMinutes(parsedMinutes);
    } catch (error) {
      console.error("Error fetching meeting:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateEnhancedMoM = async () => {
    try {
      setGenerating(true);
      const response = await api.post(
        `/ai/meetings/${id}/generate-enhanced-mom`,
      );

      // Parse the response
      let parsedMinutes = response.data.aiMinutes;
      if (parsedMinutes) {
        // Parse decisions if it's a string
        if (typeof parsedMinutes.decisions === "string") {
          try {
            parsedMinutes.decisions = JSON.parse(parsedMinutes.decisions);
          } catch (e) {
            console.error("Error parsing decisions:", e);
            parsedMinutes.decisions = [];
          }
        }
        // Parse actionItems if it's a string
        if (typeof parsedMinutes.actionItems === "string") {
          try {
            parsedMinutes.actionItems = JSON.parse(parsedMinutes.actionItems);
          } catch (e) {
            console.error("Error parsing actionItems:", e);
            parsedMinutes.actionItems = [];
          }
        }
      }

      setAiMinutes(parsedMinutes);
      alert("AI Minutes of Meeting generated successfully!");
    } catch (error) {
      console.error("Error generating MoM:", error);
      const errorMsg =
        error.response?.data?.message || error.message || "Unknown error";
      alert(
        `Failed to generate AI MoM: ${errorMsg}. Please make sure the backend server is running.`,
      );
    } finally {
      setGenerating(false);
    }
  };

  const handleExtractDecisions = async () => {
    try {
      setGenerating(true);
      const response = await api.post(`/ai/meetings/${id}/extract-decisions`);
      setDecisions(response.data.decisions);
      await fetchMeetingData(); // Refresh data
      alert("Decisions extracted successfully!");
    } catch (error) {
      console.error("Error extracting decisions:", error);
      alert("Failed to extract decisions.");
    } finally {
      setGenerating(false);
    }
  };

  const handleExtractActions = async () => {
    try {
      setGenerating(true);
      const response = await api.post(`/ai/meetings/${id}/extract-actions`);
      alert(`${response.data.count} action items created successfully!`);
      navigate(`/meetings/${id}`); // Navigate to meeting details to see actions
    } catch (error) {
      console.error("Error extracting actions:", error);
      alert("Failed to extract action items.");
    } finally {
      setGenerating(false);
    }
  };

  const handleGetRecommendations = async () => {
    try {
      setGenerating(true);
      const response = await api.get(`/ai/meetings/${id}/recommend-actions`);
      setActionRecommendations(response.data.recommendations);
      alert("AI action recommendations generated!");
    } catch (error) {
      console.error("Error getting recommendations:", error);
      alert("Failed to get AI recommendations.");
    } finally {
      setGenerating(false);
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
        <div className="flex items-center gap-3 mb-2">
          <Brain className="w-8 h-8 text-indigo-600" />
          <h1 className="text-3xl font-bold text-gray-900">AI Insights</h1>
        </div>
        <p className="text-gray-600">
          AI-powered analysis and recommendations for {meeting?.title}
        </p>
      </div>

      {/* AI Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <button
          onClick={handleGenerateEnhancedMoM}
          disabled={generating}
          className="p-4 bg-gradient-to-br from-indigo-500 to-purple-600 text-white rounded-lg hover:from-indigo-600 hover:to-purple-700 transition-all shadow-lg disabled:opacity-50"
        >
          <Sparkles className="w-6 h-6 mb-2 mx-auto" />
          <div className="text-sm font-semibold">Generate AI MoM</div>
          <div className="text-xs opacity-90 mt-1">Full meeting minutes</div>
        </button>

        <button
          onClick={handleExtractDecisions}
          disabled={generating}
          className="p-4 bg-gradient-to-br from-blue-500 to-cyan-600 text-white rounded-lg hover:from-blue-600 hover:to-cyan-700 transition-all shadow-lg disabled:opacity-50"
        >
          <CheckCircle className="w-6 h-6 mb-2 mx-auto" />
          <div className="text-sm font-semibold">Extract Decisions</div>
          <div className="text-xs opacity-90 mt-1">Key decisions made</div>
        </button>

        <button
          onClick={handleExtractActions}
          disabled={generating}
          className="p-4 bg-gradient-to-br from-green-500 to-emerald-600 text-white rounded-lg hover:from-green-600 hover:to-emerald-700 transition-all shadow-lg disabled:opacity-50"
        >
          <ListChecks className="w-6 h-6 mb-2 mx-auto" />
          <div className="text-sm font-semibold">Extract Actions</div>
          <div className="text-xs opacity-90 mt-1">Create action items</div>
        </button>

        <button
          onClick={handleGetRecommendations}
          disabled={generating}
          className="p-4 bg-gradient-to-br from-orange-500 to-red-600 text-white rounded-lg hover:from-orange-600 hover:to-red-700 transition-all shadow-lg disabled:opacity-50"
        >
          <Target className="w-6 h-6 mb-2 mx-auto" />
          <div className="text-sm font-semibold">Get Recommendations</div>
          <div className="text-xs opacity-90 mt-1">AI suggestions</div>
        </button>
      </div>

      {/* AI Minutes */}
      {aiMinutes && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <FileText className="w-6 h-6 text-indigo-600" />
            AI-Generated Minutes of Meeting
          </h2>

          {/* Executive Summary */}
          {aiMinutes.executiveSummary && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-2 text-gray-700">
                Executive Summary
              </h3>
              <p className="text-gray-600 bg-indigo-50 p-4 rounded-lg">
                {aiMinutes.executiveSummary}
              </p>
            </div>
          )}

          {/* Summary */}
          {aiMinutes.summary && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-2 text-gray-700">
                Summary
              </h3>
              <p className="text-gray-600">{aiMinutes.summary}</p>
            </div>
          )}

          {/* Discussion Points */}
          {aiMinutes.discussionPoints &&
            aiMinutes.discussionPoints.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-3 text-gray-700">
                  Discussion Points
                </h3>
                <ul className="space-y-2">
                  {aiMinutes.discussionPoints.map((point, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="text-indigo-600 mt-1">•</span>
                      <span className="text-gray-600">{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

          {/* Decisions */}
          {aiMinutes.decisions && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-3 flex items-center gap-2 text-gray-700">
                <CheckCircle className="w-5 h-5 text-green-600" />
                Key Decisions
              </h3>
              <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                {Array.isArray(aiMinutes.decisions) &&
                aiMinutes.decisions.length > 0 ? (
                  <ul className="space-y-3">
                    {aiMinutes.decisions.map((decision, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <span className="text-green-600 font-bold text-lg mt-0.5">
                          •
                        </span>
                        <div className="flex-1">
                          <div className="font-semibold text-gray-800 mb-1">
                            {decision.decision}
                          </div>
                          {decision.reasoning && (
                            <div className="text-sm text-gray-600 mb-1">
                              <span className="font-medium">Rationale:</span>{" "}
                              {decision.reasoning}
                            </div>
                          )}
                          {decision.made_by && (
                            <div className="text-sm text-gray-600">
                              <span className="font-medium">Made by:</span>{" "}
                              {decision.made_by}
                            </div>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="text-sm text-gray-600 italic">
                    {typeof aiMinutes.decisions === "string"
                      ? "Raw data - Please regenerate the Minutes of Meeting for better formatting"
                      : "No decisions extracted"}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Action Items */}
          {aiMinutes.actionItems &&
            Array.isArray(aiMinutes.actionItems) &&
            aiMinutes.actionItems.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-3 flex items-center gap-2 text-gray-700">
                  <ListChecks className="w-5 h-5 text-blue-600" />
                  Action Items
                </h3>
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <ul className="space-y-3">
                    {aiMinutes.actionItems.map((action, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <span className="text-blue-600 font-bold text-lg mt-0.5">
                          •
                        </span>
                        <div className="flex-1">
                          <div className="font-semibold text-gray-800 mb-1">
                            {action.task || action.action}
                          </div>
                          {action.assignee && (
                            <div className="text-sm text-gray-600 mb-1">
                              <span className="font-medium">Assignee:</span>{" "}
                              {action.assignee}
                            </div>
                          )}
                          {action.priority && (
                            <div className="text-sm text-gray-600">
                              <span className="font-medium">Priority:</span>{" "}
                              <span
                                className={`px-2 py-0.5 rounded text-xs ${
                                  action.priority === "High"
                                    ? "bg-red-100 text-red-800"
                                    : action.priority === "Medium"
                                      ? "bg-yellow-100 text-yellow-800"
                                      : "bg-green-100 text-green-800"
                                }`}
                              >
                                {action.priority}
                              </span>
                            </div>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

          {/* Follow-ups */}
          {aiMinutes.followUps && aiMinutes.followUps.length > 0 && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-3 text-gray-700">
                Follow-up Items
              </h3>
              <ul className="space-y-2">
                {aiMinutes.followUps.map((followUp, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-orange-600 mt-1" />
                    <span className="text-gray-600">{followUp}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {aiMinutes.generatedAt && (
            <div className="text-sm text-gray-500 mt-4 pt-4 border-t">
              Generated on {new Date(aiMinutes.generatedAt).toLocaleString()}
            </div>
          )}
        </div>
      )}

      {/* AI Recommendations */}
      {actionRecommendations.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <Target className="w-6 h-6 text-orange-600" />
            AI Action Recommendations
          </h2>
          <div className="space-y-4">
            {actionRecommendations.map((rec, index) => (
              <div
                key={index}
                className="bg-orange-50 p-4 rounded-lg border border-orange-200"
              >
                <div className="font-semibold text-gray-800 mb-2">
                  {rec.task}
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm mb-2">
                  <div className="text-gray-600">
                    <span className="font-medium">Suggested Assignee:</span>{" "}
                    {rec.suggested_assignee}
                  </div>
                  <div className="text-gray-600">
                    <span className="font-medium">Priority:</span>{" "}
                    <span
                      className={`px-2 py-0.5 rounded text-xs ${
                        rec.priority === "High"
                          ? "bg-red-100 text-red-800"
                          : rec.priority === "Medium"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-green-100 text-green-800"
                      }`}
                    >
                      {rec.priority}
                    </span>
                  </div>
                  {rec.estimated_effort && (
                    <div className="text-gray-600">
                      <span className="font-medium">Estimated Effort:</span>{" "}
                      {rec.estimated_effort}
                    </div>
                  )}
                  {rec.suggested_due_date && (
                    <div className="text-gray-600">
                      <span className="font-medium">Suggested Due Date:</span>{" "}
                      {rec.suggested_due_date}
                    </div>
                  )}
                </div>
                {rec.rationale && (
                  <div className="text-sm text-gray-600">{rec.rationale}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* No AI Data */}
      {!aiMinutes && !actionRecommendations.length && (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <Brain className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-700 mb-2">
            No AI Insights Yet
          </h3>
          <p className="text-gray-600 mb-6">
            Click the buttons above to generate AI-powered insights, minutes,
            and recommendations for this meeting.
          </p>
          <p className="text-sm text-gray-500">
            Make sure the Python AI service is running on port 8000.
          </p>
        </div>
      )}
    </div>
  );
};

export default AIInsights;
