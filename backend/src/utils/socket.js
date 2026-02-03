const Meeting = require("../models/Meeting.model");

const setupSocket = (io) => {
  io.on("connection", (socket) => {
    console.log("New client connected:", socket.id);

    // Join meeting room
    socket.on("join-meeting", async ({ meetingId, userId }) => {
      try {
        socket.join(meetingId);
        console.log(`User ${userId} joined meeting ${meetingId}`);

        // Update participant status
        const meeting = await Meeting.findById(meetingId);
        if (meeting) {
          const participant = meeting.participants.find(
            (p) => p.user.toString() === userId,
          );
          if (participant) {
            participant.status = "attended";
            participant.joinedAt = new Date();
            await meeting.save();
          }
        }

        // Notify others in the room
        socket.to(meetingId).emit("participant-joined", {
          userId,
          socketId: socket.id,
          timestamp: new Date(),
        });

        // Send current participants list
        const sockets = await io.in(meetingId).fetchSockets();
        socket.emit("room-users", {
          count: sockets.length,
          users: sockets.map((s) => s.id),
        });
      } catch (error) {
        console.error("Join meeting error:", error);
        socket.emit("error", { message: "Failed to join meeting" });
      }
    });

    // Leave meeting room
    socket.on("leave-meeting", async ({ meetingId, userId }) => {
      try {
        socket.leave(meetingId);
        console.log(`User ${userId} left meeting ${meetingId}`);

        // Update participant status
        const meeting = await Meeting.findById(meetingId);
        if (meeting) {
          const participant = meeting.participants.find(
            (p) => p.user.toString() === userId,
          );
          if (participant) {
            participant.leftAt = new Date();
            await meeting.save();
          }
        }

        // Notify others
        socket.to(meetingId).emit("participant-left", {
          userId,
          timestamp: new Date(),
        });
      } catch (error) {
        console.error("Leave meeting error:", error);
      }
    });

    // Chat message
    socket.on(
      "chat-message",
      async ({ meetingId, userId, message, userName }) => {
        try {
          const chatMessage = {
            sender: userId,
            message,
            timestamp: new Date(),
          };

          // Save to database
          const meeting = await Meeting.findById(meetingId);
          if (meeting) {
            meeting.chatMessages.push(chatMessage);
            await meeting.save();
          }

          // Broadcast to all in the room
          io.to(meetingId).emit("chat-message", {
            ...chatMessage,
            userName,
          });
        } catch (error) {
          console.error("Chat message error:", error);
          socket.emit("error", { message: "Failed to send message" });
        }
      },
    );

    // Collaborative notes update
    socket.on("note-update", async ({ meetingId, notes, userId }) => {
      try {
        // Save to database
        const meeting = await Meeting.findById(meetingId);
        if (meeting) {
          meeting.collaborativeNotes = notes;
          await meeting.save();
        }

        // Broadcast to others (not sender)
        socket.to(meetingId).emit("note-update", {
          notes,
          updatedBy: userId,
          timestamp: new Date(),
        });
      } catch (error) {
        console.error("Note update error:", error);
        socket.emit("error", { message: "Failed to update notes" });
      }
    });

    // Typing indicator
    socket.on("typing", ({ meetingId, userId, userName, isTyping }) => {
      socket.to(meetingId).emit("user-typing", {
        userId,
        userName,
        isTyping,
      });
    });

    // Meeting status update
    socket.on("status-update", async ({ meetingId, status }) => {
      try {
        const meeting = await Meeting.findById(meetingId);
        if (meeting) {
          meeting.status = status;
          await meeting.save();
        }

        io.to(meetingId).emit("status-changed", {
          status,
          timestamp: new Date(),
        });
      } catch (error) {
        console.error("Status update error:", error);
      }
    });

    // Screen sharing started
    socket.on("screen-share-start", ({ meetingId, userId, userName }) => {
      console.log(
        `User ${userName} started screen sharing in meeting ${meetingId}`,
      );
      // Broadcast to all others in the room
      socket.to(meetingId).emit("screen-share-start", {
        userId,
        userName,
        timestamp: new Date(),
      });
    });

    // Screen sharing stopped
    socket.on("screen-share-stop", ({ meetingId, userId }) => {
      console.log(
        `User ${userId} stopped screen sharing in meeting ${meetingId}`,
      );
      // Broadcast to all others in the room
      socket.to(meetingId).emit("screen-share-stop", {
        userId,
        timestamp: new Date(),
      });
    });

    // Handle disconnection
    socket.on("disconnect", () => {
      console.log("Client disconnected:", socket.id);
    });
  });
};

module.exports = setupSocket;
