const { Router } = require('express');

const router = Router();

router.use('/auth', require('./auth.routes'));
router.use('/usuarios', require('./usuarios.routes'));
router.use('/sedes', require('./sedes.routes'));
router.use('/donaciones', require('./donaciones.routes'));
router.use('/inventario', require('./inventario.routes'));
router.use('/postulaciones', require('./postulaciones.routes'));
router.use('/beneficiarios', require('./beneficiarios.routes'));
router.use('/entregas', require('./entregas.routes'));
router.use('/reportes', require('./reportes.routes'));

module.exports = router;
