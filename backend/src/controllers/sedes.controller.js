const { query } = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');

const listar = asyncHandler(async (req, res) => {
  const { rows } = await query('SELECT id, nombre, direccion, horario FROM sedes ORDER BY id');
  res.json({ sedes: rows });
});

module.exports = { listar };
