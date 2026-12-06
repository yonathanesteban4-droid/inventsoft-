-- =====================================================================
-- InventSoft - Base de datos completa (MySQL / MariaDB)
-- Único script: crea la base, las tablas, las vistas y los datos de demostración.
-- Uso:  mysql -u root -p < database/inventsoft.sql      (o Importar en phpMyAdmin)
-- =====================================================================
SET NAMES utf8mb4;
CREATE DATABASE IF NOT EXISTS inventsoft CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE inventsoft;

-- ---------------------------------------------------------------------
-- CATÁLOGOS (listas que se reutilizan: evitan repetir texto y errores de escritura)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS roles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(30) NOT NULL UNIQUE,
  descripcion VARCHAR(200)
);

CREATE TABLE IF NOT EXISTS categorias (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(60) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS unidades (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(20) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS proveedores (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL UNIQUE,
  contacto VARCHAR(100) NULL,
  telefono VARCHAR(30) NULL,
  correo VARCHAR(150) NULL,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  creado TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ---------------------------------------------------------------------
-- USUARIOS Y ROLES
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  correo VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NULL,            -- bcrypt; NULL = aún no ha creado su contraseña
  rol_id INT NOT NULL,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  creado TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  ultimo_acceso DATETIME NULL,
  FOREIGN KEY (rol_id) REFERENCES roles(id)
);

-- ---------------------------------------------------------------------
-- INVENTARIO
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS materiales (
  cod VARCHAR(20) PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  categoria_id INT NOT NULL,
  unidad_id INT NOT NULL,
  stock INT NOT NULL DEFAULT 0 CHECK (stock >= 0),
  `min` INT NOT NULL DEFAULT 0 CHECK (`min` >= 0),   -- nivel mínimo: de aquí salen las alertas
  creado TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (categoria_id) REFERENCES categorias(id),
  FOREIGN KEY (unidad_id) REFERENCES unidades(id)
);

-- Kárdex: cada entrada o salida. "resp" guarda el nombre del responsable en el momento del
-- registro (así el historial se conserva aunque el usuario se elimine) y usuario_id lo enlaza.
CREATE TABLE IF NOT EXISTS movimientos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  fecha DATE NOT NULL,
  cod VARCHAR(20) NOT NULL,
  tipo ENUM('Entrada','Salida') NOT NULL,
  cant INT NOT NULL CHECK (cant > 0),
  usuario_id INT NULL,
  resp VARCHAR(100) NOT NULL,
  ref VARCHAR(100),                            -- factura u orden de trabajo (O.T.)
  FOREIGN KEY (cod) REFERENCES materiales(cod),
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS pedidos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  fecha DATE NOT NULL,
  proveedor_id INT NOT NULL,
  cod VARCHAR(20) NOT NULL,
  cant INT NOT NULL CHECK (cant > 0),
  urg ENUM('Alta','Media','Baja') NOT NULL DEFAULT 'Media',
  estado ENUM('Pendiente','Aprobado','Enviado','Recibido') NOT NULL DEFAULT 'Pendiente',
  usuario_id INT NULL,                         -- quién hizo el pedido
  FOREIGN KEY (proveedor_id) REFERENCES proveedores(id),
  FOREIGN KEY (cod) REFERENCES materiales(cod),
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL
);

-- ---------------------------------------------------------------------
-- AUDITORÍA: quién hizo qué y cuándo (inicios de sesión y cambios en los datos)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS auditoria (
  id INT AUTO_INCREMENT PRIMARY KEY,
  fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  usuario_id INT NULL,
  usuario VARCHAR(100) NOT NULL,
  accion VARCHAR(30) NOT NULL,                 -- Crear, Editar, Eliminar, Login, Contraseña...
  entidad VARCHAR(30) NOT NULL,                -- material, movimiento, pedido, usuario...
  registro VARCHAR(50) NULL,                   -- código o id del registro afectado
  detalle VARCHAR(255) NULL,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL
);

-- ---------------------------------------------------------------------
-- VISTAS: de aquí salen alertas, stock y reportes (se calculan, no se guardan duplicados)
-- ---------------------------------------------------------------------
CREATE OR REPLACE VIEW v_materiales AS
  SELECT m.cod, m.nombre, c.nombre AS cat, u.nombre AS unidad, m.stock, m.`min`,
         CASE WHEN m.stock <= 0 THEN 'Agotado'
              WHEN m.stock <= m.`min` THEN 'Bajo stock'
              ELSE 'Suficiente' END AS estado
  FROM materiales m
  JOIN categorias c ON c.id = m.categoria_id
  JOIN unidades u ON u.id = m.unidad_id;

CREATE OR REPLACE VIEW v_alertas AS
  SELECT * FROM v_materiales WHERE estado <> 'Suficiente';

CREATE OR REPLACE VIEW v_resumen_categorias AS
  SELECT c.nombre AS categoria,
         COUNT(m.cod) AS materiales,
         COALESCE(SUM(m.stock), 0) AS stock_total,
         COALESCE(SUM(m.stock <= 0), 0) AS agotados,
         COALESCE(SUM(m.stock > 0 AND m.stock <= m.`min`), 0) AS bajo_stock
  FROM categorias c LEFT JOIN materiales m ON m.categoria_id = c.id
  GROUP BY c.id, c.nombre;

CREATE OR REPLACE VIEW v_kardex AS
  SELECT mv.id, mv.fecha, mv.cod, m.nombre AS material, mv.tipo, mv.cant, mv.resp, mv.ref
  FROM movimientos mv JOIN materiales m ON m.cod = mv.cod;

CREATE OR REPLACE VIEW v_pedidos AS
  SELECT p.id, p.fecha, pr.nombre AS prov, p.cod, m.nombre AS material, p.cant, p.urg, p.estado
  FROM pedidos p
  JOIN proveedores pr ON pr.id = p.proveedor_id
  JOIN materiales m ON m.cod = p.cod;

-- ---------------------------------------------------------------------
-- DATOS DE DEMOSTRACIÓN (las contraseñas NO se siembran: se crean con scripts/crear-admin.js
-- o con "¿Olvidaste tu contraseña?", siempre encriptadas con bcrypt)
-- ---------------------------------------------------------------------
INSERT IGNORE INTO roles (nombre, descripcion) VALUES
('Administrador', 'Todo: materiales, movimientos, pedidos y gestión de usuarios'),
('Operario', 'Ver, crear y editar materiales; registrar movimientos y pedidos'),
('Usuario', 'Solo consulta');

INSERT IGNORE INTO categorias (nombre) VALUES
('Láminas'), ('Pinturas'), ('Consumibles'), ('Herramientas'), ('Soldadura'), ('Seguridad');

INSERT IGNORE INTO unidades (nombre) VALUES
('Unidad'), ('Galón'), ('Kilo'), ('Pliego'), ('Rollo'), ('Caja');

INSERT IGNORE INTO proveedores (nombre) VALUES
('Pinturas del Norte'), ('Aceros Bogotá'), ('Distribuidora Autopartes'), ('Suministros Industriales');

INSERT IGNORE INTO usuarios (nombre, correo, password_hash, rol_id, activo) VALUES
('Yonathan Mendoza', 'admin@inventsoft.com', NULL, (SELECT id FROM roles WHERE nombre='Administrador'), TRUE),
('Carlos Pinto', 'cpinto@inventsoft.com', NULL, (SELECT id FROM roles WHERE nombre='Operario'), TRUE),
('Andrea Ruiz', 'aruiz@inventsoft.com', NULL, (SELECT id FROM roles WHERE nombre='Operario'), TRUE),
('Luis Ortega', 'lortega@inventsoft.com', NULL, (SELECT id FROM roles WHERE nombre='Usuario'), TRUE),
('Marta Salcedo', 'msalcedo@inventsoft.com', NULL, (SELECT id FROM roles WHERE nombre='Usuario'), FALSE);

INSERT IGNORE INTO materiales (cod, nombre, categoria_id, unidad_id, stock, `min`)
SELECT d.cod, d.nombre, c.id, u.id, d.stock, d.minimo FROM (
  SELECT 'MAT-001' cod, 'Lámina cold rolled cal. 18' nombre, 'Láminas' cat, 'Unidad' unidad, 42 stock, 15 minimo UNION ALL
  SELECT 'MAT-002', 'Pintura poliuretano blanca', 'Pinturas', 'Galón', 8, 10 UNION ALL
  SELECT 'MAT-003', 'Masilla plástica', 'Consumibles', 'Kilo', 30, 12 UNION ALL
  SELECT 'MAT-004', 'Lija P320', 'Consumibles', 'Pliego', 120, 50 UNION ALL
  SELECT 'MAT-005', 'Lija P800', 'Consumibles', 'Pliego', 0, 40 UNION ALL
  SELECT 'MAT-006', 'Thinner', 'Pinturas', 'Galón', 25, 10 UNION ALL
  SELECT 'MAT-007', 'Barniz automotriz', 'Pinturas', 'Galón', 6, 8 UNION ALL
  SELECT 'MAT-008', 'Cinta de enmascarar', 'Consumibles', 'Rollo', 64, 30 UNION ALL
  SELECT 'MAT-009', 'Disco de corte 4½"', 'Herramientas', 'Unidad', 48, 20 UNION ALL
  SELECT 'MAT-010', 'Alambre MIG 0.8 mm', 'Soldadura', 'Rollo', 0, 6 UNION ALL
  SELECT 'MAT-011', 'Primer epóxico', 'Pinturas', 'Galón', 14, 6 UNION ALL
  SELECT 'MAT-012', 'Guantes de nitrilo', 'Seguridad', 'Caja', 22, 10
) d JOIN categorias c ON c.nombre = d.cat JOIN unidades u ON u.nombre = d.unidad;

INSERT INTO movimientos (fecha, cod, tipo, cant, usuario_id, resp, ref)
SELECT d.fecha, d.cod, d.tipo, d.cant, u.id, d.resp, d.ref FROM (
  SELECT '2025-09-10' fecha, 'MAT-002' cod, 'Salida' tipo, 3 cant, 'Carlos Pinto' resp, 'O.T. 1045' ref UNION ALL
  SELECT '2025-09-09', 'MAT-001', 'Entrada', 20, 'Yonathan Mendoza', 'Factura F-2231' UNION ALL
  SELECT '2025-09-08', 'MAT-005', 'Salida', 40, 'Andrea Ruiz', 'O.T. 1041' UNION ALL
  SELECT '2025-09-06', 'MAT-007', 'Salida', 2, 'Carlos Pinto', 'O.T. 1039' UNION ALL
  SELECT '2025-09-05', 'MAT-004', 'Entrada', 60, 'Yonathan Mendoza', 'Factura F-2198' UNION ALL
  SELECT '2025-09-04', 'MAT-010', 'Salida', 6, 'Luis Ortega', 'O.T. 1036' UNION ALL
  SELECT '2025-09-03', 'MAT-003', 'Entrada', 15, 'Yonathan Mendoza', 'Factura F-2175'
) d LEFT JOIN usuarios u ON u.nombre = d.resp
WHERE NOT EXISTS (SELECT 1 FROM movimientos);

INSERT INTO pedidos (fecha, proveedor_id, cod, cant, urg, estado, usuario_id)
SELECT d.fecha, p.id, d.cod, d.cant, d.urg, d.estado, (SELECT id FROM usuarios WHERE correo = 'admin@inventsoft.com') FROM (
  SELECT '2025-09-09' fecha, 'Pinturas del Norte' prov, 'MAT-002' cod, 12 cant, 'Alta' urg, 'Enviado' estado UNION ALL
  SELECT '2025-09-08', 'Aceros Bogotá', 'MAT-010', 10, 'Alta', 'Pendiente'
) d JOIN proveedores p ON p.nombre = d.prov
WHERE NOT EXISTS (SELECT 1 FROM pedidos);
