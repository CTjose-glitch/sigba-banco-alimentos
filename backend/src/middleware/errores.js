const noEncontrado = (req, res) => res.status(404).json({ mensaje: 'Ruta no encontrada' });

// eslint-disable-next-line no-unused-vars
const manejarErrores = (error, req, res, next) => {
  if (!error.status) console.error(error);
  const status = error.status || 500;
  res.status(status).json({ mensaje: status === 500 ? 'Error interno del servidor' : error.message });
};

module.exports = { noEncontrado, manejarErrores };
