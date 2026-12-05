-- ============================================================
--  Alimenta y Comparte · Esquema PostgreSQL
--  Uso:  psql -U postgres -d alimenta_comparte -f database/schema.sql
-- ============================================================
CREATE EXTENSION IF NOT EXISTS pgcrypto;

DROP TABLE IF EXISTS entrega_items, entregas, postulaciones, beneficiarios, donaciones, sedes, usuarios CASCADE;

-- Usuarios: donador (por defecto), voluntario y administrador
CREATE TABLE usuarios (
  id            SERIAL PRIMARY KEY,
  usuario       VARCHAR(50)  NOT NULL UNIQUE,
  nombre        VARCHAR(80)  NOT NULL,
  apellido      VARCHAR(80)  NOT NULL,
  correo        VARCHAR(120) NOT NULL UNIQUE,
  password_hash TEXT         NOT NULL,
  rol           VARCHAR(20)  NOT NULL DEFAULT 'donador'
                CHECK (rol IN ('donador', 'voluntario', 'administrador')),
  foto          TEXT,
  creado_en     TIMESTAMPTZ  NOT NULL DEFAULT now()
);

-- Lugares donde se entregan las donaciones
CREATE TABLE sedes (
  id        SERIAL PRIMARY KEY,
  nombre    VARCHAR(100) NOT NULL,
  direccion VARCHAR(160) NOT NULL,
  horario   VARCHAR(100) NOT NULL
);

-- Donaciones / productos (inventario).
-- 'pendiente' = el donante la registró y aún no llega a la sede.
-- 'recibida'  = un voluntario la recibió y ya forma parte del inventario.
CREATE TABLE donaciones (
  id                  SERIAL PRIMARY KEY,
  usuario_id          INT REFERENCES usuarios(id) ON DELETE SET NULL,
  nombre_donante      VARCHAR(120) NOT NULL,
  producto            VARCHAR(120) NOT NULL,
  tipo                VARCHAR(40)  NOT NULL,
  cantidad            INT  NOT NULL CHECK (cantidad > 0),
  cantidad_disponible INT  NOT NULL DEFAULT 0 CHECK (cantidad_disponible >= 0),
  fecha_vencimiento   DATE NOT NULL,
  descripcion         TEXT,
  estado              VARCHAR(12) NOT NULL DEFAULT 'pendiente'
                      CHECK (estado IN ('pendiente', 'recibida')),
  registrado_por      INT REFERENCES usuarios(id) ON DELETE SET NULL,
  creado_en           TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (cantidad_disponible <= cantidad)
);
CREATE INDEX idx_donaciones_vencimiento ON donaciones (fecha_vencimiento);

-- Beneficiarios (familias aprobadas)
CREATE TABLE beneficiarios (
  id              SERIAL PRIMARY KEY,
  nombre          VARCHAR(120) NOT NULL,
  direccion       VARCHAR(160) NOT NULL,
  correo          VARCHAR(120) NOT NULL,
  integrantes     INT NOT NULL CHECK (integrantes > 0),
  ingreso_mensual NUMERIC(10,2) NOT NULL DEFAULT 0,
  condiciones     TEXT,
  activo          BOOLEAN NOT NULL DEFAULT true,
  creado_en       TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Postulaciones (formulario "Postular aquí")
CREATE TABLE postulaciones (
  id                   SERIAL PRIMARY KEY,
  usuario_id           INT REFERENCES usuarios(id) ON DELETE SET NULL,
  nombre               VARCHAR(120) NOT NULL,
  direccion            VARCHAR(160) NOT NULL,
  correo               VARCHAR(120) NOT NULL,
  condiciones          TEXT NOT NULL,
  integrantes          INT  NOT NULL CHECK (integrantes > 0),
  ingreso_mensual      NUMERIC(10,2) NOT NULL DEFAULT 0,
  alimentos_necesarios TEXT NOT NULL,
  estado               VARCHAR(12) NOT NULL DEFAULT 'pendiente'
                       CHECK (estado IN ('pendiente', 'aprobada', 'rechazada', 'entregada')),
  respuesta_admin      TEXT,
  beneficiario_id      INT REFERENCES beneficiarios(id) ON DELETE SET NULL,
  creado_en            TIMESTAMPTZ NOT NULL DEFAULT now(),
  resuelto_en          TIMESTAMPTZ
);

-- Entregas realizadas por voluntarios
CREATE TABLE entregas (
  id              SERIAL PRIMARY KEY,
  beneficiario_id INT NOT NULL REFERENCES beneficiarios(id),
  postulacion_id  INT REFERENCES postulaciones(id) ON DELETE SET NULL,
  voluntario_id   INT NOT NULL REFERENCES usuarios(id),
  fecha           TIMESTAMPTZ NOT NULL DEFAULT now(),
  observaciones   TEXT
);
CREATE INDEX idx_entregas_beneficiario_fecha ON entregas (beneficiario_id, fecha DESC);

-- Productos incluidos en cada entrega
CREATE TABLE entrega_items (
  id          SERIAL PRIMARY KEY,
  entrega_id  INT NOT NULL REFERENCES entregas(id) ON DELETE CASCADE,
  donacion_id INT NOT NULL REFERENCES donaciones(id),
  cantidad    INT NOT NULL CHECK (cantidad > 0)
);
