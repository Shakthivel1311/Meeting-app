/**
 * Local MoM (Minutes of Meeting) Generator
 * 100% Node.js - No external AI APIs required
 * Fast, reliable, production-ready
 */

const natural = require("natural");
const keyword_extractor = require("keyword-extractor");
const compromise = require("compromise");

/**
 * Extract decisions from meeting notes
 */
function extractDecisions(text) {
  if (!text) return [];

  const decisions = [];
  const lines = text.split("\n");

  // Decision keywords
  const decisionKeywords = [
    "decided",
    "decision",
    "agreed",
    "agree",
    "approved",
    "approval",
    "concluded",
    "resolved",
    "determined",
    "consensus",
    "vote",
    "voted",
  ];

  for (const line of lines) {
    const lowerLine = line.toLowerCase();

    // Check if line contains decision keywords
    const hasDecisionKeyword = decisionKeywords.some((keyword) =>
      lowerLine.includes(keyword),
    );

    if (hasDecisionKeyword && line.trim().length > 10) {
      // Clean up the line
      let decision = line
        .trim()
        .replace(/^[-*•]\s*/, "") // Remove bullet points
        .replace(/^\d+\.\s*/, "") // Remove numbers
        .trim();

      if (decision.length > 5) {
        decisions.push(decision);
      }
    }
  }

  // If no explicit decisions found, extract important statements
  if (decisions.length === 0) {
    const doc = compromise(text);
    const statements = doc.sentences().json();

    for (const sentence of statements.slice(0, 5)) {
      if (sentence.text && sentence.text.length > 20) {
        decisions.push(sentence.text);
      }
    }
  }

  return decisions.slice(0, 10); // Max 10 decisions
}

/**
 * Extract action items from meeting notes
 */
function extractActionItems(text) {
  if (!text) return [];

  const actions = [];
  const lines = text.split("\n");

  // Action keywords
  const actionKeywords = [
    "action",
    "todo",
    "task",
    "will",
    "should",
    "must",
    "need to",
    "needs to",
    "responsible",
    "assign",
    "complete",
    "follow up",
    "followup",
    "next step",
    "deliver",
  ];

  for (const line of lines) {
    const lowerLine = line.toLowerCase();

    // Check if line contains action keywords
    const hasActionKeyword = actionKeywords.some((keyword) =>
      lowerLine.includes(keyword),
    );

    if (hasActionKeyword && line.trim().length > 10) {
      let action = line
        .trim()
        .replace(/^[-*•]\s*/, "")
        .replace(/^\d+\.\s*/, "")
        .trim();

      // Try to extract assignee
      let assignee = "Unassigned";
      const assigneeMatch = action.match(/@(\w+)/);
      if (assigneeMatch) {
        assignee = assigneeMatch[1];
        action = action.replace(/@\w+/, "").trim();
      }

      // Determine priority
      let priority = "medium";
      if (
        lowerLine.includes("urgent") ||
        lowerLine.includes("asap") ||
        lowerLine.includes("critical") ||
        lowerLine.includes("high priority")
      ) {
        priority = "high";
      } else if (
        lowerLine.includes("low priority") ||
        lowerLine.includes("later")
      ) {
        priority = "low";
      }

      if (action.length > 5) {
        actions.push({
          task: action,
          assignee: assignee,
          priority: priority,
        });
      }
    }
  }

  return actions.slice(0, 15); // Max 15 actions
}

/**
 * Extract key points from text
 */
function extractKeyPoints(text) {
  if (!text) return [];

  const keyPoints = [];

  // Extract keywords
  const keywords = keyword_extractor.extract(text, {
    language: "english",
    remove_digits: false,
    return_changed_case: true,
    remove_duplicates: true,
  });

  // Get important sentences using NLP
  const doc = compromise(text);
  const sentences = doc.sentences().json();

  // Score sentences based on keyword presence
  const scoredSentences = sentences.map((sentence) => {
    let score = 0;
    const sentenceLower = sentence.text.toLowerCase();

    // Count keyword matches
    keywords.forEach((keyword) => {
      if (sentenceLower.includes(keyword.toLowerCase())) {
        score += 1;
      }
    });

    // Bonus for longer sentences
    if (sentence.text.length > 50) score += 0.5;

    return { text: sentence.text, score };
  });

  // Sort by score and take top sentences
  scoredSentences
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .forEach((s) => {
      if (s.text && s.text.length > 15) {
        keyPoints.push(s.text);
      }
    });

  return keyPoints;
}

/**
 * Generate comprehensive meeting summary
 */
function generateSummary(text, title = "Meeting") {
  if (!text) return "No meeting content available for summary.";

  // Extract keywords for summary
  const keywords = keyword_extractor
    .extract(text, {
      language: "english",
      remove_digits: false,
      return_changed_case: false,
      remove_duplicates: true,
    })
    .slice(0, 10);

  // Get first few sentences
  const doc = compromise(text);
  const firstSentences = doc.sentences().slice(0, 3).text();

  // Create summary
  const summary =
    firstSentences || `${title} discussion covering: ${keywords.join(", ")}.`;

  return summary;
}

/**
 * Main function: Generate complete MoM
 */
function generateMoM(meetingData) {
  const {
    title = "Meeting",
    notes = "",
    transcript = "",
    participants = [],
    agenda = [],
  } = meetingData;

  // Combine all text content
  const fullText = `${notes}\n${transcript}`.trim();

  if (!fullText) {
    return {
      summary: "No meeting content available.",
      keyPoints: [],
      decisions: [],
      actionItems: [],
    };
  }

  // Generate all components
  const summary = generateSummary(fullText, title);
  const keyPoints = extractKeyPoints(fullText);
  const decisions = extractDecisions(fullText);
  const actionItems = extractActionItems(fullText);

  return {
    summary,
    keyPoints,
    decisions,
    actionItems,
  };
}

module.exports = {
  generateMoM,
  extractDecisions,
  extractActionItems,
  extractKeyPoints,
  generateSummary,
};
