const { query, transaccion } = require('../config/db');
const { DIAS_ENTRE_ENTREGAS } = require('../config/env');
const asyncHandler = require('../utils/asyncHandler');
const { crearError } = require('../utils/errores');

// Historia: "registrar una entrega a un beneficiario"
// Reglas de negocio (todas dentro de una transacción):
//   1) no se entregan productos vencidos
//   2) no se entrega más cantidad de la disponible
//   3) no se repite la entrega a una misma familia dentro de DIAS_ENTRE_ENTREGAS
const crear = asyncHandler(async (req, res) => {
  const { beneficiario_id, postulacion_id = null, items, observaciones = '' } = req.body;
  if (!beneficiario_id || !Array.isArray(items) || !items.length) {
    throw crearError(400, 'Selecciona un beneficiario y al menos un producto');
  }

  // Une productos repetidos y valida cantidades
  const solicitado = new Map();
  items.forEach(({ donacion_id, cantidad }) => {
    const n = Number(cantidad);
    if (!donacion_id || !Number.isInteger(n) || n <= 0) throw crearError(400, 'Las cantidades deben ser números enteros positivos');
    solicitado.set(donacion_id, (solicitado.get(donacion_id) || 0) + n);
  });

  const entrega = await transaccion(async (db) => {
    // Bloquear al beneficiario evita dos entregas simultáneas a la misma familia
    const ben = await db.query('SELECT * FROM beneficiarios WHERE id = $1 FOR UPDATE', [beneficiario_id]);
    if (!ben.rows[0] || !ben.rows[0].activo) throw crearError(404, 'Beneficiario no encontrado o inactivo');

    const previa = await db.query(
      `SELECT fecha FROM entregas
        WHERE beneficiario_id = $1 AND fecha > now() - make_interval(days => $2::int)
        ORDER BY fecha DESC LIMIT 1`,
      [beneficiario_id, DIAS_ENTRE_ENTREGAS]
    );
    if (previa.rows[0]) {
      throw crearError(409, `Esta familia ya recibió una entrega en los últimos ${DIAS_ENTRE_ENTREGAS} días. Entrega duplicada bloqueada.`);
    }

    const nueva = await db.query(
      'INSERT INTO entregas (beneficiario_id, postulacion_id, voluntario_id, observaciones) VALUES ($1, $2, $3, $4) RETURNING *',
      [beneficiario_id, postulacion_id, req.usuario.id, String(observaciones).trim() || null]
    );

    for (const [donacionId, cantidad] of solicitado) {
      const d = (await db.query(
        `SELECT id, producto, cantidad_disponible, (fecha_vencimiento < CURRENT_DATE) AS vencido
           FROM donaciones WHERE id = $1 AND estado = 'recibida' FOR UPDATE`,
        [donacionId]
      )).rows[0];

      if (!d) throw crearError(404, 'Uno de los productos no existe en el inventario');
      if (d.vencido) throw crearError(422, `"${d.producto}" está vencido y no se puede entregar`);
      if (cantidad > d.cantidad_disponible) {
        throw crearError(422, `Solo hay ${d.cantidad_disponible} unidades disponibles de "${d.producto}"`);
      }
      await db.query('UPDATE donaciones SET cantidad_disponible = cantidad_disponible - $2 WHERE id = $1', [donacionId, cantidad]);
      await db.query('INSERT INTO entrega_items (entrega_id, donacion_id, cantidad) VALUES ($1, $2, $3)', [nueva.rows[0].id, donacionId, cantidad]);
    }

    if (postulacion_id) {
      await db.query(
        "UPDATE postulaciones SET estado = 'entregada' WHERE id = $1 AND beneficiario_id = $2 AND estado = 'aprobada'",
        [postulacion_id, beneficiario_id]
      );
    }
    return nueva.rows[0];
  });

  res.status(201).json({ entrega, mensaje: 'Entrega registrada correctamente.' });
});

// Historia: "ver el historial de entregas".
// ?dias=14 limita a las últimas 2 semanas; sin parámetro devuelve todo. El voluntario solo ve las suyas.
const listar = asyncHandler(async (req, res) => {
  const dias = req.query.dias ? Number.parseInt(req.query.dias, 10) : null;
  const voluntarioId = req.usuario.rol === 'voluntario' ? req.usuario.id : null;

  const { rows } = await query(
    `SELECT e.id, e.fecha, e.observaciones,
            b.nombre AS beneficiario, b.direccion, b.integrantes, b.correo,
            u.nombre || ' ' || u.apellido AS voluntario,
            json_agg(json_build_object('producto', d.producto, 'cantidad', ei.cantidad) ORDER BY d.producto) AS items
       FROM entregas e
       JOIN beneficiarios b ON b.id = e.beneficiario_id
       JOIN usuarios u ON u.id = e.voluntario_id
       JOIN entrega_items ei ON ei.entrega_id = e.id
       JOIN donaciones d ON d.id = ei.donacion_id
      WHERE ($1::int IS NULL OR e.fecha > now() - make_interval(days => $1::int))
        AND ($2::int IS NULL OR e.voluntario_id = $2::int)
      GROUP BY e.id, b.id, u.id
      ORDER BY e.fecha DESC`,
    [dias, voluntarioId]
  );
  res.json({ entregas: rows });
});

module.exports = { crear, listar };
