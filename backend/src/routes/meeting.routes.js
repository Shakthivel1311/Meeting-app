const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const meetingController = require('../controllers/meeting.controller');
const { auth } = require('../middleware/auth.middleware');
const validate = require('../middleware/validate.middleware');

// All routes require authentication
router.use(auth);

// Validation rules
const createMeetingValidation = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('date').isISO8601().withMessage('Valid date is required'),
  body('time').notEmpty().withMessage('Time is required'),
  body('department').notEmpty().withMessage('Department is required'),
  body('participantIds').isArray({ min: 1 }).withMessage('At least one participant is required'),
  validate
];

// Routes
router.get('/', meetingController.getAllMeetings);
router.post('/', createMeetingValidation, meetingController.createMeeting);
router.get('/:id', meetingController.getMeeting);
router.put('/:id', meetingController.updateMeeting);
router.delete('/:id', meetingController.deleteMeeting);

// AI Minutes generation
router.post('/:id/generate-minutes', meetingController.generateMinutes);

// Meeting status
router.patch('/:id/status', meetingController.updateStatus);

// Chat and notes
router.post('/:id/chat', meetingController.addChatMessage);
router.put('/:id/notes', meetingController.updateNotes);

// Recordings
router.post('/:id/recordings', meetingController.uploadRecording);
router.delete('/:id/recordings/:recordingId', meetingController.deleteRecording);

module.exports = router;
