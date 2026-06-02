const { Router } = require('express');
const asyncHandler = require('../../utils/asyncHandler');
const coursesController = require('./courses.controller');

const router = Router();

router.get('/', asyncHandler(coursesController.list));

module.exports = router;
