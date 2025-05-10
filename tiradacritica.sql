-- Elimina la base de datos si ya existe
DROP DATABASE IF EXISTS tiradacritica;

-- Crea la base de datos
CREATE DATABASE tiradacritica;

-- Usa la base de datos
USE tiradacritica;

-- Elimina las tablas si existen (en orden por relaciones)
DROP TABLE IF EXISTS MonstruoEnPartida;
DROP TABLE IF EXISTS PersonajeEnPartida;
DROP TABLE IF EXISTS Monstruo;
DROP TABLE IF EXISTS Partida;
DROP TABLE IF EXISTS Personaje;
DROP TABLE IF EXISTS Usuario;

-- Tabla de usuarios
CREATE TABLE Usuario (
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) UNIQUE NOT NULL,
    contrasena TEXT NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    es_admin TINYINT(1) DEFAULT 0,
    avatar LONGBLOB,
    avatar_mime VARCHAR(50)
);

-- Tabla de personajes
CREATE TABLE Personaje (
    id_personaje INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL,
    clase VARCHAR(50),
    nivel INT,
    avatar_url TEXT,
    usuario_id INT,
    FOREIGN KEY (usuario_id) REFERENCES Usuario(id_usuario) ON DELETE CASCADE
);

-- Tabla de partidas
CREATE TABLE Partida (
    id_partida INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    numero_jugadores INT,
    dias_semana VARCHAR(100),
    horario TIME,
    codigo_invitacion VARCHAR(20) UNIQUE,
    id_master INT,
    FOREIGN KEY (id_master) REFERENCES Usuario(id_usuario) ON DELETE SET NULL
);

-- Tabla intermedia: personajes en partidas
CREATE TABLE PersonajeEnPartida (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_personaje INT,
    id_partida INT,
    id_usuario INT,
    FOREIGN KEY (id_personaje) REFERENCES Personaje(id_personaje) ON DELETE CASCADE,
    FOREIGN KEY (id_partida) REFERENCES Partida(id_partida) ON DELETE CASCADE,
    FOREIGN KEY (id_usuario) REFERENCES Usuario(id_usuario) ON DELETE CASCADE
);

-- Tabla de monstruos
CREATE TABLE Monstruo (
    id_monstruo INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    tipo VARCHAR(50),
    nivel INT,
    descripcion TEXT,
    estadisticas JSON,
    imagen_url TEXT
);

-- Relación entre partidas y monstruos
CREATE TABLE MonstruoEnPartida (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_partida INT,
    id_monstruo INT,
    FOREIGN KEY (id_partida) REFERENCES Partida(id_partida) ON DELETE CASCADE,
    FOREIGN KEY (id_monstruo) REFERENCES Monstruo(id_monstruo) ON DELETE CASCADE
);

-- ===================================
-- DATOS DE PRUEBA
-- ===================================

-- Usuarios
INSERT INTO Usuario (nombre, contrasena, email, es_admin) VALUES
('Elena', '$2b$12$InraCk8LY028rrmPw0UEqO6Cc7S4FyskSyN9ps0xLGNxxkH9tKoJS', 'elena@example.com', 0),
('Marco', '$2b$12$InraCk8LY028rrmPw0UEqO6Cc7S4FyskSyN9ps0xLGNxxkH9tKoJS', 'marco@example.com', 1),
('Lucía', '$2b$12$InraCk8LY028rrmPw0UEqO6Cc7S4FyskSyN9ps0xLGNxxkH9tKoJS', 'lucia@example.com', 0);

-- Personajes
INSERT INTO Personaje (nombre, clase, nivel, usuario_id) VALUES
('Tharion', 'Guerrero', 3, 1),
('Nyssa', 'Hechicera', 2, 2),
('Brug', 'Bárbaro', 4, 3);

-- Partidas
INSERT INTO Partida (nombre, descripcion, numero_jugadores, dias_semana, horario, codigo_invitacion, id_master) VALUES
('Mazmorra de los Ecos', 'Una antigua mazmorra llena de secretos.', 4, 'Lunes, Miércoles', '20:00:00', 'ECO123', 2),
('Asedio al Bastión', 'Los jugadores deben defender un bastión enano.', 5, 'Viernes', '21:30:00', 'BAST456', 1),
('La Niebla de Velmor', 'Un misterioso pueblo envuelto en niebla.', 3, 'Domingo', '18:00:00', 'VEL789', 3);

-- Relación personaje - usuario - partida
INSERT INTO PersonajeEnPartida (id_personaje, id_usuario, id_partida) VALUES
(1, 1, 2),
(2, 2, 1),
(3, 3, 3);

-- Monstruos
INSERT INTO Monstruo (nombre, tipo, nivel, descripcion, estadisticas) VALUES
('Goblin', 'Humanoide', 1, 'Criatura pequeña y agresiva.', '{"hp": 7, "ataque": 5, "defensa": 2}'),
('Dragón Joven', 'Dragón', 6, 'Un dragón joven con aliento de fuego.', '{"hp": 120, "ataque": 20, "defensa": 15}'),
('Espectro', 'No muerto', 4, 'Una sombra incorpórea que consume vida.', '{"hp": 45, "ataque": 10, "defensa": 8}');

-- Relación monstruos - partidas
INSERT INTO MonstruoEnPartida (id_partida, id_monstruo) VALUES
(1, 1),
(2, 2),
(3, 3);




