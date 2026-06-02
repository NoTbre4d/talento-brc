-- ============================================================
-- TALENTO BRC — Script de Base de Datos MySQL
-- Versión: 1.0 | Motor de transición energética laboral
-- ============================================================

CREATE DATABASE IF NOT EXISTS talento_brc
	CHARACTER SET utf8mb4
	COLLATE utf8mb4_unicode_ci;

USE talento_brc;

-- ============================================================
-- TABLA: users
-- ============================================================
CREATE TABLE users (
	id          INT UNSIGNED     NOT NULL AUTO_INCREMENT,
	nombre      VARCHAR(100)     NOT NULL,
	email       VARCHAR(150)     NOT NULL UNIQUE,
	password    VARCHAR(255)     NOT NULL,
	rol         ENUM('worker','company','admin') NOT NULL DEFAULT 'worker',
	activo      TINYINT(1)       NOT NULL DEFAULT 1,
	created_at  DATETIME         NOT NULL DEFAULT CURRENT_TIMESTAMP,
	updated_at  DATETIME         NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
	PRIMARY KEY (id),
	INDEX idx_users_email (email),
	INDEX idx_users_rol   (rol)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLA: profiles
-- ============================================================
CREATE TABLE profiles (
	id                  INT UNSIGNED NOT NULL AUTO_INCREMENT,
	user_id             INT UNSIGNED NOT NULL,
	profesion_actual    VARCHAR(150),
	sector_origen       ENUM('petroleo','construccion','manufactura','servicios','otro'),
	experiencia_anios   TINYINT UNSIGNED DEFAULT 0,
	ubicacion           VARCHAR(100),
	telefono            VARCHAR(20),
	linkedin_url        VARCHAR(255),
	resumen_ia          TEXT,
	readiness_score     TINYINT UNSIGNED DEFAULT 0  COMMENT '0-100 % listo para transición',
	disponibilidad      ENUM('inmediata','1_mes','3_meses','no_disponible') DEFAULT 'inmediata',
	modalidad_preferida ENUM('presencial','remoto','hibrido') DEFAULT 'hibrido',
	salario_esperado    DECIMAL(10,2),
	foto_url            VARCHAR(255),
	created_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
	updated_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
	PRIMARY KEY (id),
	UNIQUE KEY uq_profiles_user (user_id),
	CONSTRAINT fk_profiles_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLA: skills
-- ============================================================
CREATE TABLE skills (
	id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
	nombre      VARCHAR(100) NOT NULL UNIQUE,
	categoria   ENUM('tecnica','blanda','digital','seguridad','renovables','otro') DEFAULT 'tecnica',
	sector      VARCHAR(80)  COMMENT 'sector al que pertenece principalmente',
	demanda_score TINYINT UNSIGNED DEFAULT 50 COMMENT 'demanda en mercado 0-100',
	created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY (id),
	INDEX idx_skills_categoria (categoria)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLA: user_skills  (N:M users ↔ skills)
-- ============================================================
CREATE TABLE user_skills (
	id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
	user_id    INT UNSIGNED NOT NULL,
	skill_id   INT UNSIGNED NOT NULL,
	nivel      ENUM('basico','intermedio','avanzado') NOT NULL DEFAULT 'basico',
	verificado TINYINT(1) DEFAULT 0,
	created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY (id),
	UNIQUE KEY uq_user_skill (user_id, skill_id),
	CONSTRAINT fk_us_user  FOREIGN KEY (user_id)  REFERENCES users(id)  ON DELETE CASCADE,
	CONSTRAINT fk_us_skill FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLA: courses
-- ============================================================
CREATE TABLE courses (
	id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
	nombre       VARCHAR(200) NOT NULL,
	proveedor    VARCHAR(100) NOT NULL COMMENT 'SENA, Coursera, Udemy, etc.',
	descripcion  TEXT,
	duracion_h   SMALLINT UNSIGNED COMMENT 'duración en horas',
	url          VARCHAR(255),
	precio       DECIMAL(10,2) DEFAULT 0.00 COMMENT '0 = gratuito',
	nivel        ENUM('basico','intermedio','avanzado') DEFAULT 'basico',
	sector_obj   VARCHAR(80) COMMENT 'sector objetivo (renovables, turismo, digital)',
	imagen_url   VARCHAR(255),
	activo       TINYINT(1) DEFAULT 1,
	created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY (id),
	INDEX idx_courses_proveedor (proveedor),
	INDEX idx_courses_nivel     (nivel)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLA: course_skills  (N:M courses ↔ skills)
-- ============================================================
CREATE TABLE course_skills (
	course_id INT UNSIGNED NOT NULL,
	skill_id  INT UNSIGNED NOT NULL,
	PRIMARY KEY (course_id, skill_id),
	CONSTRAINT fk_cs_course FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
	CONSTRAINT fk_cs_skill  FOREIGN KEY (skill_id)  REFERENCES skills(id)  ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLA: learning_paths
-- ============================================================
CREATE TABLE learning_paths (
	id              INT UNSIGNED NOT NULL AUTO_INCREMENT,
	nombre          VARCHAR(200) NOT NULL,
	descripcion     TEXT,
	sector_origen   VARCHAR(80)  COMMENT 'perfil de partida (ej: petrolero)',
	sector_destino  VARCHAR(80)  COMMENT 'sector al que transiciona',
	duracion_semanas TINYINT UNSIGNED,
	dificultad      ENUM('baja','media','alta') DEFAULT 'media',
	activo          TINYINT(1) DEFAULT 1,
	created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLA: learning_path_courses  (N:M paths ↔ courses, con orden)
-- ============================================================
CREATE TABLE learning_path_courses (
	learning_path_id INT UNSIGNED NOT NULL,
	course_id        INT UNSIGNED NOT NULL,
	orden            TINYINT UNSIGNED NOT NULL DEFAULT 1,
	obligatorio      TINYINT(1) DEFAULT 1,
	PRIMARY KEY (learning_path_id, course_id),
	CONSTRAINT fk_lpc_path   FOREIGN KEY (learning_path_id) REFERENCES learning_paths(id) ON DELETE CASCADE,
	CONSTRAINT fk_lpc_course FOREIGN KEY (course_id)        REFERENCES courses(id)        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLA: jobs
-- ============================================================
CREATE TABLE jobs (
	id             INT UNSIGNED NOT NULL AUTO_INCREMENT,
	empresa        VARCHAR(150) NOT NULL,
	titulo         VARCHAR(200) NOT NULL,
	descripcion    TEXT,
	sector         ENUM('renovables','turismo','digital','construccion','otro') NOT NULL,
	ubicacion      VARCHAR(100),
	modalidad      ENUM('presencial','remoto','hibrido') DEFAULT 'presencial',
	tipo_contrato  ENUM('fijo','obra_labor','prestacion','termino_indefinido') DEFAULT 'fijo',
	salario_min    DECIMAL(10,2),
	salario_max    DECIMAL(10,2),
	experiencia_min TINYINT UNSIGNED DEFAULT 0,
	activo         TINYINT(1) DEFAULT 1,
	fecha_cierre   DATE,
	created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
	updated_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
	PRIMARY KEY (id),
	INDEX idx_jobs_sector  (sector),
	INDEX idx_jobs_activo  (activo),
	INDEX idx_jobs_empresa (empresa)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLA: job_skills  (N:M jobs ↔ skills)
-- ============================================================
CREATE TABLE job_skills (
	job_id    INT UNSIGNED NOT NULL,
	skill_id  INT UNSIGNED NOT NULL,
	requerido TINYINT(1) DEFAULT 1 COMMENT '1=obligatorio, 0=deseable',
	PRIMARY KEY (job_id, skill_id),
	CONSTRAINT fk_js_job   FOREIGN KEY (job_id)   REFERENCES jobs(id)   ON DELETE CASCADE,
	CONSTRAINT fk_js_skill FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLA: recommendations
-- ============================================================
CREATE TABLE recommendations (
	id               INT UNSIGNED NOT NULL AUTO_INCREMENT,
	user_id          INT UNSIGNED NOT NULL,
	learning_path_id INT UNSIGNED NOT NULL,
	score_match      TINYINT UNSIGNED DEFAULT 0 COMMENT 'compatibilidad 0-100',
	motivo           TEXT COMMENT 'explicación de la recomendación',
	estado           ENUM('pendiente','en_progreso','completada','descartada') DEFAULT 'pendiente',
	created_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
	updated_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
	PRIMARY KEY (id),
	UNIQUE KEY uq_rec_user_path (user_id, learning_path_id),
	CONSTRAINT fk_rec_user FOREIGN KEY (user_id)          REFERENCES users(id)          ON DELETE CASCADE,
	CONSTRAINT fk_rec_path FOREIGN KEY (learning_path_id) REFERENCES learning_paths(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLA: job_applications  (postulaciones)
-- ============================================================
CREATE TABLE job_applications (
	id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
	user_id    INT UNSIGNED NOT NULL,
	job_id     INT UNSIGNED NOT NULL,
	estado     ENUM('aplicado','en_revision','entrevista','oferta','rechazado') DEFAULT 'aplicado',
	nota       TEXT,
	created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
	updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
	PRIMARY KEY (id),
	UNIQUE KEY uq_app_user_job (user_id, job_id),
	CONSTRAINT fk_app_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
	CONSTRAINT fk_app_job  FOREIGN KEY (job_id)  REFERENCES jobs(id)  ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLA: user_course_progress  (progreso en cursos)
-- ============================================================
CREATE TABLE user_course_progress (
	id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
	user_id     INT UNSIGNED NOT NULL,
	course_id   INT UNSIGNED NOT NULL,
	progreso    TINYINT UNSIGNED DEFAULT 0 COMMENT '0-100 %',
	completado  TINYINT(1) DEFAULT 0,
	iniciado_en DATETIME,
	completado_en DATETIME,
	created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY (id),
	UNIQUE KEY uq_ucp_user_course (user_id, course_id),
	CONSTRAINT fk_ucp_user   FOREIGN KEY (user_id)   REFERENCES users(id)    ON DELETE CASCADE,
	CONSTRAINT fk_ucp_course FOREIGN KEY (course_id) REFERENCES courses(id)  ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- DATOS SEMILLA — Skills
-- ============================================================
INSERT INTO skills (nombre, categoria, sector, demanda_score) VALUES
('Soldadura TIG/MIG',         'tecnica',   'petroleo',    60),
('Mantenimiento de válvulas',  'tecnica',   'petroleo',    55),
('Sistemas hidráulicos',       'tecnica',   'petroleo',    58),
('Instrumentación industrial', 'tecnica',   'petroleo',    70),
('Seguridad HSE',              'seguridad', 'petroleo',    85),
('Trabajo en alturas',         'seguridad', 'general',     80),
('Lectura de planos',          'tecnica',   'general',     75),
('Instalación paneles solares','renovables','renovables',  90),
('Mantenimiento aerogeneradores','renovables','renovables',88),
('Sistemas fotovoltaicos',     'renovables','renovables',  92),
('Electricidad básica',        'tecnica',   'general',     88),
('Sistemas SCADA',             'digital',   'renovables',  82),
('Eficiencia energética',      'renovables','renovables',  85),
('Excel avanzado',             'digital',   'general',     78),
('Google Workspace',           'digital',   'general',     72),
('Gestión de proyectos',       'blanda',    'general',     88),
('Comunicación efectiva',      'blanda',    'general',     90),
('Trabajo en equipo',          'blanda',    'general',     92),
('Atención al cliente',        'blanda',    'turismo',     82),
('Inglés básico',              'blanda',    'turismo',     79);

-- ============================================================
-- DATOS SEMILLA — Courses
-- ============================================================
INSERT INTO courses (nombre, proveedor, descripcion, duracion_h, url, precio, nivel, sector_obj) VALUES
('Instalación de Sistemas Fotovoltaicos', 'SENA Virtual', 'Aprende a instalar y mantener sistemas de energía solar residencial e industrial.', 80, 'https://sena.edu.co', 0.00, 'basico', 'renovables'),
('Electricidad Básica para Transición Energética', 'SENA Virtual', 'Fundamentos de electricidad orientados a personal con experiencia en industria pesada.', 60, 'https://sena.edu.co', 0.00, 'basico', 'renovables'),
('Mantenimiento de Aerogeneradores', 'Coursera', 'Técnicas de mantenimiento preventivo y correctivo en turbinas eólicas.', 120, 'https://coursera.org', 350000.00, 'intermedio', 'renovables'),
('Eficiencia Energética Industrial', 'edX', 'Diagnóstico y optimización de consumo energético en instalaciones industriales.', 90, 'https://edx.org', 0.00, 'intermedio', 'renovables'),
('Google Workspace para el Trabajo', 'SENA Virtual', 'Manejo de herramientas digitales: Gmail, Drive, Meet, Docs.', 30, 'https://sena.edu.co', 0.00, 'basico', 'digital'),
('Atención al Cliente y Turismo Sostenible', 'SENA Virtual', 'Habilidades de servicio al cliente aplicadas al turismo ecológico regional.', 40, 'https://sena.edu.co', 0.00, 'basico', 'turismo'),
('Gestión de Proyectos con metodología PMI', 'Platzi', 'Fundamentos de gestión de proyectos, cronogramas y control de costos.', 100, 'https://platzi.com', 180000.00, 'intermedio', 'general'),
('Sistemas SCADA para Energías Renovables', 'Udemy', 'Monitoreo y control de plantas solares y eólicas con sistemas SCADA.', 70, 'https://udemy.com', 120000.00, 'avanzado', 'renovables');

INSERT INTO course_skills (course_id, skill_id) VALUES
(1, 9), (1, 10), (1, 11),
(2, 11),
(3, 8), (3, 6),
(4, 13),
(5, 14), (5, 15),
(6, 17), (6, 18),
(7, 16),
(8, 12);

-- ============================================================
-- DATOS SEMILLA — Learning Paths
-- ============================================================
INSERT INTO learning_paths (nombre, descripcion, sector_origen, sector_destino, duracion_semanas, dificultad) VALUES
('Soldador Petrolero → Técnico Solar', 'Ruta diseñada para soldadores con experiencia en oil & gas que desean migrar a instalación y mantenimiento de sistemas solares.', 'petroleo', 'renovables', 12, 'media'),
('Operador Industrial → Técnico Eólico', 'Para operadores y técnicos de plantas industriales que quieren trabajar en parques eólicos.', 'petroleo', 'renovables', 16, 'alta'),
('Cualquier Sector → Digitalización Básica', 'Ruta de competencias digitales básicas para trabajadores de cualquier industria.', 'general', 'digital', 8, 'baja'),
('Trabajador Industrial → Guía de Turismo Ecológico', 'Transición hacia el turismo sostenible del Magdalena Medio.', 'general', 'turismo', 10, 'baja');

INSERT INTO learning_path_courses (learning_path_id, course_id, orden, obligatorio) VALUES
(1, 2, 1, 1),
(1, 1, 2, 1),
(1, 4, 3, 0),
(2, 2, 1, 1),
(2, 3, 2, 1),
(2, 8, 3, 0),
(3, 5, 1, 1),
(3, 7, 2, 0),
(4, 6, 1, 1),
(4, 5, 2, 0);

-- ============================================================
-- DATOS SEMILLA — Jobs
-- ============================================================
INSERT INTO jobs (empresa, titulo, descripcion, sector, ubicacion, modalidad, tipo_contrato, salario_min, salario_max, experiencia_min) VALUES
('SolarCol S.A.S', 'Técnico de Instalación Solar', 'Instalación y mantenimiento de sistemas fotovoltaicos residenciales e industriales en la región del Magdalena Medio.', 'renovables', 'Barrancabermeja', 'presencial', 'fijo', 2500000, 3500000, 0),
('Eólica del Norte', 'Técnico de Mantenimiento Eólico', 'Mantenimiento preventivo y correctivo de aerogeneradores. Trabajo en campo, disponibilidad para desplazamientos.', 'renovables', 'Bucaramanga', 'presencial', 'fijo', 3200000, 4500000, 2),
('EcoTurismo BRC', 'Guía de Turismo Ecológico', 'Acompañamiento a turistas en recorridos por el Magdalena Medio. Deseable inglés básico.', 'turismo', 'Barrancabermeja', 'presencial', 'termino_indefinido', 1800000, 2200000, 0),
('Digital Minds SAS', 'Asistente de Soporte IT', 'Soporte técnico básico a usuarios, manejo de herramientas de colaboración digital.', 'digital', 'Barrancabermeja', 'remoto', 'prestacion', 1500000, 2000000, 0),
('GreenEnergy Colombia', 'Supervisor de Planta Solar', 'Supervisión de operaciones en planta fotovoltaica de 50MW. Requiere experiencia previa en industria.', 'renovables', 'Puerto Wilches', 'presencial', 'termino_indefinido', 4000000, 5500000, 3);

INSERT INTO job_skills (job_id, skill_id, requerido) VALUES
(1, 9, 1), (1, 11, 1), (1, 10, 0),
(2, 8, 1), (2, 11, 1), (2, 6, 1),
(3, 17, 1), (3, 18, 0),
(4, 14, 1), (4, 15, 1),
(5, 10, 1), (5, 12, 1), (5, 16, 1);
