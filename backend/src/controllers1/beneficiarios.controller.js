const { query } = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const { crearError } = require('../utils/errores');
const { texto, entero, correo: validarCorreo } = require('../utils/validar');

const listar = asyncHandler(async (req, res) => {
  const { rows } = await query(
    `SELECT b.id, b.nombre, b.direccion, b.correo, b.integrantes, b.ingreso_mensual::float AS ingreso_mensual,
            b.condiciones, b.activo,
            (SELECT COUNT(*)::int FROM entregas e WHERE e.beneficiario_id = b.id) AS total_entregas,
            (SELECT max(e.fecha) FROM entregas e WHERE e.beneficiario_id = b.id) AS ultima_entrega
       FROM beneficiarios b ORDER BY b.activo DESC, b.nombre`
  );
  res.json({ beneficiarios: rows });
});

const actualizar = asyncHandler(async (req, res) => {
  const b = req.body;
  const { rows } = await query(
    `UPDATE beneficiarios SET nombre = $2, direccion = $3, correo = $4, integrantes = $5, activo = COALESCE($6, activo)
      WHERE id = $1 RETURNING *`,
    [
      req.params.id,
      texto(b.nombre, 'nombre', 2),
      texto(b.direccion, 'dirección', 3),
      validarCorreo(b.correo),
      entero(b.integrantes, 'integrantes'),
      typeof b.activo === 'boolean' ? b.activo : null,
    ]
  );
  if (!rows[0]) throw crearError(404, 'Beneficiario no encontrado');
  res.json({ beneficiario: rows[0], mensaje: 'Beneficiario actualizado.' });
});

// Si ya recibió entregas se desactiva (se conserva el historial); si no, se elimina
const eliminar = asyncHandler(async (req, res) => {
  const entregas = await query('SELECT 1 FROM entregas WHERE beneficiario_id = $1 LIMIT 1', [req.params.id]);
  if (entregas.rowCount) {
    await query('UPDATE beneficiarios SET activo = false WHERE id = $1', [req.params.id]);
    return res.json({ mensaje: 'Tenía entregas registradas, por eso quedó como inactivo en lugar de eliminarse.' });
  }
  const { rowCount } = await query('DELETE FROM beneficiarios WHERE id = $1', [req.params.id]);
  if (!rowCount) throw crearError(404, 'Beneficiario no encontrado');
  res.json({ mensaje: 'Beneficiario eliminado.' });
});

module.exports = { listar, actualizar, eliminar };
