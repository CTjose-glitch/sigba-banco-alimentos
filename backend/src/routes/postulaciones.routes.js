const { Router } = require('express');
const { crear, listar, aprobar, rechazar, porEntregar } = require('../controllers/postulaciones.controller');
const { autenticar, permitirRoles } = require('../middleware/auth');

const router = Router();

router.use(autenticar);
router.post('/', permitirRoles('donador', 'voluntario'), crear);
router.get('/por-entregar', permitirRoles('voluntario', 'administrador'), porEntregar);
router.get('/', permitirRoles('administrador'), listar);
router.patch('/:id/aprobar', permitirRoles('administrador'), aprobar);
router.patch('/:id/rechazar', permitirRoles('administrador'), rechazar);

module.exports = router;
