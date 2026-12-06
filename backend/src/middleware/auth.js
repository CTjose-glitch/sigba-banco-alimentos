const jwt = require('jsonwebtoken');
const { query } = require('../config/db');
const { JWT_SECRET } = require('../config/env');
const asyncHandler = require('../utils/asyncHandler');
const { crearError } = require('../utils/errores');

// Verifica el token y carga el usuario actual (con su rol vigente) en req.usuario
const autenticar = asyncHandler(async (req, res, next) => {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  if (!token) throw crearError(401, 'Inicia sesión para continuar');

  let datos;
  try {
    datos = jwt.verify(token, JWT_SECRET);
  } catch {
    throw crearError(401, 'Tu sesión expiró, inicia sesión nuevamente');
  }

  const { rows } = await query(
    'SELECT id, usuario, nombre, apellido, correo, rol, foto FROM usuarios WHERE id = $1',
    [datos.id]
  );
  if (!rows[0]) throw crearError(401, 'Usuario no encontrado');
  req.usuario = rows[0];
  next();
});

// Limita una ruta a ciertos roles: permitirRoles('administrador', 'voluntario')
const permitirRoles = (...roles) => (req, res, next) =>
  roles.includes(req.usuario.rol) ? next() : next(crearError(403, 'No tienes permiso para esta acción'));

module.exports = { autenticar, permitirRoles };
