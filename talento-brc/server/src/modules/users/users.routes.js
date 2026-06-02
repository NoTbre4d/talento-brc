const { Router } = require('express');
const { body } = require('express-validator');
const authMiddleware = require('../../middlewares/auth');
const validateRequest = require('../../middlewares/validate');
const asyncHandler = require('../../utils/asyncHandler');
const usersController = require('./users.controller');

const router = Router();

router.get('/profile', authMiddleware, asyncHandler(usersController.getProfile));

router.put(
	'/profile',
	authMiddleware,
	[body('email').optional().isEmail(), validateRequest],
	asyncHandler(usersController.updateProfile),
);

module.exports = router;
