const { query } = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const { crearError } = require('../utils/errores');
const { texto, entero, fechaISO } = require('../utils/validar');

// Valida el formulario de donación. Regla: no se aceptan productos ya vencidos.
const leerDonacion = async (cuerpo) => {
  const datos = {
    nombre_donante: texto(cuerpo.nombre_donante, 'nombre del donante', 2),
    producto: texto(cuerpo.producto, 'producto'),
    tipo: texto(cuerpo.tipo, 'tipo'),
    cantidad: entero(cuerpo.cantidad, 'cantidad'),
    fecha_vencimiento: fechaISO(cuerpo.fecha_vencimiento, 'fecha de vencimiento'),
    descripcion: String(cuerpo.descripcion || '').trim() || null,
  };
  const { rows } = await query('SELECT $1::date < CURRENT_DATE AS vencida', [datos.fecha_vencimiento]);
  if (rows[0].vencida) throw crearError(422, 'No se pueden registrar productos ya vencidos');
  return datos;
};

// Historia: "registrar una donación" (la hace el donador; queda pendiente de recepción)
const crear = asyncHandler(async (req, res) => {
  const d = await leerDonacion(req.body);
  const { rows } = await query(
    `INSERT INTO donaciones (usuario_id, nombre_donante, producto, tipo, cantidad, cantidad_disponible, fecha_vencimiento, descripcion, estado)
     VALUES ($1, $2, $3, $4, $5, 0, $6, $7, 'pendiente') RETURNING *`,
    [req.usuario.id, d.nombre_donante, d.producto, d.tipo, d.cantidad, d.fecha_vencimiento, d.descripcion]
  );
  res.status(201).json({ donacion: rows[0], mensaje: 'Se registró tu donación, gracias por colaborar.' });
});

// El voluntario registra una donación entregada en mano: entra directo al inventario
const registrarDirecta = asyncHandler(async (req, res) => {
  const d = await leerDonacion(req.body);
  const { rows } = await query(
    `INSERT INTO donaciones (nombre_donante, producto, tipo, cantidad, cantidad_disponible, fecha_vencimiento, descripcion, estado, registrado_por)
     VALUES ($1, $2, $3, $4, $4, $5, $6, 'recibida', $7) RETURNING *`,
    [d.nombre_donante, d.producto, d.tipo, d.cantidad, d.fecha_vencimiento, d.descripcion, req.usuario.id]
  );
  res.status(201).json({ donacion: rows[0], mensaje: 'Donación registrada en el inventario.' });
});

const listarPendientes = asyncHandler(async (req, res) => {
  const { rows } = await query(
    `SELECT id, nombre_donante, producto, tipo, cantidad, fecha_vencimiento, descripcion, creado_en
       FROM donaciones WHERE estado = 'pendiente' ORDER BY creado_en`
  );
  res.json({ donaciones: rows });
});

// El voluntario confirma que el donante ya llevó el producto a la sede
const recibir = asyncHandler(async (req, res) => {
  const { rows } = await query(
    `UPDATE donaciones SET estado = 'recibida', cantidad_disponible = cantidad, registrado_por = $2
      WHERE id = $1 AND estado = 'pendiente' AND fecha_vencimiento >= CURRENT_DATE RETURNING *`,
    [req.params.id, req.usuario.id]
  );
  if (!rows[0]) throw crearError(409, 'La donación no está pendiente o el producto ya venció');
  res.json({ donacion: rows[0], mensaje: 'Donación recibida y agregada al inventario.' });
});

module.exports = { crear, registrarDirecta, listarPendientes, recibir };
