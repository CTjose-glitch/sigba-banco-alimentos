const { Router } = require('express');
const { resumen } = require('../controllers/reportes.controller');
const { autenticar, permitirRoles } = require('../middleware/auth');

const router = Router();

router.get('/resumen', autenticar, permitirRoles('administrador'), resumen);

module.exports = router;
