-- ACTIVATI V4 — ejecutar en una base previamente seleccionada. No elimina tablas ni datos.

CREATE TABLE IF NOT EXISTS activos (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      codigo VARCHAR(120) NOT NULL UNIQUE, nombre VARCHAR(120) NOT NULL, categoria VARCHAR(120) NOT NULL,
      marca VARCHAR(120) NOT NULL, modelo VARCHAR(120) NOT NULL DEFAULT '', serie VARCHAR(120) NOT NULL DEFAULT '',
      area VARCHAR(120) NOT NULL, responsable VARCHAR(120) NOT NULL DEFAULT '', estado VARCHAR(40) NOT NULL,
      fechaAdquisicion DATE NULL,
      INDEX idx_activos_estado (estado)
    ) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS mantenimientos (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      activoId INT UNSIGNED NOT NULL, tipo VARCHAR(30) NOT NULL, fechaProgramada DATE NOT NULL,
      fechaRealizada DATE NULL, tecnico VARCHAR(120) NOT NULL, descripcion VARCHAR(1200) NOT NULL,
      costo DECIMAL(12,2) NOT NULL DEFAULT 0, estado VARCHAR(30) NOT NULL,
      INDEX idx_mt_fecha (fechaProgramada), INDEX idx_mt_activo (activoId),
      CONSTRAINT fk_mantenimiento_activo FOREIGN KEY (activoId) REFERENCES activos(id) ON DELETE RESTRICT
    ) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS usuarios (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      nombre VARCHAR(120) NOT NULL, correo VARCHAR(190) NOT NULL UNIQUE,
      clave_hash VARCHAR(255) NOT NULL, rol ENUM('admin','operador','lector') NOT NULL DEFAULT 'lector',
      activo TINYINT(1) NOT NULL DEFAULT 1,
      creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS sesiones (
      token_hash CHAR(64) PRIMARY KEY, csrf CHAR(64) NOT NULL, usuario_id INT UNSIGNED NOT NULL,
      expira_en DATETIME NOT NULL,
      CONSTRAINT fk_sesion_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
      INDEX idx_sesion_expira (expira_en)
    ) ENGINE=InnoDB;
