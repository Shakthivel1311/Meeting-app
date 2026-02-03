const Meeting = require("../models/Meeting.model");
const ActionItem = require("../models/ActionItem.model");
const aiPythonService = require("../services/ai-python.service");
const localMomGenerator = require("../services/mom-generator.service");

// Generate Enhanced AI Minutes with Local Generator (+ Python AI fallback)
exports.generateEnhancedMinutes = async (req, res) => {
  try {
    const meeting = await Meeting.findById(req.params.id).populate(
      "participants.user",
    );

    if (!meeting) {
      return res.status(404).json({ message: "Meeting not found" });
    }

    // Prepare meeting data
    const meetingData = {
      title: meeting.title,
      transcript: meeting.transcript || meeting.collaborativeNotes || "",
      notes: meeting.collaborativeNotes,
      chatMessages: meeting.chatMessages,
      collaborativeNotes: meeting.collaborativeNotes,
      participants: meeting.participants.map((p) => p.user?.name || "Unknown"),
      duration: meeting.duration || 0,
    };

    let mom;
    let method = "local";

    // Try Python AI first if enabled, fallback to local generator
    const USE_PYTHON_AI = process.env.ENABLE_AI_SERVICE === "true";

    if (USE_PYTHON_AI) {
      try {
        console.log("Attempting Python AI service...");
        mom = await aiPythonService.generateMoM(meetingData);
        method = "python-ai";
        console.log("✅ Python AI service succeeded");
      } catch (pythonError) {
        console.log(
          "⚠️ Python AI failed, using local generator:",
          pythonError.message,
        );
        mom = localMomGenerator.generateMoM(meetingData);
        method = "local-fallback";
      }
    } else {
      // Use local generator directly
      console.log("Using local MoM generator (AI service disabled)");
      mom = localMomGenerator.generateMoM(meetingData);
    }

    // Update meeting with AI-generated content
    meeting.aiMinutes = {
      ...meeting.aiMinutes,
      summary: mom.summary,
      keyPoints: mom.keyPoints || [],
      keyDecisions: mom.decisions || [],
      highlights: mom.keyPoints || [],
      decisions: Array.isArray(mom.decisions)
        ? mom.decisions.map((d) => ({
            decision: typeof d === "string" ? d : d.decision,
            decisionMaker: typeof d === "object" ? d.decisionMaker : "",
            rationale: typeof d === "object" ? d.rationale : "",
            impact: typeof d === "object" ? d.impact : "",
          }))
        : [],
      actionItems: Array.isArray(mom.actionItems)
        ? mom.actionItems.map((a) => ({
            task: typeof a === "string" ? a : a.task || "",
            suggestedAssignee: typeof a === "object" ? a.assignee : "",
            priority: typeof a === "object" ? a.priority : "medium",
            details: typeof a === "object" ? a.task : "",
          }))
        : [],
      generatedAt: new Date(),
      generatedBy: method,
    };

    await meeting.save();

    res.json({
      success: true,
      aiMinutes: meeting.aiMinutes,
      method: method,
    });
  } catch (error) {
    console.error("Enhanced MoM generation error:", error);
    res.status(500).json({
      message: "Failed to generate enhanced minutes",
      error: error.message,
    });
  }
};

