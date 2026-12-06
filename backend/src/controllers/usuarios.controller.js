const { query } = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const { crearError } = require('../utils/errores');
const { obtenerEstadisticas, datosPublicos } = require('./auth.controller');

// El donador puede convertirse en voluntario (y volver) sin cerrar sesión
const cambiarRol = asyncHandler(async (req, res) => {
  const { rol } = req.body;
  if (!['donador', 'voluntario'].includes(rol)) throw crearError(400, 'Rol no válido');
  if (req.usuario.rol === 'administrador') throw crearError(403, 'El administrador no puede cambiar de rol');

  const { rows } = await query('UPDATE usuarios SET rol = $1 WHERE id = $2 RETURNING *', [rol, req.usuario.id]);
  res.json({ usuario: datosPublicos(rows[0]), estadisticas: await obtenerEstadisticas(req.usuario.id) });
});

// La foto llega ya redimensionada desde el navegador como data URL
const cambiarFoto = asyncHandler(async (req, res) => {
  const { foto } = req.body;
  if (typeof foto !== 'string' || !foto.startsWith('data:image/') || foto.length > 400000) {
    throw crearError(400, 'La imagen no es válida o es demasiado pesada');
  }
  const { rows } = await query('UPDATE usuarios SET foto = $1 WHERE id = $2 RETURNING *', [foto, req.usuario.id]);
  res.json({ usuario: datosPublicos(rows[0]), estadisticas: await obtenerEstadisticas(req.usuario.id) });
});

module.exports = { cambiarRol, cambiarFoto };
