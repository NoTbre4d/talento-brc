const prisma = require('../../config/prisma');

const coursesController = {
  list: async (req, res) => {
    const courses = await prisma.course.findMany({
      where: { activo: true },
      include: {
        courseSkills: {
          include: {
            skill: true,
          },
        },
      },
      orderBy: [{ proveedor: 'asc' }, { nombre: 'asc' }],
    });

    return res.json({
      courses: courses.map((course) => ({
        ...course,
        skills: course.courseSkills.map((courseSkill) => courseSkill.skill),
      })),
    });
  },
};

module.exports = coursesController;
