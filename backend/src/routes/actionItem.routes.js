const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const actionItemController = require('../controllers/actionItem.controller');
const { auth } = require('../middleware/auth.middleware');
const validate = require('../middleware/validate.middleware');

// All routes require authentication
router.use(auth);

// Validation rules
const createActionItemValidation = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('meeting').notEmpty().withMessage('Meeting ID is required'),
  body('assignee').notEmpty().withMessage('Assignee is required'),
  body('deadline').isISO8601().withMessage('Valid deadline is required'),
  validate
];

// Routes
router.get('/', actionItemController.getAllActionItems);
router.post('/', createActionItemValidation, actionItemController.createActionItem);
router.get('/meeting/:meetingId', actionItemController.getActionItemsByMeeting);
router.get('/:id', actionItemController.getActionItem);
router.put('/:id', actionItemController.updateActionItem);
router.delete('/:id', actionItemController.deleteActionItem);

module.exports = router;
