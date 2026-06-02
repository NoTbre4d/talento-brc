const { Router } = require('express');
const authMiddleware = require('../../middlewares/auth');
const asyncHandler = require('../../utils/asyncHandler');
const recommendationsController = require('./recommendations.controller');

const router = Router();

router.get('/:userId', authMiddleware, asyncHandler(recommendationsController.getByUserId));

module.exports = router;
