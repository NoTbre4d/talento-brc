-- =============================================================
--  TALENTO BRC — Script PostgreSQL
--  Ejecutar en pgAdmin > Query Tool sobre la BD "talento_brc"
--  Primero: CREATE DATABASE talento_brc; (desde pgAdmin o psql)
-- =============================================================

-- ─────────────────────────────────────────
--  TIPOS ENUM
-- ─────────────────────────────────────────
CREATE TYPE "Role" AS ENUM ('worker', 'company', 'admin');
CREATE TYPE "SkillCategory" AS ENUM ('tecnica', 'blanda', 'digital', 'seguridad', 'renovables', 'otro');
CREATE TYPE "SkillLevel" AS ENUM ('basico', 'intermedio', 'avanzado');
CREATE TYPE "Availability" AS ENUM ('inmediata', 'un_mes', 'tres_meses', 'no_disponible');
CREATE TYPE "Modality" AS ENUM ('presencial', 'remoto', 'hibrido');
CREATE TYPE "PathDifficulty" AS ENUM ('baja', 'media', 'alta');
CREATE TYPE "CourseLevel" AS ENUM ('basico', 'intermedio', 'avanzado');
CREATE TYPE "JobSector" AS ENUM ('renovables', 'turismo', 'digital', 'construccion', 'otro');
CREATE TYPE "ContractType" AS ENUM ('fijo', 'obra_labor', 'prestacion', 'termino_indefinido');
CREATE TYPE "RecommendationStatus" AS ENUM ('pendiente', 'en_progreso', 'completada', 'descartada');
CREATE TYPE "ApplicationStatus" AS ENUM ('aplicado', 'en_revision', 'entrevista', 'oferta', 'rechazado');

-- ─────────────────────────────────────────
--  TABLAS
-- ─────────────────────────────────────────

