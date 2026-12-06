// Crea las tablas y carga los datos de ejemplo: npm run db:init
// Equivale a ejecutar database/schema.sql y database/seed.sql en pgAdmin.
const fs = require('fs');
const path = require('path');
const { pool } = require('../src/config/db');

const ejecutarArchivo = async (nombre) => {
  const sql = fs.readFileSync(path.join(__dirname, '../../database', nombre), 'utf8');
  await pool.query(sql);
  console.log(`✔ ${nombre} ejecutado`);
};

(async () => {
  try {
    await ejecutarArchivo('schema.sql');
    await ejecutarArchivo('seed.sql');
    console.log('Base de datos lista.');
  } catch (error) {
    console.error('✖ Error:', error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
})();
