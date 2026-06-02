const { Router } = require('express');
const { body } = require('express-validator');
const authMiddleware = require('../../middlewares/auth');
const authorize = require('../../middlewares/authorize');
const validateRequest = require('../../middlewares/validate');
const asyncHandler = require('../../utils/asyncHandler');
const skillsController = require('./skills.controller');

const router = Router();

router.get('/', asyncHandler(skillsController.list));

router.post(
	'/',
	authMiddleware,
	authorize('admin'),
	[body('nombre').trim().notEmpty(), validateRequest],
	asyncHandler(skillsController.create),
);

module.exports = router;
