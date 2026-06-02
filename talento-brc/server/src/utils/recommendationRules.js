const sectorAliases = {
  petroleo: ['soldador', 'petrol', 'mantenimiento', 'hidraul', 'hseq', 'operador', 'industrial'],
  construccion: ['construccion', 'obra', 'plano', 'maestro'],
  manufactura: ['manufactura', 'planta', 'operador'],
  servicios: ['servicio', 'atencion', 'cliente'],
};

const inferSourceSector = (profile = {}, userSkills = []) => {
  if (profile.sectorOrigen) {
    return profile.sectorOrigen;
  }

  const text = [profile.profesionActual, ...userSkills.map((skill) => skill.skill?.nombre || skill.nombre || '')]
    .join(' ')
    .toLowerCase();

  const entry = Object.entries(sectorAliases).find(([, aliases]) => aliases.some((alias) => text.includes(alias)));
  return entry ? entry[0] : 'otro';
};

const getSkillNameSet = (skills = []) => new Set(skills.map((skill) => skill.skill?.nombre || skill.nombre || '').filter(Boolean).map((name) => name.toLowerCase()));

const scoreOverlap = (expectedSkills, ownedSkills) => {
  if (expectedSkills.length === 0) {
    return 0;
  }

  const ownedSet = new Set(ownedSkills.map((skill) => skill.toLowerCase()));
  const matches = expectedSkills.filter((skill) => ownedSet.has(skill.toLowerCase())).length;
  return Math.round((matches / expectedSkills.length) * 100);
};

const buildGapDescription = (missingSkills = []) => {
  if (missingSkills.length === 0) {
    return 'El usuario ya cubre las habilidades clave de esta ruta.';
  }

  return `Brechas principales: ${missingSkills.join(', ')}.`;
};

module.exports = {
  inferSourceSector,
  getSkillNameSet,
  scoreOverlap,
  buildGapDescription,
};
