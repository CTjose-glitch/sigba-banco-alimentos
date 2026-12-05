// Cliente HTTP único: agrega el token y convierte los errores del backend en excepciones
const BASE = '/api';

const peticion = async (ruta, { method = 'GET', body } = {}) => {
  const token = localStorage.getItem('token');
  const respuesta = await fetch(`${BASE}${ruta}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const datos = await respuesta.json().catch(() => ({}));
  if (!respuesta.ok) throw new Error(datos.mensaje || 'Ocurrió un error inesperado');
  return datos;
};

export const api = {
  get: (ruta) => peticion(ruta),
  post: (ruta, body) => peticion(ruta, { method: 'POST', body }),
  put: (ruta, body) => peticion(ruta, { method: 'PUT', body }),
  patch: (ruta, body) => peticion(ruta, { method: 'PATCH', body }),
  delete: (ruta) => peticion(ruta, { method: 'DELETE' }),
};