CREATE TABLE users (
    id          SERIAL PRIMARY KEY,
    nombre      VARCHAR(100) NOT NULL,
    email       VARCHAR(150) NOT NULL UNIQUE,
    password    VARCHAR(255) NOT NULL,
    rol         "Role" NOT NULL DEFAULT 'worker',
    activo      BOOLEAN NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_rol   ON users(rol);

CREATE TABLE profiles (
    id                  SERIAL PRIMARY KEY,
    user_id             INT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    profesion_actual    VARCHAR(150),
    sector_origen       VARCHAR(80),
    sector_destino      VARCHAR(80),
    experiencia_anios   INT NOT NULL DEFAULT 0,
    ubicacion           VARCHAR(100),
    telefono            VARCHAR(20),
    linkedin_url        VARCHAR(255),
    resumen_ia          TEXT,
    readiness_score     INT NOT NULL DEFAULT 0,
    disponibilidad      "Availability" NOT NULL DEFAULT 'inmediata',
    modalidad_preferida "Modality" NOT NULL DEFAULT 'hibrido',
    salario_esperado    NUMERIC(10,2),
    foto_url            VARCHAR(255),
    created_at          TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE skills (
    id            SERIAL PRIMARY KEY,
    nombre        VARCHAR(100) NOT NULL UNIQUE,
    categoria     "SkillCategory" NOT NULL DEFAULT 'tecnica',
    sector        VARCHAR(80),
    demanda_score INT NOT NULL DEFAULT 50,
    created_at    TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_skills_categoria ON skills(categoria);

CREATE TABLE user_skills (
    id         SERIAL PRIMARY KEY,
    user_id    INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    skill_id   INT NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
    nivel      "SkillLevel" NOT NULL DEFAULT 'basico',
    verificado BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_user_skill UNIQUE(user_id, skill_id)
);

CREATE TABLE courses (
    id          SERIAL PRIMARY KEY,
    nombre      VARCHAR(200) NOT NULL,
    proveedor   VARCHAR(100) NOT NULL,
    descripcion TEXT,
    duracion_h  INT,
    url         VARCHAR(255),
    precio      NUMERIC(10,2) DEFAULT 0,
    nivel       "CourseLevel" NOT NULL DEFAULT 'basico',
    sector_obj  VARCHAR(80),
    imagen_url  VARCHAR(255),
    activo      BOOLEAN NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_courses_proveedor ON courses(proveedor);
CREATE INDEX idx_courses_nivel     ON courses(nivel);

CREATE TABLE course_skills (
    course_id INT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    skill_id  INT NOT NULL REFERENCES skills(id)  ON DELETE CASCADE,
    PRIMARY KEY (course_id, skill_id)
);

CREATE TABLE learning_paths (
    id               SERIAL PRIMARY KEY,
    nombre           VARCHAR(200) NOT NULL,
    descripcion      TEXT,
    sector_origen    VARCHAR(80),
    sector_destino   VARCHAR(80),
    duracion_semanas INT,
    dificultad       "PathDifficulty" NOT NULL DEFAULT 'media',
    activo           BOOLEAN NOT NULL DEFAULT TRUE,
    created_at       TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE learning_path_courses (
    learning_path_id INT NOT NULL REFERENCES learning_paths(id) ON DELETE CASCADE,
    course_id        INT NOT NULL REFERENCES courses(id)        ON DELETE CASCADE,
    orden            INT NOT NULL DEFAULT 1,
    obligatorio      BOOLEAN NOT NULL DEFAULT TRUE,
    PRIMARY KEY (learning_path_id, course_id)
);

CREATE TABLE jobs (
    id              SERIAL PRIMARY KEY,
    empresa         VARCHAR(150) NOT NULL,
    titulo          VARCHAR(200) NOT NULL,
    descripcion     TEXT,
    sector          "JobSector" NOT NULL,
    ubicacion       VARCHAR(100),
    modalidad       "Modality" NOT NULL DEFAULT 'presencial',
    tipo_contrato   "ContractType" NOT NULL DEFAULT 'fijo',
    salario_min     NUMERIC(10,2),
    salario_max     NUMERIC(10,2),
    experiencia_min INT NOT NULL DEFAULT 0,
    activo          BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_cierre    DATE,
    created_at      TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_jobs_sector  ON jobs(sector);
CREATE INDEX idx_jobs_activo  ON jobs(activo);
CREATE INDEX idx_jobs_empresa ON jobs(empresa);

CREATE TABLE job_skills (
    job_id    INT NOT NULL REFERENCES jobs(id)   ON DELETE CASCADE,
    skill_id  INT NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
    requerido BOOLEAN NOT NULL DEFAULT TRUE,
    PRIMARY KEY (job_id, skill_id)
);

CREATE TABLE recommendations (
    id               SERIAL PRIMARY KEY,
    user_id          INT NOT NULL REFERENCES users(id)          ON DELETE CASCADE,
    learning_path_id INT NOT NULL REFERENCES learning_paths(id) ON DELETE CASCADE,
    score_match      INT NOT NULL DEFAULT 0,
    motivo           TEXT,
    estado           "RecommendationStatus" NOT NULL DEFAULT 'pendiente',
    created_at       TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at       TIMESTAMP NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_rec_user_path UNIQUE(user_id, learning_path_id)
);

CREATE TABLE job_applications (
    id         SERIAL PRIMARY KEY,
    user_id    INT NOT NULL REFERENCES users(id)  ON DELETE CASCADE,
    job_id     INT NOT NULL REFERENCES jobs(id)   ON DELETE CASCADE,
    estado     "ApplicationStatus" NOT NULL DEFAULT 'aplicado',
    nota       TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_app_user_job UNIQUE(user_id, job_id)
);

CREATE TABLE user_course_progress (
    id            SERIAL PRIMARY KEY,
    user_id       INT NOT NULL REFERENCES users(id)   ON DELETE CASCADE,
    course_id     INT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    progreso      INT NOT NULL DEFAULT 0,
    completado    BOOLEAN NOT NULL DEFAULT FALSE,
    iniciado_en   TIMESTAMP,
    completado_en TIMESTAMP,
    created_at    TIMESTAMP NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_ucp_user_course UNIQUE(user_id, course_id)
);

-- ─────────────────────────────────────────
--  FUNCIÓN updated_at automático
-- ─────────────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated_at          BEFORE UPDATE ON users          FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_recommendations_updated_at BEFORE UPDATE ON recommendations FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_job_applications_updated_at BEFORE UPDATE ON job_applications FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_jobs_updated_at           BEFORE UPDATE ON jobs            FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_profiles_updated_at       BEFORE UPDATE ON profiles        FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ─────────────────────────────────────────
--  DATOS SEMILLA (Skills, Cursos, Rutas, Empleos)
-- ─────────────────────────────────────────

INSERT INTO skills (nombre, categoria, sector, demanda_score) VALUES
('Soldadura TIG/MIG',              'tecnica',    'petroleo',   60),
('Mantenimiento de válvulas',       'tecnica',    'petroleo',   55),
('Sistemas hidráulicos',            'tecnica',    'petroleo',   58),
('Instrumentación industrial',      'tecnica',    'petroleo',   70),
('Seguridad HSE',                  'seguridad',  'petroleo',   85),
('Trabajo en alturas',             'seguridad',  'general',    80),
('Lectura de planos',              'tecnica',    'general',    75),
('Instalación paneles solares',    'renovables', 'renovables', 90),
('Mantenimiento aerogeneradores',  'renovables', 'renovables', 88),
('Sistemas fotovoltaicos',         'renovables', 'renovables', 92),
('Electricidad básica',            'tecnica',    'general',    88),
('Sistemas SCADA',                 'digital',    'renovables', 82),
('Eficiencia energética',          'renovables', 'renovables', 85),
('Excel avanzado',                 'digital',    'general',    78),
('Google Workspace',               'digital',    'general',    72),
('Gestión de proyectos',           'blanda',     'general',    88),
('Comunicación efectiva',          'blanda',     'general',    90),
('Trabajo en equipo',              'blanda',     'general',    92),
('Atención al cliente',            'blanda',     'turismo',    82),
('Inglés básico',                  'blanda',     'turismo',    79)
ON CONFLICT (nombre) DO NOTHING;

INSERT INTO courses (nombre, proveedor, descripcion, duracion_h, url, precio, nivel, sector_obj) VALUES
('Instalación de Sistemas Fotovoltaicos',     'SENA Virtual', 'Aprende a instalar y mantener sistemas de energía solar.', 80,  'https://sena.edu.co',    0,      'basico',      'renovables'),
('Electricidad Básica para Transición Energética', 'SENA Virtual', 'Fundamentos de electricidad para técnicos industriales.', 60, 'https://sena.edu.co',    0,      'basico',      'renovables'),
('Mantenimiento de Aerogeneradores',          'Coursera',     'Técnicas de mantenimiento en turbinas eólicas.',           120, 'https://coursera.org',  350000, 'intermedio',  'renovables'),
('Eficiencia Energética Industrial',          'edX',          'Diagnóstico y optimización de consumo energético.',         90, 'https://edx.org',         0,      'intermedio',  'renovables'),
('Google Workspace para el Trabajo',          'SENA Virtual', 'Herramientas digitales: Gmail, Drive, Meet, Docs.',         30, 'https://sena.edu.co',    0,      'basico',      'digital'),
('Atención al Cliente y Turismo Sostenible',  'SENA Virtual', 'Servicio al cliente para turismo ecológico regional.',      40, 'https://sena.edu.co',    0,      'basico',      'turismo'),
('Gestión de Proyectos con metodología PMI',  'Platzi',       'Fundamentos de gestión de proyectos PMI.',                100, 'https://platzi.com',  180000, 'intermedio',  'general'),
('Sistemas SCADA para Energías Renovables',   'Udemy',        'Monitoreo y control de plantas solares y eólicas.',         70, 'https://udemy.com',   120000, 'avanzado',    'renovables');

-- Habilidades por curso
INSERT INTO course_skills (course_id, skill_id) VALUES
((SELECT id FROM courses WHERE nombre='Instalación de Sistemas Fotovoltaicos'),     (SELECT id FROM skills WHERE nombre='Instalación paneles solares')),
((SELECT id FROM courses WHERE nombre='Instalación de Sistemas Fotovoltaicos'),     (SELECT id FROM skills WHERE nombre='Sistemas fotovoltaicos')),
((SELECT id FROM courses WHERE nombre='Instalación de Sistemas Fotovoltaicos'),     (SELECT id FROM skills WHERE nombre='Electricidad básica')),
((SELECT id FROM courses WHERE nombre='Electricidad Básica para Transición Energética'), (SELECT id FROM skills WHERE nombre='Electricidad básica')),
((SELECT id FROM courses WHERE nombre='Mantenimiento de Aerogeneradores'),           (SELECT id FROM skills WHERE nombre='Mantenimiento aerogeneradores')),
((SELECT id FROM courses WHERE nombre='Mantenimiento de Aerogeneradores'),           (SELECT id FROM skills WHERE nombre='Trabajo en alturas')),
((SELECT id FROM courses WHERE nombre='Eficiencia Energética Industrial'),           (SELECT id FROM skills WHERE nombre='Eficiencia energética')),
((SELECT id FROM courses WHERE nombre='Google Workspace para el Trabajo'),           (SELECT id FROM skills WHERE nombre='Excel avanzado')),
((SELECT id FROM courses WHERE nombre='Google Workspace para el Trabajo'),           (SELECT id FROM skills WHERE nombre='Google Workspace')),
((SELECT id FROM courses WHERE nombre='Atención al Cliente y Turismo Sostenible'),   (SELECT id FROM skills WHERE nombre='Atención al cliente')),
((SELECT id FROM courses WHERE nombre='Atención al Cliente y Turismo Sostenible'),   (SELECT id FROM skills WHERE nombre='Inglés básico')),
((SELECT id FROM courses WHERE nombre='Gestión de Proyectos con metodología PMI'),   (SELECT id FROM skills WHERE nombre='Gestión de proyectos')),
((SELECT id FROM courses WHERE nombre='Sistemas SCADA para Energías Renovables'),    (SELECT id FROM skills WHERE nombre='Sistemas SCADA'));

INSERT INTO learning_paths (nombre, descripcion, sector_origen, sector_destino, duracion_semanas, dificultad) VALUES
('Soldador Petrolero → Técnico Solar',         'Ruta para soldadores oil & gas que migran a instalación solar.',       'petroleo', 'renovables', 12, 'media'),
('Operador Industrial → Técnico Eólico',       'Para técnicos industriales que quieren trabajar en parques eólicos.', 'petroleo', 'renovables', 16, 'alta'),
('Cualquier Sector → Digitalización Básica',   'Competencias digitales básicas para cualquier trabajador.',            'general',  'digital',    8,  'baja'),
('Trabajador Industrial → Turismo Ecológico',  'Transición al turismo sostenible del Magdalena Medio.',               'general',  'turismo',    10, 'baja');

-- Cursos por ruta
INSERT INTO learning_path_courses (learning_path_id, course_id, orden, obligatorio) VALUES
((SELECT id FROM learning_paths WHERE nombre='Soldador Petrolero → Técnico Solar'), (SELECT id FROM courses WHERE nombre='Electricidad Básica para Transición Energética'), 1, TRUE),
((SELECT id FROM learning_paths WHERE nombre='Soldador Petrolero → Técnico Solar'), (SELECT id FROM courses WHERE nombre='Instalación de Sistemas Fotovoltaicos'),            2, TRUE),
((SELECT id FROM learning_paths WHERE nombre='Soldador Petrolero → Técnico Solar'), (SELECT id FROM courses WHERE nombre='Eficiencia Energética Industrial'),                  3, FALSE),
((SELECT id FROM learning_paths WHERE nombre='Operador Industrial → Técnico Eólico'), (SELECT id FROM courses WHERE nombre='Electricidad Básica para Transición Energética'), 1, TRUE),
((SELECT id FROM learning_paths WHERE nombre='Operador Industrial → Técnico Eólico'), (SELECT id FROM courses WHERE nombre='Mantenimiento de Aerogeneradores'),                2, TRUE),
((SELECT id FROM learning_paths WHERE nombre='Operador Industrial → Técnico Eólico'), (SELECT id FROM courses WHERE nombre='Sistemas SCADA para Energías Renovables'),         3, FALSE),
((SELECT id FROM learning_paths WHERE nombre='Cualquier Sector → Digitalización Básica'), (SELECT id FROM courses WHERE nombre='Google Workspace para el Trabajo'),           1, TRUE),
((SELECT id FROM learning_paths WHERE nombre='Cualquier Sector → Digitalización Básica'), (SELECT id FROM courses WHERE nombre='Gestión de Proyectos con metodología PMI'),  2, FALSE),
((SELECT id FROM learning_paths WHERE nombre='Trabajador Industrial → Turismo Ecológico'), (SELECT id FROM courses WHERE nombre='Atención al Cliente y Turismo Sostenible'),  1, TRUE),
((SELECT id FROM learning_paths WHERE nombre='Trabajador Industrial → Turismo Ecológico'), (SELECT id FROM courses WHERE nombre='Google Workspace para el Trabajo'),           2, FALSE);

INSERT INTO jobs (empresa, titulo, descripcion, sector, ubicacion, modalidad, tipo_contrato, salario_min, salario_max, experiencia_min) VALUES
('SolarCol S.A.S',      'Técnico de Instalación Solar',   'Instalación y mantenimiento de paneles solares residenciales e industriales en Magdalena Medio.',  'renovables', 'Barrancabermeja', 'presencial', 'fijo',               2500000, 3500000, 0),
('Eólica del Norte',    'Técnico de Mantenimiento Eólico','Mantenimiento preventivo y correctivo de aerogeneradores. Disponibilidad para desplazamientos.',  'renovables', 'Bucaramanga',     'presencial', 'fijo',               3200000, 4500000, 2),
('EcoTurismo BRC',      'Guía de Turismo Ecológico',      'Acompañamiento a turistas en el Magdalena Medio. Deseable inglés básico.',                         'turismo',    'Barrancabermeja', 'presencial', 'termino_indefinido', 1800000, 2200000, 0),
('Digital Minds SAS',   'Asistente de Soporte IT',        'Soporte técnico básico a usuarios, manejo de herramientas de colaboración digital.',                'digital',    'Barrancabermeja', 'remoto',     'prestacion',         1500000, 2000000, 0),
('GreenEnergy Colombia','Supervisor de Planta Solar',      'Supervisión de operaciones en planta fotovoltaica de 50MW. Requiere experiencia previa.',           'renovables', 'Puerto Wilches',  'presencial', 'termino_indefinido', 4000000, 5500000, 3);

INSERT INTO job_skills (job_id, skill_id, requerido) VALUES
((SELECT id FROM jobs WHERE titulo='Técnico de Instalación Solar'),   (SELECT id FROM skills WHERE nombre='Instalación paneles solares'),   TRUE),
((SELECT id FROM jobs WHERE titulo='Técnico de Instalación Solar'),   (SELECT id FROM skills WHERE nombre='Electricidad básica'),           TRUE),
((SELECT id FROM jobs WHERE titulo='Técnico de Instalación Solar'),   (SELECT id FROM skills WHERE nombre='Sistemas fotovoltaicos'),        FALSE),
((SELECT id FROM jobs WHERE titulo='Técnico de Mantenimiento Eólico'),(SELECT id FROM skills WHERE nombre='Mantenimiento aerogeneradores'), TRUE),
((SELECT id FROM jobs WHERE titulo='Técnico de Mantenimiento Eólico'),(SELECT id FROM skills WHERE nombre='Electricidad básica'),           TRUE),
((SELECT id FROM jobs WHERE titulo='Técnico de Mantenimiento Eólico'),(SELECT id FROM skills WHERE nombre='Trabajo en alturas'),            TRUE),
((SELECT id FROM jobs WHERE titulo='Guía de Turismo Ecológico'),      (SELECT id FROM skills WHERE nombre='Atención al cliente'),          TRUE),
((SELECT id FROM jobs WHERE titulo='Guía de Turismo Ecológico'),      (SELECT id FROM skills WHERE nombre='Inglés básico'),                FALSE),
((SELECT id FROM jobs WHERE titulo='Asistente de Soporte IT'),        (SELECT id FROM skills WHERE nombre='Excel avanzado'),               TRUE),
((SELECT id FROM jobs WHERE titulo='Asistente de Soporte IT'),        (SELECT id FROM skills WHERE nombre='Google Workspace'),             TRUE),
((SELECT id FROM jobs WHERE titulo='Supervisor de Planta Solar'),     (SELECT id FROM skills WHERE nombre='Sistemas fotovoltaicos'),        TRUE),
((SELECT id FROM jobs WHERE titulo='Supervisor de Planta Solar'),     (SELECT id FROM skills WHERE nombre='Sistemas SCADA'),               TRUE),
((SELECT id FROM jobs WHERE titulo='Supervisor de Planta Solar'),     (SELECT id FROM skills WHERE nombre='Gestión de proyectos'),         TRUE);
