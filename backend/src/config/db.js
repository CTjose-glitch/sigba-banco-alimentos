const { Pool, types } = require('pg');
const { DATABASE_URL } = require('./env');

// Las columnas DATE se devuelven como texto "YYYY-MM-DD" (evita desfases de zona horaria)
types.setTypeParser(1082, (valor) => valor);

const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

const query = (texto, parametros) => pool.query(texto, parametros);

// Ejecuta varias consultas como una sola transacción
const transaccion = async (callback) => {
  const cliente = await pool.connect();
  try {
    await cliente.query('BEGIN');
    const resultado = await callback(cliente);
    await cliente.query('COMMIT');
    return resultado;
  } catch (error) {
    await cliente.query('ROLLBACK');
    throw error;
  } finally {
    cliente.release();
  }
};

module.exports = { pool, query, transaccion };
