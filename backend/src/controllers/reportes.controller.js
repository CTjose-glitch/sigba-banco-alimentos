const { query } = require('../config/db');
const { DIAS_ALERTA_VENCIMIENTO } = require('../config/env');
const asyncHandler = require('../utils/asyncHandler');

const resumen = asyncHandler(async (req, res) => {
  const [inventario, entregas, peticiones, porMes, top] = await Promise.all([
    query(
      `SELECT COALESCE(SUM(cantidad), 0)::int AS recibidas,
              COALESCE(SUM(cantidad_disponible) FILTER (WHERE fecha_vencimiento >= CURRENT_DATE), 0)::int AS disponibles,
              COUNT(*) FILTER (WHERE fecha_vencimiento < CURRENT_DATE AND cantidad_disponible > 0)::int AS vencidos,
              COUNT(*) FILTER (WHERE fecha_vencimiento >= CURRENT_DATE
                                 AND fecha_vencimiento - CURRENT_DATE <= $1 AND cantidad_disponible > 0)::int AS por_vencer
         FROM donaciones WHERE estado = 'recibida'`,
      [DIAS_ALERTA_VENCIMIENTO]
    ),
    query(
      `SELECT COUNT(*)::int AS entregas, COUNT(DISTINCT beneficiario_id)::int AS familias,
              (SELECT COALESCE(SUM(cantidad), 0)::int FROM entrega_items) AS unidades
         FROM entregas`
    ),
    query("SELECT COUNT(*)::int AS pendientes FROM postulaciones WHERE estado = 'pendiente'"),
    query(
      `SELECT to_char(date_trunc('month', fecha), 'YYYY-MM') AS mes, COUNT(*)::int AS total
         FROM entregas WHERE fecha >= date_trunc('month', now()) - interval '5 months'
        GROUP BY 1 ORDER BY 1`
    ),
    query(
      `SELECT d.producto, SUM(ei.cantidad)::int AS total
         FROM entrega_items ei JOIN donaciones d ON d.id = ei.donacion_id
        GROUP BY d.producto ORDER BY total DESC LIMIT 5`
    ),
  ]);

  res.json({
    inventario: inventario.rows[0],
    entregas: entregas.rows[0],
    postulaciones_pendientes: peticiones.rows[0].pendientes,
    entregas_por_mes: porMes.rows,
    productos_mas_entregados: top.rows,
  });
});

module.exports = { resumen };
