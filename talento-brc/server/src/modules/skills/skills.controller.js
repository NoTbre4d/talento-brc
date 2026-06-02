const prisma = require('../../config/prisma');
const AppError = require('../../utils/AppError');

const skillsController = {
  list: async (req, res) => {
    const skills = await prisma.skill.findMany({
      orderBy: [{ demandaScore: 'desc' }, { nombre: 'asc' }],
    });

    return res.json({ skills });
  },

  create: async (req, res) => {
    const { nombre, categoria = 'tecnica', sector, demandaScore = 50 } = req.body;

    if (!nombre) {
      throw new AppError('El nombre de la habilidad es obligatorio', 400);
    }

    const skill = await prisma.skill.upsert({
      where: { nombre },
      update: {
        categoria,
        sector,
        demandaScore,
      },
      create: {
        nombre,
        categoria,
        sector,
        demandaScore,
      },
    });

    return res.status(201).json({
      message: 'Habilidad creada correctamente',
      skill,
    });
  },
};

module.exports = skillsController;
