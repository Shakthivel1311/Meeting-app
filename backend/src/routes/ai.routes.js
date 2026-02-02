const express = require("express");
const router = express.Router();
const aiController = require("../controllers/ai.controller");
const { auth } = require("../middleware/auth.middleware");

// All routes require authentication
router.use(auth);

// AI MoM Generation
router.post(
  "/meetings/:id/generate-enhanced-mom",
  aiController.generateEnhancedMinutes,
);
router.post("/meetings/:id/extract-decisions", aiController.extractDecisions);
router.post(
  "/meetings/:id/extract-actions",
  aiController.extractAndCreateActions,
);

// AI Action Recommendations
router.get(
  "/meetings/:id/recommend-actions",
  aiController.getActionRecommendations,
);

// AI Meeting Insights
router.get("/insights/analyze", aiController.getMeetingInsights);
router.get("/insights/repeated-issues", aiController.getRepeatedIssues);

// Health Check
router.get("/health", aiController.checkAIHealth);

module.exports = router;
