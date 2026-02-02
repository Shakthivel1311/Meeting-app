const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const { auth } = require('../middleware/auth.middleware');

// All routes require authentication
router.use(auth);

router.get('/', userController.getAllUsers);
router.get('/:id', userController.getUserById);
router.put('/profile', userController.updateProfile);

module.exports = router;
