import { io } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";

class SocketService {
  constructor() {
    this.socket = null;
  }

  connect() {
    if (!this.socket) {
      this.socket = io(SOCKET_URL, {
        autoConnect: true,
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
      });

      this.socket.on("connect", () => {
        console.log("Socket connected:", this.socket.id);
      });

      this.socket.on("disconnect", () => {
        console.log("Socket disconnected");
      });

      this.socket.on("error", (error) => {
        console.error("Socket error:", error);
      });
    }
    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  joinMeeting(meetingId, userId) {
    if (this.socket) {
      this.socket.emit("join-meeting", { meetingId, userId });
    }
  }

  leaveMeeting(meetingId, userId) {
    if (this.socket) {
      this.socket.emit("leave-meeting", { meetingId, userId });
    }
  }

  sendChatMessage(meetingId, userId, message, userName) {
    if (this.socket) {
      this.socket.emit("chat-message", {
        meetingId,
        userId,
        message,
        userName,
      });
    }
  }

  updateNotes(meetingId, notes, userId) {
    if (this.socket) {
      this.socket.emit("note-update", { meetingId, notes, userId });
    }
  }

  sendTyping(meetingId, userId, userName, isTyping) {
    if (this.socket) {
      this.socket.emit("typing", { meetingId, userId, userName, isTyping });
    }
  }

  updateStatus(meetingId, status) {
    if (this.socket) {
      this.socket.emit("status-update", { meetingId, status });
    }
  }

  startScreenShare(meetingId, userId, userName) {
    if (this.socket) {
      this.socket.emit("screen-share-start", { meetingId, userId, userName });
    }
  }

  stopScreenShare(meetingId, userId) {
    if (this.socket) {
      this.socket.emit("screen-share-stop", { meetingId, userId });
    }
  }

  on(event, callback) {
    if (this.socket) {
      this.socket.on(event, callback);
    }
  }

  off(event, callback) {
    if (this.socket) {
      this.socket.off(event, callback);
    }
  }

  getSocket() {
    return this.socket;
  }
}

export default new SocketService();
