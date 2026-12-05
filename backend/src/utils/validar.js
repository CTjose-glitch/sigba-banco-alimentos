const { crearError } = require('./errores');

const texto = (valor, nombre, minimo = 1) => {
  const limpio = String(valor ?? '').trim();
  if (limpio.length < minimo) throw crearError(400, `El campo "${nombre}" es obligatorio`);
  return limpio;
};

const entero = (valor, nombre, minimo = 1) => {
  const numero = Number(valor);
  if (!Number.isInteger(numero) || numero < minimo) {
    throw crearError(400, `"${nombre}" debe ser un número entero mayor o igual a ${minimo}`);
  }
  return numero;
};

const decimal = (valor, nombre) => {
  const numero = Number(valor);
  if (!Number.isFinite(numero) || numero < 0) throw crearError(400, `"${nombre}" debe ser un número válido`);
  return numero;
};

const fechaISO = (valor, nombre) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(valor || ''))) throw crearError(400, `"${nombre}" debe tener formato AAAA-MM-DD`);
  return valor;
};

const correo = (valor) => {
  const limpio = texto(valor, 'correo').toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(limpio)) throw crearError(400, 'Ingresa un correo válido');
  return limpio;
};

module.exports = { texto, entero, decimal, fechaISO, correo };
