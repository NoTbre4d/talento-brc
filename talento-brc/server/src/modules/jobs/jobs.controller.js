const prisma = require('../../config/prisma');

const jobsController = {
  list: async (req, res) => {
    const { sector } = req.query;

    const jobs = await prisma.job.findMany({
      where: {
        activo: true,
        ...(sector ? { sector } : {}),
      },
      include: {
        jobSkills: {
          include: {
            skill: true,
          },
        },
      },
      orderBy: [{ createdAt: 'desc' }],
    });

    return res.json({
      jobs: jobs.map((job) => ({
        ...job,
        skills: job.jobSkills.map((jobSkill) => ({
          ...jobSkill.skill,
          requerido: jobSkill.requerido,
        })),
      })),
    });
  },
};

module.exports = jobsController;
