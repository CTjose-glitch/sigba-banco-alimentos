const express = require('express');
const cors = require('cors');
const { CLIENT_URL } = require('./config/env');
const rutas = require('./routes');
const { noEncontrado, manejarErrores } = require('./middleware/errores');

const app = express();

app.use(cors({ origin: CLIENT_URL }));
app.use(express.json({ limit: '1mb' })); // 1 MB: la foto de perfil viaja redimensionada
app.use('/api', rutas);
app.use(noEncontrado);
app.use(manejarErrores);

module.exports = app;
