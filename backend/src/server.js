const { PORT } = require('./config/env');
const { pool } = require('./config/db');
const app = require('./app');

pool
  .query('SELECT 1')
  .then(() => app.listen(PORT, () => console.log(`API lista en http://localhost:${PORT}/api`)))
  .catch((error) => {
    console.error('No se pudo conectar a PostgreSQL:', error.message);
    process.exit(1);
  });
