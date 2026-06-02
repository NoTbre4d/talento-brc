const { Router } = require('express');
const authRoutes = require('../modules/auth/auth.routes');
const usersRoutes = require('../modules/users/users.routes');
const skillsRoutes = require('../modules/skills/skills.routes');
const coursesRoutes = require('../modules/courses/courses.routes');
const jobsRoutes = require('../modules/jobs/jobs.routes');
const recommendationsRoutes = require('../modules/recommendations/recommendations.routes');

const router = Router();

router.use('/auth', authRoutes);
router.use('/users', usersRoutes);
router.use('/skills', skillsRoutes);
router.use('/courses', coursesRoutes);
router.use('/jobs', jobsRoutes);
router.use('/recommendations', recommendationsRoutes);

module.exports = router;
