const { Router } = require('express');
const { crear, listar } = require('../controllers/entregas.controller');
const { autenticar, permitirRoles } = require('../middleware/auth');

const router = Router();

router.use(autenticar, permitirRoles('voluntario', 'administrador'));
router.post('/', crear);
router.get('/', listar);

module.exports = router;
