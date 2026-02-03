import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import socketService from "../services/socketService";
import { meetingService } from "../services/meetingService";
import api from "../services/api";
import { useSpeechRecognition } from "../hooks/useSpeechRecognition";
import {
  Video,
  Mic,
  Monitor,
  PhoneOff,
  MessageSquare,
  FileText,
  Send,
  Circle,
  Square,
  Users,
  Hand,
  Smile,
  Settings,
  MoreVertical,
  MicOff,
} from "lucide-react";

const LiveMeeting = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  // Speech Recognition
  const {
    isListening,
    transcript,
    interimTranscript,
    isSupported: isSpeechSupported,
    startListening,
    stopListening,
    resetTranscript,
  } = useSpeechRecognition();

  const [meeting, setMeeting] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [notes, setNotes] = useState("");
  const [participants, setParticipants] = useState([]);
  const [activeTab, setActiveTab] = useState("chat");
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [meetingDuration, setMeetingDuration] = useState(0); // Timer for meeting duration
  const [isCameraOn, setIsCameraOn] = useState(true);
  const [isMicOn, setIsMicOn] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [remoteScreenShare, setRemoteScreenShare] = useState(null); // Store who is sharing screen
  const [showParticipants, setShowParticipants] = useState(false);
  const [handRaised, setHandRaised] = useState(false);
  const [showReactions, setShowReactions] = useState(false);
  const [activeReaction, setActiveReaction] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [videoPosition, setVideoPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [videoSize, setVideoSize] = useState({ width: 320, height: 180 });
  const [isResizing, setIsResizing] = useState(false);
  const [resizeStart, setResizeStart] = useState({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
  });
  const messagesEndRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const recordedChunksRef = useRef([]);
  const recordingIntervalRef = useRef(null);
  const localVideoRef = useRef(null);
  const localStreamRef = useRef(null);
  const screenStreamRef = useRef(null);
  const screenVideoRef = useRef(null);

  useEffect(() => {
    fetchMeeting();
    setupSocket();
    initializeMedia();

    return () => {
      socketService.leaveMeeting(id, user._id);
      socketService.disconnect();
      stopMedia();
      stopListening(); // Stop speech recognition when leaving
    };
  }, [id]);

  // Auto-update notes with speech transcript
  useEffect(() => {
    if (transcript) {
      updateNotes(notes + transcript);
      resetTranscript();
    }
  }, [transcript]);

  // Meeting duration timer
  useEffect(() => {
    const timer = setInterval(() => {
      setMeetingDuration((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Format duration as HH:MM:SS
  const formatDuration = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const initializeMedia = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: "user",
        },
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      localStreamRef.current = stream;
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
    } catch (error) {
      console.error("Error accessing media devices:", error);
      alert("Please allow camera and microphone access to join the meeting");
    }
  };

  const stopMedia = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => track.stop());
    }
  };

  const toggleCamera = () => {
    if (localStreamRef.current) {
      const videoTrack = localStreamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsCameraOn(videoTrack.enabled);
      }
    }
  };

  const toggleMic = () => {
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsMicOn(audioTrack.enabled);
      }
    }
  };

  const handleMouseDown = (e) => {
    // Don't start dragging if clicking on resize handle
    if (e.target.closest(".resize-handle")) {
      return;
    }
    e.preventDefault();
    setIsDragging(true);

    // Calculate offset from current position
    const rect = e.currentTarget.getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const handleMouseMove = (e) => {
    if (isDragging) {
      e.preventDefault();
      const newX = e.clientX - dragOffset.x;
      const newY = e.clientY - dragOffset.y;

      // Get viewport dimensions and account for sidebar (if any)
      const maxX = window.innerWidth - videoSize.width - 400; // 400px for chat sidebar
      const maxY = window.innerHeight - videoSize.height - 150; // Account for header and controls

      // Constrain position within viewport
      const constrainedX = Math.max(0, Math.min(newX, maxX));
      const constrainedY = Math.max(70, Math.min(newY, maxY)); // 70px from top for header

      setVideoPosition({
        x: constrainedX,
        y: constrainedY,
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setIsResizing(false);
  };

  const handleResizeStart = (e) => {
    e.stopPropagation();
    setIsResizing(true);
    setResizeStart({
      x: e.clientX,
      y: e.clientY,
      width: videoSize.width,
      height: videoSize.height,
    });
  };

  const handleResizeMove = (e) => {
    if (isResizing) {
      const deltaX = e.clientX - resizeStart.x;
      const deltaY = e.clientY - resizeStart.y;
      const newWidth = Math.max(240, Math.min(640, resizeStart.width + deltaX));
      const newHeight = Math.max(
        135,
        Math.min(360, resizeStart.height + deltaY),
      );
      setVideoSize({ width: newWidth, height: newHeight });
    }
  };

  useEffect(() => {
    if (isDragging) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
      return () => {
        window.removeEventListener("mousemove", handleMouseMove);
        window.removeEventListener("mouseup", handleMouseUp);
      };
    }
    if (isResizing) {
      window.addEventListener("mousemove", handleResizeMove);
      window.addEventListener("mouseup", handleMouseUp);
      return () => {
        window.removeEventListener("mousemove", handleResizeMove);
        window.removeEventListener("mouseup", handleMouseUp);
      };
    }
  }, [isDragging, isResizing, dragOffset, resizeStart]);

  // Auto-clear reaction after 3 seconds
  useEffect(() => {
    if (activeReaction) {
      const timer = setTimeout(() => {
        setActiveReaction(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [activeReaction]);

  const sendReaction = (emoji) => {
    setActiveReaction(emoji);
    setShowReactions(false);
    // Send to socket for others to see
    socketService.emit("send-reaction", {
      meetingId: id,
      userId: user._id,
      emoji,
    });
  };

  const toggleHandRaise = () => {
    const newState = !handRaised;
    setHandRaised(newState);
    socketService.emit("hand-raise", {
      meetingId: id,
      userId: user._id,
      raised: newState,
    });
  };

  const startScreenShare = async () => {
    try {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          mediaSource: "screen",
          width: { ideal: 1920 },
          height: { ideal: 1080 },
          frameRate: { ideal: 30 },
        },
        audio: true,
      });

      screenStreamRef.current = screenStream;
      if (screenVideoRef.current) {
        screenVideoRef.current.srcObject = screenStream;
      }
      setIsScreenSharing(true);

      // Broadcast to other participants
      socketService.startScreenShare(id, user._id, user.name);

      // Handle when user stops sharing from browser controls
      screenStream.getVideoTracks()[0].onended = () => {
        stopScreenShare();
      };
    } catch (error) {
      console.error("Error starting screen share:", error);
      alert("Failed to start screen sharing");
    }
  };

  const stopScreenShare = () => {
    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach((track) => track.stop());
      screenStreamRef.current = null;
    }
    if (screenVideoRef.current) {
      screenVideoRef.current.srcObject = null;
    }
    setIsScreenSharing(false);

    // Notify other participants
    socketService.stopScreenShare(id, user._id);
  };

  const fetchMeeting = async () => {
    try {
      const data = await meetingService.getMeeting(id);
      setMeeting(data.meeting);
      setMessages(data.meeting.chatMessages || []);
      setNotes(data.meeting.collaborativeNotes || "");
      setParticipants(data.meeting.participants || []);
    } catch (error) {
      console.error("Error fetching meeting:", error);
    }
  };

  const setupSocket = () => {
    const socket = socketService.connect();

    // Join meeting room
    socketService.joinMeeting(id, user._id);

    // Listen for chat messages
    socketService.on("chat-message", (message) => {
      setMessages((prev) => [...prev, message]);
      scrollToBottom();
    });

    // Listen for note updates
    socketService.on("note-update", ({ notes }) => {
      setNotes(notes);
    });

    // Listen for screen sharing events
    socketService.on("screen-share-start", ({ userId, userName }) => {
      if (userId !== user._id) {
        setRemoteScreenShare({ userId, userName });
      }
    });

    socketService.on("screen-share-stop", ({ userId }) => {
      if (userId !== user._id) {
        setRemoteScreenShare(null);
      }
    });

    // Listen for participants
    socketService.on("participant-joined", ({ userId }) => {
      console.log("Participant joined:", userId);
    });

    socketService.on("participant-left", ({ userId }) => {
      console.log("Participant left:", userId);
    });
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const sendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    socketService.sendChatMessage(id, user._id, newMessage, user.name);
    setNewMessage("");
  };

  const updateNotes = (value) => {
    setNotes(value);
    socketService.updateNotes(id, value, user._id);
  };

  const handleGenerateMoM = async () => {
    try {
      if (!meeting?.transcript && !notes) {
        alert(
          "No content to generate Minutes of Meeting. Please add notes or complete the meeting first.",
        );
        return;
      }

      const confirmed = confirm(
        "Generate AI-powered Minutes of Meeting? This will use the meeting transcript and notes.",
      );
      if (!confirmed) return;

      alert("Generating MoM... This may take a few moments.");

      const response = await api.post(
        `/ai/meetings/${id}/generate-enhanced-mom`,
      );

      if (response.data.success) {
        alert(
          "Minutes of Meeting generated successfully! You can view it in Meeting Details after ending the call.",
        );
      }
    } catch (error) {
      console.error("Error generating MoM:", error);
      alert(
        "Failed to generate MoM. Make sure the AI service is running on port 8000.",
      );
    }
  };

  const startRecording = async () => {
    try {
      if (!isScreenSharing) {
        alert("Please start screen sharing first before recording");
        return;
      }

      // Create canvas to combine screen + webcam
      const canvas = document.createElement("canvas");
      canvas.width = 1920;
      canvas.height = 1080;
      const ctx = canvas.getContext("2d");

      const screenVideo = screenVideoRef.current;
      const webcamVideo = localVideoRef.current;

      // Draw screen + webcam overlay on canvas
      const drawFrame = () => {
        if (!isRecording) return;

        // Draw screen share (full size)
        if (screenVideo) {
          ctx.drawImage(screenVideo, 0, 0, canvas.width, canvas.height);
        }

        // Draw webcam in bottom-right corner
        if (webcamVideo && isCameraOn) {
          const pipWidth = 320;
          const pipHeight = 180;
          const margin = 20;
          const x = canvas.width - pipWidth - margin;
          const y = canvas.height - pipHeight - margin;

          ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
          ctx.fillRect(x - 2, y - 2, pipWidth + 4, pipHeight + 4);

          ctx.drawImage(webcamVideo, x, y, pipWidth, pipHeight);
        }

        requestAnimationFrame(drawFrame);
      };

      drawFrame();

      // Get canvas stream + audio
      const canvasStream = canvas.captureStream(30);
      const audioTracks = [
        ...screenStreamRef.current.getAudioTracks(),
        ...localStreamRef.current.getAudioTracks(),
      ];

      audioTracks.forEach((track) => canvasStream.addTrack(track));

      const combinedStream = canvasStream;

      // Create MediaRecorder with high quality settings
      const options = {
        mimeType: "video/webm;codecs=vp9,opus",
        videoBitsPerSecond: 2500000, // 2.5 Mbps for good quality
      };

      // Fallback to vp8 if vp9 not supported
      if (!MediaRecorder.isTypeSupported(options.mimeType)) {
        options.mimeType = "video/webm;codecs=vp8,opus";
      }

      const mediaRecorder = new MediaRecorder(combinedStream, options);
      mediaRecorderRef.current = mediaRecorder;
      recordedChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const blob = new Blob(recordedChunksRef.current, {
          type: "video/webm",
        });
        const url = URL.createObjectURL(blob);
        const filename = `Meeting-${meeting?.title || "Recording"}-${new Date().toISOString().slice(0, 10)}.webm`;

        // Download to device
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);

        // Save recording metadata to database
        try {
          await meetingService.uploadRecording(id, {
            filename: filename,
            url: `local://${filename}`, // Indicates saved to device
            duration: recordingTime,
            size: blob.size,
          });
        } catch (error) {
          console.error("Failed to save recording metadata:", error);
        }

        // Clean up
        combinedStream.getTracks().forEach((track) => track.stop());
        screenStream.getTracks().forEach((track) => track.stop());
        audioStream.getTracks().forEach((track) => track.stop());
        URL.revokeObjectURL(url);
        clearInterval(recordingIntervalRef.current);
        setRecordingTime(0);
      };

      mediaRecorder.start(1000); // Capture data every second
      setIsRecording(true);

      // Update recording time
      recordingIntervalRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } catch (error) {
      console.error("Error starting recording:", error);
      alert(
        "Failed to start recording. Please ensure you have granted screen sharing permissions.",
      );
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const endMeeting = async () => {
    try {
      await meetingService.updateStatus(id, "completed");
      socketService.leaveMeeting(id, user._id);
      navigate(`/meetings/${id}`);
    } catch (error) {
      console.error("Error ending meeting:", error);
    }
  };

  if (!meeting) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-900">
        <div className="text-xl text-white">Loading meeting...</div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-gray-900 flex flex-col">
      {/* Header */}
      <div className="bg-gray-800 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">UniMeet AI</h1>
          <p className="text-sm text-gray-400">{meeting.title}</p>
        </div>
        <div className="flex items-center gap-4">
          {/* Participants Button */}
          <div className="relative">
            <button
              onClick={() => setShowParticipants(!showParticipants)}
              className="flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
            >
              <Users size={20} />
              <span className="font-medium">
                Participants ({participants.length + 1})
              </span>
            </button>

            {/* Participants Dropdown */}
            {showParticipants && (
              <div className="absolute top-full right-0 mt-2 w-80 bg-gray-800 rounded-lg shadow-2xl border border-gray-700 p-4 z-50">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-white text-sm font-semibold flex items-center gap-2">
                    <Users size={16} />
                    In this meeting
                  </h3>
                  <button
                    onClick={() => setShowParticipants(false)}
                    className="text-gray-400 hover:text-white"
                  >
                    ✕
                  </button>
                </div>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {/* Current User */}
                  <div className="flex items-center gap-3 bg-gray-700 rounded-lg p-3">
                    <div className="w-10 h-10 rounded-full bg-primary-600 flex items-center justify-center text-white text-sm font-bold">
                      {user?.name?.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-medium truncate">
                        {user?.name} (You)
                      </p>
                      <p className="text-gray-400 text-xs">{user?.role}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {handRaised && (
                        <span className="text-xl" title="Hand raised">
                          ✋
                        </span>
                      )}
                      {isCameraOn && (
                        <Video size={14} className="text-green-500" />
                      )}
                      {isMicOn && <Mic size={14} className="text-green-500" />}
                    </div>
                  </div>

                  {/* Other Participants */}
                  {participants.map((participant, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-3 bg-gray-700 rounded-lg p-3"
                    >
                      <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-bold">
                        {participant.user?.name?.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-sm font-medium truncate">
                          {participant.user?.name}
                        </p>
                        <p className="text-gray-400 text-xs">
                          {participant.user?.role}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        {participant.status === "accepted" && (
                          <span
                            className="w-2 h-2 bg-green-500 rounded-full"
                            title="Joined"
                          ></span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            <span className="px-3 py-1 bg-red-600 text-white rounded-full text-sm flex items-center gap-2">
              ● Live
            </span>
            <span className="px-3 py-1 bg-gray-700 text-white rounded-full text-sm font-mono">
              {formatDuration(meetingDuration)}
            </span>
          </div>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Main Video Area */}
        <div className="flex-1 flex flex-col relative">
          {/* Screen Share Area / Main Content */}
          <div className="flex-1 bg-gray-900 flex items-center justify-center relative">
            {isScreenSharing ? (
              <>
                <video
                  ref={screenVideoRef}
                  autoPlay
                  playsInline
                  className="w-full h-full object-contain"
                />
                <div className="absolute top-4 left-4 bg-blue-600 text-white px-4 py-2 rounded-lg shadow-lg">
                  <span className="font-medium">You are presenting</span>
                </div>
              </>
            ) : remoteScreenShare ? (
              <div className="flex flex-col items-center justify-center gap-4">
                <Monitor size={80} className="text-blue-500" />
                <div className="text-center">
                  <p className="text-white text-xl font-medium mb-2">
                    {remoteScreenShare.userName} is sharing their screen
                  </p>
                  <p className="text-gray-400 text-sm">
                    Screen content will appear here when WebRTC is connected
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-center">
                <Monitor className="mx-auto mb-4 text-gray-600" size={80} />
                <h3 className="text-xl text-gray-400 mb-2">Ready to Share</h3>
                <p className="text-gray-500">
                  Click the monitor icon below to share your screen
                </p>
              </div>
            )}
          </div>

          {/* Small Webcam - Draggable & Resizable (PIP Style) */}
          <div
            className="absolute bg-gray-800 rounded-lg shadow-2xl border-2 overflow-hidden hover:border-primary-500 transition-colors"
            style={{
              width: `${videoSize.width}px`,
              height: `${videoSize.height}px`,
              left:
                videoPosition.x === 0 && videoPosition.y === 0
                  ? "auto"
                  : `${videoPosition.x}px`,
              top:
                videoPosition.x === 0 && videoPosition.y === 0
                  ? "auto"
                  : `${videoPosition.y}px`,
              bottom:
                videoPosition.x === 0 && videoPosition.y === 0
                  ? "100px"
                  : "auto",
              right:
                videoPosition.x === 0 && videoPosition.y === 0
                  ? "24px"
                  : "auto",
              zIndex: 50,
              cursor: isDragging ? "grabbing" : "grab",
              borderColor: isDragging ? "#6366f1" : "#374151",
            }}
            onMouseDown={handleMouseDown}
          >
            <video
              ref={localVideoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
            />
            {!isCameraOn && (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
                <div className="w-16 h-16 rounded-full bg-primary-600 flex items-center justify-center text-white text-2xl font-bold">
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
              </div>
            )}
            <div className="absolute top-2 left-2 bg-primary-600 text-white px-2 py-1 rounded text-xs flex items-center gap-1">
              <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
              <span className="font-medium">{user?.name}</span>
            </div>
            {!isMicOn && (
              <div className="absolute top-2 right-2 bg-red-600 text-white p-1.5 rounded">
                <Mic size={14} />
              </div>
            )}
            {/* Resize Handle */}
            <div
              className="resize-handle absolute bottom-0 right-0 w-6 h-6 cursor-nwse-resize bg-primary-600 hover:bg-primary-700 rounded-tl-lg flex items-center justify-center"
              onMouseDown={handleResizeStart}
              style={{ userSelect: "none" }}
            >
              <div className="text-white text-xs">⋰</div>
            </div>
          </div>

          {/* Controls */}
          <div className="bg-gray-800 px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={toggleMic}
                className={`p-4 rounded-full transition-colors ${
                  isMicOn
                    ? "bg-gray-700 hover:bg-gray-600"
                    : "bg-red-600 hover:bg-red-700"
                }`}
                title={isMicOn ? "Mute" : "Unmute"}
              >
                <Mic className="text-white" size={24} />
              </button>
              <button
                onClick={toggleCamera}
                className={`p-4 rounded-full transition-colors ${
                  isCameraOn
                    ? "bg-gray-700 hover:bg-gray-600"
                    : "bg-red-600 hover:bg-red-700"
                }`}
                title={isCameraOn ? "Turn off camera" : "Turn on camera"}
              >
                <Video className="text-white" size={24} />
              </button>
              <button
                onClick={isScreenSharing ? stopScreenShare : startScreenShare}
                className={`p-4 rounded-full transition-colors ${
                  isScreenSharing
                    ? "bg-primary-600 hover:bg-primary-700"
                    : "bg-gray-700 hover:bg-gray-600"
                }`}
                title={isScreenSharing ? "Stop sharing" : "Share screen"}
              >
                <Monitor className="text-white" size={24} />
              </button>

              {/* Raise Hand */}
              <button
                onClick={toggleHandRaise}
                className={`p-4 rounded-full transition-colors ${
                  handRaised
                    ? "bg-yellow-600 hover:bg-yellow-700"
                    : "bg-gray-700 hover:bg-gray-600"
                }`}
                title={handRaised ? "Lower hand" : "Raise hand"}
              >
                <Hand className="text-white" size={24} />
              </button>

              {/* Reactions */}
              <div className="relative">
                <button
                  onClick={() => setShowReactions(!showReactions)}
                  className="p-4 bg-gray-700 rounded-full hover:bg-gray-600 transition-colors"
                  title="Reactions"
                >
                  <Smile className="text-white" size={24} />
                </button>
                {showReactions && (
                  <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 bg-gray-800 rounded-lg shadow-xl p-2 flex gap-2 border border-gray-700">
                    {["👍", "❤️", "😂", "👏", "🎉", "😮"].map((emoji) => (
                      <button
                        key={emoji}
                        onClick={() => sendReaction(emoji)}
                        className="w-10 h-10 hover:bg-gray-700 rounded-lg transition-colors text-2xl"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                )}
                {activeReaction && (
                  <div className="absolute -top-16 left-1/2 transform -translate-x-1/2 text-5xl animate-bounce">
                    {activeReaction}
                  </div>
                )}
              </div>

              {/* More Options */}
              <div className="relative">
                <button
                  onClick={() => setShowSettings(!showSettings)}
                  className="p-4 bg-gray-700 rounded-full hover:bg-gray-600 transition-colors"
                  title="More options"
                >
                  <MoreVertical className="text-white" size={24} />
                </button>
                {showSettings && (
                  <div className="absolute bottom-full mb-2 right-0 w-56 bg-gray-800 rounded-lg shadow-xl py-2 border border-gray-700">
                    <button className="w-full px-4 py-2 text-left text-white hover:bg-gray-700 transition-colors text-sm">
                      Change background
                    </button>
                    <button className="w-full px-4 py-2 text-left text-white hover:bg-gray-700 transition-colors text-sm">
                      Apply visual effects
                    </button>
                    <div className="border-t border-gray-700 my-1"></div>
                    <button className="w-full px-4 py-2 text-left text-white hover:bg-gray-700 transition-colors text-sm">
                      Settings
                    </button>
                    <button className="w-full px-4 py-2 text-left text-white hover:bg-gray-700 transition-colors text-sm">
                      Report a problem
                    </button>
                  </div>
                )}
              </div>

              {/* Recording Control */}
              {isRecording ? (
                <button
                  onClick={stopRecording}
                  className="px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2"
                >
                  <Square size={20} fill="white" />
                  Stop Recording ({formatTime(recordingTime)})
                </button>
              ) : (
                <button
                  onClick={startRecording}
                  className="px-4 py-3 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors flex items-center gap-2"
                >
                  <Circle size={20} className="text-red-500" />
                  Start Recording
                </button>
              )}
            </div>

            <button
              onClick={endMeeting}
              className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2"
            >
              <PhoneOff size={20} />
              End Call
            </button>
          </div>
        </div>

        {/* Right Sidebar - Chat & Notes */}
        <div className="w-96 bg-white flex flex-col border-l border-gray-200">
          {/* Tabs */}
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setActiveTab("chat")}
              className={`flex-1 px-4 py-3 font-medium flex items-center justify-center gap-2 ${
                activeTab === "chat"
                  ? "border-b-2 border-primary-600 text-primary-600"
                  : "text-gray-600"
              }`}
            >
              <MessageSquare size={20} />
              Meeting Chat
            </button>
            <button
              onClick={() => setActiveTab("notes")}
              className={`flex-1 px-4 py-3 font-medium flex items-center justify-center gap-2 ${
                activeTab === "notes"
                  ? "border-b-2 border-primary-600 text-primary-600"
                  : "text-gray-600"
              }`}
            >
              <FileText size={20} />
              Collaborative Notes
            </button>
          </div>

          {/* Content */}
          {activeTab === "chat" ? (
            <div className="flex-1 flex flex-col">
              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((msg, idx) => (
                  <div key={idx} className="flex flex-col">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-sm text-gray-900">
                        {msg.userName || msg.sender?.name}
                      </span>
                      <span className="text-xs text-gray-500">
                        {new Date(msg.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    <div className="bg-gray-100 rounded-lg px-3 py-2">
                      <p className="text-gray-900 text-sm">{msg.message}</p>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <form
                onSubmit={sendMessage}
                className="p-4 border-t border-gray-200"
              >
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type your message..."
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                  <button
                    type="submit"
                    className="p-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                  >
                    <Send size={20} />
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="flex-1 flex flex-col p-4">
              <div className="mb-4">
                <h3 className="font-semibold text-gray-900 mb-2">
                  Meeting Objective:
                </h3>
                <p className="text-sm text-gray-700">
                  Discuss and finalize the Q3 research project proposals for the
                  Department of Computer Science.
                </p>
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-gray-900">
                    Key Discussion Points:
                  </h3>
                  {isSpeechSupported && (
                    <button
                      onClick={isListening ? stopListening : startListening}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                        isListening
                          ? "bg-red-100 text-red-700 hover:bg-red-200"
                          : "bg-blue-100 text-blue-700 hover:bg-blue-200"
                      }`}
                      title={
                        isListening
                          ? "Stop voice transcription"
                          : "Start voice transcription"
                      }
                    >
                      {isListening ? (
                        <>
                          <MicOff size={16} />
                          <span className="animate-pulse">●</span>
                          Stop Listening
                        </>
                      ) : (
                        <>
                          <Mic size={16} />
                          Start Listening
                        </>
                      )}
                    </button>
                  )}
                </div>
                {isListening && interimTranscript && (
                  <div className="mb-2 p-2 bg-blue-50 border border-blue-200 rounded text-sm text-blue-700 italic">
                    Listening: "{interimTranscript}"
                  </div>
                )}
                <textarea
                  value={
                    notes +
                    (isListening && interimTranscript
                      ? "\n" + interimTranscript
                      : "")
                  }
                  onChange={(e) => updateNotes(e.target.value)}
                  placeholder="Start taking collaborative notes... Or click 'Start Listening' to use voice transcription!"
                  className="w-full h-full resize-none border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <button
                onClick={handleGenerateMoM}
                type="button"
                className="mt-4 btn-primary w-full flex items-center justify-center gap-2"
              >
                <FileText size={20} />
                Generate MoM
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LiveMeeting;
