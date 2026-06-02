const prisma = require('../../config/prisma');
const AppError = require('../../utils/AppError');
const {
  inferSourceSector,
  getSkillNameSet,
  scoreOverlap,
  buildGapDescription,
} = require('../../utils/recommendationRules');

const normalizeArray = (value) => (Array.isArray(value) ? value.filter(Boolean) : []);

const buildPathSkills = (learningPath) => {
  const uniqueNames = new Set();

  learningPath.learningPathCourses.forEach((link) => {
    link.course.courseSkills.forEach((courseSkill) => {
      uniqueNames.add(courseSkill.skill.nombre);
    });
  });

  return Array.from(uniqueNames);
};

const buildJobSkills = (job) => {
  const required = [];
  const optional = [];

  job.jobSkills.forEach((entry) => {
    if (entry.requerido) {
      required.push(entry.skill.nombre);
    } else {
      optional.push(entry.skill.nombre);
    }
  });

  return { required, optional };
};

const recommendForUser = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: Number(userId) },
    include: {
      profile: true,
      userSkills: {
        include: {
          skill: true,
        },
      },
    },
  });

  if (!user) {
    throw new AppError('Usuario no encontrado', 404);
  }

  const userSkills = user.userSkills;
  const ownedSkillNames = Array.from(getSkillNameSet(userSkills));
  const sourceSector = inferSourceSector(user.profile || {}, userSkills);
  const targetSector = user.profile?.sectorDestino || 'renovables';

  const learningPaths = await prisma.learningPath.findMany({
    where: { activo: true },
    include: {
      learningPathCourses: {
        orderBy: { orden: 'asc' },
        include: {
          course: {
            include: {
              courseSkills: {
                include: {
                  skill: true,
                },
              },
            },
          },
        },
      },
    },
  });

  const pathResults = learningPaths.map((learningPath) => {
    const pathSkillNames = buildPathSkills(learningPath);
    const overlap = scoreOverlap(pathSkillNames, ownedSkillNames);
    const missingSkills = pathSkillNames.filter((skillName) => !ownedSkillNames.includes(skillName));
    const sectorBonus = learningPath.sectorOrigen === sourceSector ? 15 : learningPath.sectorOrigen === 'general' ? 8 : 0;
    const destinationBonus = learningPath.sectorDestino === targetSector ? 15 : 0;
    const difficultyPenalty = learningPath.dificultad === 'alta' ? 6 : learningPath.dificultad === 'media' ? 3 : 0;
    const scoreMatch = Math.max(0, Math.min(100, Math.round(overlap * 0.65 + sectorBonus + destinationBonus - difficultyPenalty)));

    const courses = learningPath.learningPathCourses.map((link) => ({
      id: link.course.id,
      nombre: link.course.nombre,
      proveedor: link.course.proveedor,
      duracionH: link.course.duracionH,
      nivel: link.course.nivel,
      sectorObj: link.course.sectorObj,
      obligatorio: link.obligatorio,
      orden: link.orden,
      skills: link.course.courseSkills.map((courseSkill) => courseSkill.skill.nombre),
    }));

    return {
      id: learningPath.id,
      nombre: learningPath.nombre,
      descripcion: learningPath.descripcion,
      sectorOrigen: learningPath.sectorOrigen,
      sectorDestino: learningPath.sectorDestino,
      dificultad: learningPath.dificultad,
      durationWeeks: learningPath.duracionSemanas,
      scoreMatch,
      missingSkills,
      gapSummary: buildGapDescription(missingSkills),
      courses,
    };
  });

  const rankedPaths = pathResults.sort((a, b) => b.scoreMatch - a.scoreMatch);
  const topPaths = rankedPaths.slice(0, 3);

  await Promise.all(
    topPaths.map((path) =>
      prisma.recommendation.upsert({
        where: {
          userId_learningPathId: {
            userId: user.id,
            learningPathId: path.id,
          },
        },
        update: {
          scoreMatch: path.scoreMatch,
          motivo: path.gapSummary,
          estado: 'pendiente',
        },
        create: {
          userId: user.id,
          learningPathId: path.id,
          scoreMatch: path.scoreMatch,
          motivo: path.gapSummary,
          estado: 'pendiente',
        },
      }),
    ),
  );

  const jobs = await prisma.job.findMany({
    where: { activo: true },
    include: {
      jobSkills: {
        include: {
          skill: true,
        },
      },
    },
  });

  const jobResults = jobs
    .map((job) => {
      const { required, optional } = buildJobSkills(job);
      const requiredScore = scoreOverlap(required, ownedSkillNames);
      const optionalScore = scoreOverlap(optional, ownedSkillNames);
      const sectorBonus = job.sector === targetSector ? 12 : job.sector === sourceSector ? 5 : 0;
      const experienceBonus = user.profile?.experienciaAnios >= job.experienciaMin ? 8 : 0;
      const scoreMatch = Math.max(0, Math.min(100, Math.round(requiredScore * 0.7 + optionalScore * 0.2 + sectorBonus + experienceBonus)));
      const missingSkills = required.filter((skillName) => !ownedSkillNames.includes(skillName));

      return {
        id: job.id,
        empresa: job.empresa,
        titulo: job.titulo,
        descripcion: job.descripcion,
        sector: job.sector,
        ubicacion: job.ubicacion,
        modalidad: job.modalidad,
        tipoContrato: job.tipoContrato,
        salarioMin: job.salarioMin,
        salarioMax: job.salarioMax,
        experienciaMin: job.experienciaMin,
        scoreMatch,
        missingSkills,
      };
    })
    .sort((a, b) => b.scoreMatch - a.scoreMatch)
    .slice(0, 5);

  const suggestedCourses = topPaths[0]?.courses.slice(0, 4) || [];

  return {
    sourceSector,
    targetSector,
    profile: user.profile,
    skills: userSkills.map((entry) => ({
      id: entry.skill.id,
      nombre: entry.skill.nombre,
      nivel: entry.nivel,
      verificado: entry.verificado,
    })),
    learningPaths: topPaths,
    suggestedCourses,
    jobs: jobResults,
  };
};

module.exports = {
  recommendForUser,
};
