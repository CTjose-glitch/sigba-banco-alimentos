const { query, transaccion } = require('../config/db');
const { DIAS_ENTRE_ENTREGAS } = require('../config/env');
const asyncHandler = require('../utils/asyncHandler');
const { crearError } = require('../utils/errores');
const { texto, entero, decimal, correo: validarCorreo } = require('../utils/validar');
const { enviarCorreo } = require('../utils/mailer');

// Un correo que falle no debe tumbar la operación principal
const notificar = (datos) => enviarCorreo(datos).catch((e) => console.error('No se pudo enviar el correo:', e.message));

// Formulario "Postular aquí"
const crear = asyncHandler(async (req, res) => {
  const b = req.body;
  const datos = [
    texto(b.nombre, 'nombre', 2),
    texto(b.direccion, 'dirección (calle)', 3),
    validarCorreo(b.correo),
    texto(b.condiciones, 'condiciones en las que vives', 10),
    entero(b.integrantes, 'cantidad de integrantes'),
    decimal(b.ingreso_mensual, 'ingreso mensual'),
    texto(b.alimentos_necesarios, 'alimentos que necesitas', 3),
  ];
  const abierta = await query(
    "SELECT 1 FROM postulaciones WHERE usuario_id = $1 AND estado IN ('pendiente', 'aprobada') LIMIT 1",
    [req.usuario.id]
  );
  if (abierta.rowCount) throw crearError(409, 'Ya tienes una postulación en curso. Te avisaremos cuando haya novedades.');

  const { rows } = await query(
    `INSERT INTO postulaciones (usuario_id, nombre, direccion, correo, condiciones, integrantes, ingreso_mensual, alimentos_necesarios)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
    [req.usuario.id, ...datos]
  );
  res.status(201).json({ postulacion: rows[0], mensaje: 'Recibimos tu postulación. Te responderemos por correo.' });
});

// Administrador: lista de peticiones (opcional ?estado=pendiente)
const listar = asyncHandler(async (req, res) => {
  const { estado } = req.query;
  const { rows } = await query(
    `SELECT id, nombre, direccion, correo, condiciones, integrantes, ingreso_mensual::float AS ingreso_mensual,
            alimentos_necesarios, estado, respuesta_admin, beneficiario_id, creado_en, resuelto_en
       FROM postulaciones
      WHERE ($1::text IS NULL OR estado = $1)
      ORDER BY (estado = 'pendiente') DESC, creado_en DESC`,
    [estado || null]
  );
  res.json({ postulaciones: rows });
});

// Aprobar: crea al beneficiario y deja la petición lista para el voluntariado
const aprobar = asyncHandler(async (req, res) => {
  const postulacion = await transaccion(async (db) => {
    const { rows } = await db.query("SELECT * FROM postulaciones WHERE id = $1 AND estado = 'pendiente' FOR UPDATE", [req.params.id]);
    const p = rows[0];
    if (!p) throw crearError(404, 'La postulación no existe o ya fue resuelta');

    const nuevo = await db.query(
      `INSERT INTO beneficiarios (nombre, direccion, correo, integrantes, ingreso_mensual, condiciones)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
      [p.nombre, p.direccion, p.correo, p.integrantes, p.ingreso_mensual, p.condiciones]
    );
    const actualizada = await db.query(
      "UPDATE postulaciones SET estado = 'aprobada', beneficiario_id = $2, resuelto_en = now() WHERE id = $1 RETURNING *",
      [p.id, nuevo.rows[0].id]
    );
    return actualizada.rows[0];
  });

  notificar({
    para: postulacion.correo,
    asunto: 'Tu postulación fue aprobada',
    texto: `Hola ${postulacion.nombre},\n\nTu postulación fue aprobada. Un voluntario preparará tu entrega y se pondrá en contacto contigo.\n\nAlimenta y Comparte`,
  });
  res.json({ postulacion, mensaje: 'Postulación aprobada y enviada al voluntariado.' });
});

// Rechazar: la respuesta se envía al correo del postulante
const rechazar = asyncHandler(async (req, res) => {
  const respuesta = texto(req.body.respuesta, 'respuesta', 5);
  const { rows } = await query(
    "UPDATE postulaciones SET estado = 'rechazada', respuesta_admin = $2, resuelto_en = now() WHERE id = $1 AND estado = 'pendiente' RETURNING *",
    [req.params.id, respuesta]
  );
  if (!rows[0]) throw crearError(404, 'La postulación no existe o ya fue resuelta');

  notificar({
    para: rows[0].correo,
    asunto: 'Respuesta a tu postulación',
    texto: `Hola ${rows[0].nombre},\n\nPor ahora no pudimos aprobar tu postulación.\n\nMotivo: ${respuesta}\n\nPuedes volver a postular cuando tu situación cambie.\n\nAlimenta y Comparte`,
  });
  res.json({ postulacion: rows[0], mensaje: 'Postulación rechazada y respuesta enviada por correo.' });
});

// Voluntario: peticiones aprobadas por el administrador que esperan su entrega
const porEntregar = asyncHandler(async (req, res) => {
  const { rows } = await query(
    `SELECT p.id, p.beneficiario_id, p.nombre, p.direccion, p.integrantes, p.condiciones, p.alimentos_necesarios,
            (SELECT max(e.fecha) FROM entregas e WHERE e.beneficiario_id = p.beneficiario_id) AS ultima_entrega,
            EXISTS (SELECT 1 FROM entregas e
                     WHERE e.beneficiario_id = p.beneficiario_id
                       AND e.fecha > now() - make_interval(days => $1::int)) AS bloqueado
       FROM postulaciones p
      WHERE p.estado = 'aprobada'
      ORDER BY p.resuelto_en`,
    [DIAS_ENTRE_ENTREGAS]
  );
  res.json({ postulaciones: rows, dias_entre_entregas: DIAS_ENTRE_ENTREGAS });
});

module.exports = { crear, listar, aprobar, rechazar, porEntregar };
