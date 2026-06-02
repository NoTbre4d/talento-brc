const { Router } = require('express');
const asyncHandler = require('../../utils/asyncHandler');
const jobsController = require('./jobs.controller');

const router = Router();

router.get('/', asyncHandler(jobsController.list));

module.exports = router;
