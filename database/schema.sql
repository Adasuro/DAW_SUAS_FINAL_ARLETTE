-- ============================================================================
-- Universidad Nacional del Centro del Perú (UNCP)
-- Facultad de Ingeniería de Sistemas
-- Curso: Desarrollo de Aplicaciones Web - Evaluación Final
-- Base de datos: daw_final_estudiantes
-- ============================================================================

CREATE DATABASE IF NOT EXISTS daw_final_estudiantes
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE daw_final_estudiantes;

-- Tabla de usuarios para autenticacion JWT
CREATE TABLE IF NOT EXISTS usuarios (
    id BIGINT NOT NULL AUTO_INCREMENT,
    nombre_completo VARCHAR(120) NOT NULL,
    email VARCHAR(150) NOT NULL,
    password VARCHAR(255) NOT NULL,
    rol VARCHAR(20) NOT NULL DEFAULT 'USER',
    fecha_registro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT uk_usuarios_email UNIQUE (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabla de estudiantes para operaciones CRUD
CREATE TABLE IF NOT EXISTS estudiantes (
    id BIGINT NOT NULL AUTO_INCREMENT,
    codigo VARCHAR(20) NOT NULL,
    dni VARCHAR(8) NOT NULL,
    nombres VARCHAR(100) NOT NULL,
    apellidos VARCHAR(100) NOT NULL,
    correo_electronico VARCHAR(150) NOT NULL,
    carrera_profesional VARCHAR(120) NOT NULL,
    fecha_creacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT uk_estudiantes_codigo UNIQUE (codigo),
    CONSTRAINT uk_estudiantes_dni UNIQUE (dni),
    CONSTRAINT uk_estudiantes_correo UNIQUE (correo_electronico)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Datos iniciales de ejemplo (opcionales)
INSERT IGNORE INTO estudiantes (codigo, dni, nombres, apellidos, correo_electronico, carrera_profesional) VALUES
    ('2022200427L', '74859612', 'Arlette', 'Suárez Román', 'e_2022200427L@uncp.edu.pe', 'Ingeniería de Sistemas'),
    ('2022200115K', '73412589', 'Diego Alonso', 'Mendoza Quispe', 'e_2022200115K@uncp.edu.pe', 'Ingeniería de Sistemas'),
    ('2021100842A', '71984326', 'Valeria Sofía', 'Huamán Paredes', 'e_2021100842A@uncp.edu.pe', 'Ingeniería Industrial'),
    ('2023100294C', '76230415', 'Mateo Sebastián', 'Rojas Córdova', 'e_2023100294C@uncp.edu.pe', 'Ingeniería Eléctrica'),
    ('2022100638B', '75102938', 'Camila Fernanda', 'Salazar Vega', 'e_2022100638B@uncp.edu.pe', 'Ingeniería de Sistemas');
