const mongoose = require("mongoose");
require("dotenv").config();

const meetingSchema = new mongoose.Schema({
  title: String,
  date: Date,
  status: String,
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  collaborativeNotes: String,
  aiMinutes: {
    summary: String,
    keyDecisions: [String],
    actionItems: [String],
  },
});

const Meeting = mongoose.model("Meeting", meetingSchema);

async function addTestMeetings() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ Connected to MongoDB");

    // Add 3 test meetings
    const meetings = [
      {
        title: "Sprint Planning Meeting",
        date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
        status: "completed",
        participants: [],
        collaborativeNotes:
          "Discussed project timeline and task assignments. Team agreed on deliverables for next sprint. Need to resolve technical blockers.",
        aiMinutes: {
          summary:
            "Sprint planning session covering upcoming deliverables and timeline",
          keyDecisions: [
            "Approved 2-week sprint cycle",
            "Prioritized feature development",
          ],
          actionItems: ["Setup CI/CD pipeline", "Complete design mockups"],
        },
      },
      {
        title: "Client Feedback Review",
        date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), // 10 days ago
        status: "completed",
        participants: [],
        collaborativeNotes:
          "Client requested changes to UI design. Performance issues mentioned. Need better error handling in the application.",
        aiMinutes: {
          summary: "Review of client feedback and requested improvements",
          keyDecisions: [
            "Redesign dashboard layout",
            "Implement error logging",
          ],
          actionItems: ["Update UI mockups", "Add error monitoring tool"],
        },
      },
      {
        title: "Technical Architecture Discussion",
        date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000), // 15 days ago
        status: "completed",
        participants: [],
        collaborativeNotes:
          "Evaluated different database options. Discussed API design patterns. Security concerns about authentication flow.",
        aiMinutes: {
          summary: "Technical decisions on architecture and security",
          keyDecisions: [
            "Use MongoDB for database",
            "Implement JWT authentication",
          ],
          actionItems: [
            "Setup MongoDB cluster",
            "Review security best practices",
          ],
        },
      },
    ];

    await Meeting.insertMany(meetings);
    console.log("✅ Added 3 test meetings successfully!");
    console.log(
      "\nNow refresh your Insights page at http://localhost:5173/insights",
    );

    mongoose.disconnect();
  } catch (error) {
    console.error("❌ Error:", error.message);
    process.exit(1);
  }
}

addTestMeetings();
