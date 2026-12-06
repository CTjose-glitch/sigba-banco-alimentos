const { Router } = require('express');
const { crear, registrarDirecta, listarPendientes, recibir } = require('../controllers/donaciones.controller');
const { autenticar, permitirRoles } = require('../middleware/auth');

const router = Router();
const gestion = permitirRoles('voluntario', 'administrador');

router.use(autenticar);
router.post('/', crear);                                    // donador: registra su donación
router.post('/directa', gestion, registrarDirecta);         // voluntario: donación en mano
router.get('/pendientes', gestion, listarPendientes);
router.patch('/:id/recibir', gestion, recibir);

module.exports = router;
