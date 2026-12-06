const { query } = require('../config/db');
const { DIAS_ALERTA_VENCIMIENTO } = require('../config/env');
const asyncHandler = require('../utils/asyncHandler');
const { crearError } = require('../utils/errores');
const { texto, entero, fechaISO } = require('../utils/validar');

// Historia: "ver el inventario con alertas de vencimiento"
const listar = asyncHandler(async (req, res) => {
  const { rows } = await query(
    `SELECT id, producto, tipo, cantidad, cantidad_disponible, fecha_vencimiento, nombre_donante, descripcion,
            (fecha_vencimiento - CURRENT_DATE) AS dias_restantes,
            CASE WHEN fecha_vencimiento < CURRENT_DATE THEN 'vencido'
                 WHEN fecha_vencimiento - CURRENT_DATE <= $1 THEN 'por_vencer'
                 ELSE 'vigente' END AS alerta
       FROM donaciones
      WHERE estado = 'recibida'
      ORDER BY fecha_vencimiento ASC, producto`,
    [DIAS_ALERTA_VENCIMIENTO]
  );
  const conStock = rows.filter((i) => i.cantidad_disponible > 0);
  const resumen = {
    vencidos: conStock.filter((i) => i.alerta === 'vencido').length,
    por_vencer: conStock.filter((i) => i.alerta === 'por_vencer').length,
    unidades_disponibles: conStock.filter((i) => i.alerta !== 'vencido').reduce((s, i) => s + i.cantidad_disponible, 0),
    dias_alerta: DIAS_ALERTA_VENCIMIENTO,
  };
  res.json({ items: rows, resumen });
});

// Gestión del inventario (solo administrador)
const actualizar = asyncHandler(async (req, res) => {
  const producto = texto(req.body.producto, 'producto');
  const tipo = texto(req.body.tipo, 'tipo');
  const vencimiento = fechaISO(req.body.fecha_vencimiento, 'fecha de vencimiento');
  const disponible = entero(req.body.cantidad_disponible, 'cantidad disponible', 0);

  const { rows } = await query(
    `UPDATE donaciones SET producto = $2, tipo = $3, fecha_vencimiento = $4, cantidad_disponible = $5::int
      WHERE id = $1 AND estado = 'recibida' AND $5::int <= cantidad RETURNING *`,
    [req.params.id, producto, tipo, vencimiento, disponible]
  );
  if (!rows[0]) throw crearError(400, 'No se pudo actualizar: revisa que la cantidad disponible no supere la cantidad recibida');
  res.json({ donacion: rows[0], mensaje: 'Inventario actualizado.' });
});

const eliminar = asyncHandler(async (req, res) => {
  const usada = await query('SELECT 1 FROM entrega_items WHERE donacion_id = $1 LIMIT 1', [req.params.id]);
  if (usada.rowCount) {
    throw crearError(409, 'Este producto ya tiene entregas registradas. Déjalo con cantidad disponible 0 para conservar el historial.');
  }
  const { rowCount } = await query('DELETE FROM donaciones WHERE id = $1', [req.params.id]);
  if (!rowCount) throw crearError(404, 'Producto no encontrado');
  res.json({ mensaje: 'Producto eliminado del inventario.' });
});

module.exports = { listar, actualizar, eliminar };
