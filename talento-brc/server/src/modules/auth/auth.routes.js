const { Router } = require('express');
const { body } = require('express-validator');
const authController = require('./auth.controller');
const asyncHandler = require('../../utils/asyncHandler');
const validateRequest = require('../../middlewares/validate');

const router = Router();

router.post(
	'/register',
	[body('nombre').trim().notEmpty(), body('email').isEmail(), body('password').isLength({ min: 6 }), body('rol').optional().isIn(['worker', 'company', 'admin']), validateRequest],
	asyncHandler(authController.register),
);

router.post(
	'/login',
	[body('email').isEmail(), body('password').notEmpty(), validateRequest],
	asyncHandler(authController.login),
);

module.exports = router;