// Extract and Create Action Items
exports.extractAndCreateActions = async (req, res) => {
  try {
    const meeting = await Meeting.findById(req.params.id).populate(
      "participants.user",
    );

    if (!meeting) {
      return res.status(404).json({ message: "Meeting not found" });
    }

    const meetingData = {
      transcript: meeting.transcript || meeting.collaborativeNotes || "",
      chatMessages: meeting.chatMessages,
      collaborativeNotes: meeting.collaborativeNotes,
      participants: meeting.participants,
    };

    // Extract actions using AI
    const extractedActions = await aiPythonService.extractActions(meetingData);

    // Create action items in database
    const createdActions = [];
    for (const action of extractedActions) {
      // Find assignee from participants
      const assignee = meeting.participants.find((p) =>
        p.user?.name
          .toLowerCase()
          .includes(action.suggested_assignee?.toLowerCase()),
      );

      const actionItem = new ActionItem({
        meeting: meeting._id,
        title: action.description || action.task,
        description: action.rationale || action.details || "",
        assignee: assignee?.user?._id,
        dueDate:
          action.due_date || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        priority: action.priority || "Medium",
        status: "pending",
        createdBy: req.user.id,
      });

      await actionItem.save();
      createdActions.push(actionItem);
    }

    res.json({
      success: true,
      actions: createdActions,
      count: createdActions.length,
    });
  } catch (error) {
    console.error("Action extraction error:", error);
    res
      .status(500)
      .json({ message: "Failed to extract actions", error: error.message });
  }
};

// Get AI Action Recommendations
exports.getActionRecommendations = async (req, res) => {
  try {
    const meeting = await Meeting.findById(req.params.id).populate(
      "participants.user",
    );

    if (!meeting) {
      return res.status(404).json({ message: "Meeting not found" });
    }

    const transcript = meeting.transcript || meeting.collaborativeNotes || "";
    const recommendations = await aiPythonService.recommendActions(
      transcript,
      meeting.participants,
      meeting.agenda?.map((a) => a.topic).join(", "),
    );

    res.json({
      success: true,
      recommendations,
    });
  } catch (error) {
    console.error("Action recommendation error:", error);
    res
      .status(500)
      .json({ message: "Failed to get recommendations", error: error.message });
  }
};

// Get Meeting Insights
exports.getMeetingInsights = async (req, res) => {
  try {
    const { timePeriod = "30days" } = req.query;

    // Get recent meetings
    const meetings = await Meeting.find({
      date: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
    })
      .populate("participants.user")
      .sort({ date: -1 });

    const insights = await aiPythonService.analyzeMeetingInsights(
      meetings,
      timePeriod,
    );

    res.json({
      success: true,
      insights,
      totalMeetings: meetings.length,
    });
  } catch (error) {
    console.error("Insights generation error:", error);
    res
      .status(500)
      .json({ message: "Failed to generate insights", error: error.message });
  }
};

// Detect Repeated Issues
exports.getRepeatedIssues = async (req, res) => {
  try {
    const meetings = await Meeting.find({
      date: { $gte: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000) }, // Last 90 days
    }).sort({ date: -1 });

    const repeatedIssues = await aiPythonService.detectRepeatedIssues(meetings);

    res.json({
      success: true,
      repeatedIssues,
      analyzedMeetings: meetings.length,
    });
  } catch (error) {
    console.error("Issue detection error:", error);
    res
      .status(500)
      .json({ message: "Failed to detect issues", error: error.message });
  }
};

// Extract Decisions
exports.extractDecisions = async (req, res) => {
  try {
    const meeting = await Meeting.findById(req.params.id).populate(
      "participants.user",
    );

    if (!meeting) {
      return res.status(404).json({ message: "Meeting not found" });
    }

    const meetingData = {
      transcript: meeting.transcript || meeting.collaborativeNotes || "",
      collaborativeNotes: meeting.collaborativeNotes,
      participants: meeting.participants,
    };

    const decisions = await aiPythonService.extractDecisions(meetingData);

    // Update meeting with extracted decisions
    meeting.aiMinutes = {
      ...meeting.aiMinutes,
      decisions: decisions,
      decisionsExtractedAt: new Date(),
    };

    await meeting.save();

    res.json({
      success: true,
      decisions,
    });
  } catch (error) {
    console.error("Decision extraction error:", error);
    res
      .status(500)
      .json({ message: "Failed to extract decisions", error: error.message });
  }
};

// AI Service Health Check
exports.checkAIHealth = async (req, res) => {
  try {
    const health = await aiPythonService.checkHealth();
    res.json(health);
  } catch (error) {
    res.status(503).json({ status: "unavailable", error: error.message });
  }
};
