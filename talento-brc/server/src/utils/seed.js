const prisma = require('../config/prisma');

const main = async () => {
  await prisma.jobApplication.deleteMany();
  await prisma.recommendation.deleteMany();
  await prisma.userCourseProgress.deleteMany();
  await prisma.learningPathCourse.deleteMany();
  await prisma.courseSkill.deleteMany();
  await prisma.jobSkill.deleteMany();
  await prisma.userSkill.deleteMany();
  await prisma.profile.deleteMany();
  await prisma.job.deleteMany();
  await prisma.learningPath.deleteMany();
  await prisma.course.deleteMany();
  await prisma.skill.deleteMany();
  await prisma.user.deleteMany();

  const skills = await prisma.skill.createMany({
    data: [
      { nombre: 'Soldadura TIG/MIG', categoria: 'tecnica', sector: 'petroleo', demandaScore: 60 },
      { nombre: 'Mantenimiento de válvulas', categoria: 'tecnica', sector: 'petroleo', demandaScore: 55 },
      { nombre: 'Sistemas hidráulicos', categoria: 'tecnica', sector: 'petroleo', demandaScore: 58 },
      { nombre: 'Instrumentación industrial', categoria: 'tecnica', sector: 'petroleo', demandaScore: 70 },
      { nombre: 'Seguridad HSE', categoria: 'seguridad', sector: 'petroleo', demandaScore: 85 },
      { nombre: 'Trabajo en alturas', categoria: 'seguridad', sector: 'general', demandaScore: 80 },
      { nombre: 'Lectura de planos', categoria: 'tecnica', sector: 'general', demandaScore: 75 },
      { nombre: 'Instalación paneles solares', categoria: 'renovables', sector: 'renovables', demandaScore: 90 },
      { nombre: 'Mantenimiento aerogeneradores', categoria: 'renovables', sector: 'renovables', demandaScore: 88 },
      { nombre: 'Sistemas fotovoltaicos', categoria: 'renovables', sector: 'renovables', demandaScore: 92 },
      { nombre: 'Electricidad básica', categoria: 'tecnica', sector: 'general', demandaScore: 88 },
      { nombre: 'Sistemas SCADA', categoria: 'digital', sector: 'renovables', demandaScore: 82 },
      { nombre: 'Eficiencia energética', categoria: 'renovables', sector: 'renovables', demandaScore: 85 },
      { nombre: 'Excel avanzado', categoria: 'digital', sector: 'general', demandaScore: 78 },
      { nombre: 'Google Workspace', categoria: 'digital', sector: 'general', demandaScore: 72 },
      { nombre: 'Gestión de proyectos', categoria: 'blanda', sector: 'general', demandaScore: 88 },
      { nombre: 'Comunicación efectiva', categoria: 'blanda', sector: 'general', demandaScore: 90 },
      { nombre: 'Trabajo en equipo', categoria: 'blanda', sector: 'general', demandaScore: 92 },
      { nombre: 'Atención al cliente', categoria: 'blanda', sector: 'turismo', demandaScore: 82 },
      { nombre: 'Inglés básico', categoria: 'blanda', sector: 'turismo', demandaScore: 79 },
    ],
    skipDuplicates: true,
  });

  const skillRecords = await prisma.skill.findMany();
  const skillByName = Object.fromEntries(skillRecords.map((skill) => [skill.nombre, skill]));

  const courses = await prisma.course.createMany({
    data: [
      { nombre: 'Instalación de Sistemas Fotovoltaicos', proveedor: 'SENA Virtual', descripcion: 'Aprende a instalar y mantener sistemas de energía solar residencial e industrial.', duracionH: 80, url: 'https://sena.edu.co', precio: 0, nivel: 'basico', sectorObj: 'renovables' },
      { nombre: 'Electricidad Básica para Transición Energética', proveedor: 'SENA Virtual', descripcion: 'Fundamentos de electricidad orientados a personal con experiencia en industria pesada.', duracionH: 60, url: 'https://sena.edu.co', precio: 0, nivel: 'basico', sectorObj: 'renovables' },
      { nombre: 'Mantenimiento de Aerogeneradores', proveedor: 'Coursera', descripcion: 'Técnicas de mantenimiento preventivo y correctivo en turbinas eólicas.', duracionH: 120, url: 'https://coursera.org', precio: 350000, nivel: 'intermedio', sectorObj: 'renovables' },
      { nombre: 'Eficiencia Energética Industrial', proveedor: 'edX', descripcion: 'Diagnóstico y optimización de consumo energético en instalaciones industriales.', duracionH: 90, url: 'https://edx.org', precio: 0, nivel: 'intermedio', sectorObj: 'renovables' },
      { nombre: 'Google Workspace para el Trabajo', proveedor: 'SENA Virtual', descripcion: 'Manejo de herramientas digitales: Gmail, Drive, Meet, Docs.', duracionH: 30, url: 'https://sena.edu.co', precio: 0, nivel: 'basico', sectorObj: 'digital' },
      { nombre: 'Atención al Cliente y Turismo Sostenible', proveedor: 'SENA Virtual', descripcion: 'Habilidades de servicio al cliente aplicadas al turismo ecológico regional.', duracionH: 40, url: 'https://sena.edu.co', precio: 0, nivel: 'basico', sectorObj: 'turismo' },
      { nombre: 'Gestión de Proyectos con metodología PMI', proveedor: 'Platzi', descripcion: 'Fundamentos de gestión de proyectos, cronogramas y control de costos.', duracionH: 100, url: 'https://platzi.com', precio: 180000, nivel: 'intermedio', sectorObj: 'general' },
      { nombre: 'Sistemas SCADA para Energías Renovables', proveedor: 'Udemy', descripcion: 'Monitoreo y control de plantas solares y eólicas con sistemas SCADA.', duracionH: 70, url: 'https://udemy.com', precio: 120000, nivel: 'avanzado', sectorObj: 'renovables' },
    ],
    skipDuplicates: true,
  });

  const courseRecords = await prisma.course.findMany();
  const courseByName = Object.fromEntries(courseRecords.map((course) => [course.nombre, course]));

  await prisma.courseSkill.createMany({
    data: [
      { courseId: courseByName['Instalación de Sistemas Fotovoltaicos'].id, skillId: skillByName['Instalación paneles solares'].id },
      { courseId: courseByName['Instalación de Sistemas Fotovoltaicos'].id, skillId: skillByName['Sistemas fotovoltaicos'].id },
      { courseId: courseByName['Instalación de Sistemas Fotovoltaicos'].id, skillId: skillByName['Electricidad básica'].id },
      { courseId: courseByName['Electricidad Básica para Transición Energética'].id, skillId: skillByName['Electricidad básica'].id },
      { courseId: courseByName['Mantenimiento de Aerogeneradores'].id, skillId: skillByName['Mantenimiento aerogeneradores'].id },
      { courseId: courseByName['Mantenimiento de Aerogeneradores'].id, skillId: skillByName['Trabajo en alturas'].id },
      { courseId: courseByName['Eficiencia Energética Industrial'].id, skillId: skillByName['Eficiencia energética'].id },
      { courseId: courseByName['Google Workspace para el Trabajo'].id, skillId: skillByName['Excel avanzado'].id },
      { courseId: courseByName['Google Workspace para el Trabajo'].id, skillId: skillByName['Google Workspace'].id },
      { courseId: courseByName['Atención al Cliente y Turismo Sostenible'].id, skillId: skillByName['Atención al cliente'].id },
      { courseId: courseByName['Atención al Cliente y Turismo Sostenible'].id, skillId: skillByName['Inglés básico'].id },
      { courseId: courseByName['Gestión de Proyectos con metodología PMI'].id, skillId: skillByName['Gestión de proyectos'].id },
      { courseId: courseByName['Sistemas SCADA para Energías Renovables'].id, skillId: skillByName['Sistemas SCADA'].id },
    ],
  });

  const learningPaths = await prisma.learningPath.createMany({
    data: [
      { nombre: 'Soldador Petrolero → Técnico Solar', descripcion: 'Ruta diseñada para soldadores con experiencia en oil & gas que desean migrar a instalación y mantenimiento de sistemas solares.', sectorOrigen: 'petroleo', sectorDestino: 'renovables', duracionSemanas: 12, dificultad: 'media' },
      { nombre: 'Operador Industrial → Técnico Eólico', descripcion: 'Para operadores y técnicos de plantas industriales que quieren trabajar en parques eólicos.', sectorOrigen: 'petroleo', sectorDestino: 'renovables', duracionSemanas: 16, dificultad: 'alta' },
      { nombre: 'Cualquier Sector → Digitalización Básica', descripcion: 'Ruta de competencias digitales básicas para trabajadores de cualquier industria.', sectorOrigen: 'general', sectorDestino: 'digital', duracionSemanas: 8, dificultad: 'baja' },
      { nombre: 'Trabajador Industrial → Guía de Turismo Ecológico', descripcion: 'Transición hacia el turismo sostenible del Magdalena Medio.', sectorOrigen: 'general', sectorDestino: 'turismo', duracionSemanas: 10, dificultad: 'baja' },
    ],
    skipDuplicates: true,
  });

  const pathRecords = await prisma.learningPath.findMany();
  const pathByName = Object.fromEntries(pathRecords.map((path) => [path.nombre, path]));

  await prisma.learningPathCourse.createMany({
    data: [
      { learningPathId: pathByName['Soldador Petrolero → Técnico Solar'].id, courseId: courseByName['Electricidad Básica para Transición Energética'].id, orden: 1, obligatorio: true },
      { learningPathId: pathByName['Soldador Petrolero → Técnico Solar'].id, courseId: courseByName['Instalación de Sistemas Fotovoltaicos'].id, orden: 2, obligatorio: true },
      { learningPathId: pathByName['Soldador Petrolero → Técnico Solar'].id, courseId: courseByName['Eficiencia Energética Industrial'].id, orden: 3, obligatorio: false },
      { learningPathId: pathByName['Operador Industrial → Técnico Eólico'].id, courseId: courseByName['Electricidad Básica para Transición Energética'].id, orden: 1, obligatorio: true },
      { learningPathId: pathByName['Operador Industrial → Técnico Eólico'].id, courseId: courseByName['Mantenimiento de Aerogeneradores'].id, orden: 2, obligatorio: true },
      { learningPathId: pathByName['Operador Industrial → Técnico Eólico'].id, courseId: courseByName['Sistemas SCADA para Energías Renovables'].id, orden: 3, obligatorio: false },
      { learningPathId: pathByName['Cualquier Sector → Digitalización Básica'].id, courseId: courseByName['Google Workspace para el Trabajo'].id, orden: 1, obligatorio: true },
      { learningPathId: pathByName['Cualquier Sector → Digitalización Básica'].id, courseId: courseByName['Gestión de Proyectos con metodología PMI'].id, orden: 2, obligatorio: false },
      { learningPathId: pathByName['Trabajador Industrial → Guía de Turismo Ecológico'].id, courseId: courseByName['Atención al Cliente y Turismo Sostenible'].id, orden: 1, obligatorio: true },
      { learningPathId: pathByName['Trabajador Industrial → Guía de Turismo Ecológico'].id, courseId: courseByName['Google Workspace para el Trabajo'].id, orden: 2, obligatorio: false },
    ],
  });

  await prisma.job.createMany({
    data: [
      { empresa: 'SolarCol S.A.S', titulo: 'Técnico de Instalación Solar', descripcion: 'Instalación y mantenimiento de sistemas fotovoltaicos residenciales e industriales en la región del Magdalena Medio.', sector: 'renovables', ubicacion: 'Barrancabermeja', modalidad: 'presencial', tipoContrato: 'fijo', salarioMin: 2500000, salarioMax: 3500000, experienciaMin: 0 },
      { empresa: 'Eólica del Norte', titulo: 'Técnico de Mantenimiento Eólico', descripcion: 'Mantenimiento preventivo y correctivo de aerogeneradores. Trabajo en campo, disponibilidad para desplazamientos.', sector: 'renovables', ubicacion: 'Bucaramanga', modalidad: 'presencial', tipoContrato: 'fijo', salarioMin: 3200000, salarioMax: 4500000, experienciaMin: 2 },
      { empresa: 'EcoTurismo BRC', titulo: 'Guía de Turismo Ecológico', descripcion: 'Acompañamiento a turistas en recorridos por el Magdalena Medio. Deseable inglés básico.', sector: 'turismo', ubicacion: 'Barrancabermeja', modalidad: 'presencial', tipoContrato: 'termino_indefinido', salarioMin: 1800000, salarioMax: 2200000, experienciaMin: 0 },
      { empresa: 'Digital Minds SAS', titulo: 'Asistente de Soporte IT', descripcion: 'Soporte técnico básico a usuarios, manejo de herramientas de colaboración digital.', sector: 'digital', ubicacion: 'Barrancabermeja', modalidad: 'remoto', tipoContrato: 'prestacion', salarioMin: 1500000, salarioMax: 2000000, experienciaMin: 0 },
      { empresa: 'GreenEnergy Colombia', titulo: 'Supervisor de Planta Solar', descripcion: 'Supervisión de operaciones en planta fotovoltaica de 50MW. Requiere experiencia previa en industria.', sector: 'renovables', ubicacion: 'Puerto Wilches', modalidad: 'presencial', tipoContrato: 'termino_indefinido', salarioMin: 4000000, salarioMax: 5500000, experienciaMin: 3 },
    ],
    skipDuplicates: true,
  });

  const jobRecords = await prisma.job.findMany();
  const jobByTitle = Object.fromEntries(jobRecords.map((job) => [job.titulo, job]));

  await prisma.jobSkill.createMany({
    data: [
      { jobId: jobByTitle['Técnico de Instalación Solar'].id, skillId: skillByName['Instalación paneles solares'].id, requerido: true },
      { jobId: jobByTitle['Técnico de Instalación Solar'].id, skillId: skillByName['Electricidad básica'].id, requerido: true },
      { jobId: jobByTitle['Técnico de Instalación Solar'].id, skillId: skillByName['Sistemas fotovoltaicos'].id, requerido: false },
      { jobId: jobByTitle['Técnico de Mantenimiento Eólico'].id, skillId: skillByName['Mantenimiento aerogeneradores'].id, requerido: true },
      { jobId: jobByTitle['Técnico de Mantenimiento Eólico'].id, skillId: skillByName['Electricidad básica'].id, requerido: true },
      { jobId: jobByTitle['Técnico de Mantenimiento Eólico'].id, skillId: skillByName['Trabajo en alturas'].id, requerido: true },
      { jobId: jobByTitle['Guía de Turismo Ecológico'].id, skillId: skillByName['Atención al cliente'].id, requerido: true },
      { jobId: jobByTitle['Guía de Turismo Ecológico'].id, skillId: skillByName['Inglés básico'].id, requerido: false },
      { jobId: jobByTitle['Asistente de Soporte IT'].id, skillId: skillByName['Excel avanzado'].id, requerido: true },
      { jobId: jobByTitle['Asistente de Soporte IT'].id, skillId: skillByName['Google Workspace'].id, requerido: true },
      { jobId: jobByTitle['Supervisor de Planta Solar'].id, skillId: skillByName['Sistemas fotovoltaicos'].id, requerido: true },
      { jobId: jobByTitle['Supervisor de Planta Solar'].id, skillId: skillByName['Sistemas SCADA'].id, requerido: true },
      { jobId: jobByTitle['Supervisor de Planta Solar'].id, skillId: skillByName['Gestión de proyectos'].id, requerido: true },
    ],
  });

  console.log('Seed completado para Talento BRC');
};

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
