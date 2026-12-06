const { Router } = require('express');
const rateLimit = require('express-rate-limit');

const {
  registro,
  login,
  olvideContrasena,
  yo,
} = require('../controllers/auth.controller');

const {
  autenticar,
  permitirRoles,
} = require('../middleware/auth');

const router = Router();

// Limita los intentos de acceso
const limitar = (max, message, extra = {}) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res) =>
      res.status(429).json({ ok: false, message }),
    ...extra,
  });

const limitarLogin = limitar(
  10,
  'Demasiados intentos de inicio de sesión. Espera 15 minutos',
  { skipSuccessfulRequests: true }
);

const limitarForgot = limitar(
  5,
  'Demasiadas solicitudes de recuperación. Espera 15 minutos'
);

// Rutas de autenticación
router.post('/register', limitar(10, 'Demasiados registros. Espera 15 minutos'), registro);

router.post('/login', limitarLogin, login);

router.post('/forgot-password', limitarForgot, olvideContrasena);

router.get('/me', autenticar, yo);

module.exports = router;
