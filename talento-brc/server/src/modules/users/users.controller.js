const prisma = require('../../config/prisma');
const AppError = require('../../utils/AppError');

const profileInclude = {
  profile: true,
  userSkills: {
    include: {
      skill: true,
    },
  },
};

const usersController = {
  getProfile: async (req, res) => {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: profileInclude,
    });

    if (!user) {
      throw new AppError('Usuario no encontrado', 404);
    }

    return res.json({
      user: {
        id: user.id,
        nombre: user.nombre,
        email: user.email,
        rol: user.rol,
        activo: user.activo,
      },
      profile: user.profile,
      skills: user.userSkills.map((entry) => ({
        id: entry.skill.id,
        nombre: entry.skill.nombre,
        nivel: entry.nivel,
        verificado: entry.verificado,
      })),
    });
  },

  updateProfile: async (req, res) => {
    const {
      nombre,
      profesionActual,
      sectorOrigen,
      sectorDestino,
      experienciaAnios,
      ubicacion,
      telefono,
      linkedinUrl,
      resumenIa,
      readinessScore,
      disponibilidad,
      modalidadPreferida,
      salarioEsperado,
      fotoUrl,
      skillIds,
      skills,
    } = req.body;

    const profile = await prisma.profile.upsert({
      where: { userId: req.user.id },
      update: {
        profesionActual,
        sectorOrigen,
        sectorDestino,
        experienciaAnios,
        ubicacion,
        telefono,
        linkedinUrl,
        resumenIa,
        readinessScore,
        disponibilidad,
        modalidadPreferida,
        salarioEsperado,
        fotoUrl,
      },
      create: {
        userId: req.user.id,
        profesionActual,
        sectorOrigen,
        sectorDestino,
        experienciaAnios: experienciaAnios || 0,
        ubicacion,
        telefono,
        linkedinUrl,
        resumenIa,
        readinessScore: readinessScore || 0,
        disponibilidad,
        modalidadPreferida,
        salarioEsperado,
        fotoUrl,
      },
    });

    if (nombre) {
      await prisma.user.update({ where: { id: req.user.id }, data: { nombre } });
    }

    const normalizedSkills = Array.isArray(skills)
      ? skills
      : Array.isArray(skillIds)
        ? skillIds.map((skillId) => ({ skillId }))
        : [];

    if (normalizedSkills.length > 0) {
      await prisma.userSkill.deleteMany({ where: { userId: req.user.id } });
      await prisma.userSkill.createMany({
        data: normalizedSkills.map((entry) => ({
          userId: req.user.id,
          skillId: Number(entry.skillId),
          nivel: entry.nivel || 'basico',
          verificado: Boolean(entry.verificado),
        })),
      });
    }

    const refreshed = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: profileInclude,
    });

    return res.json({
      message: 'Perfil actualizado correctamente',
      profile,
      user: refreshed,
    });
  },
};

module.exports = usersController;
