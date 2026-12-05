const { Router } = require('express');
const { listar, actualizar, eliminar } = require('../controllers/beneficiarios.controller');
const { autenticar, permitirRoles } = require('../middleware/auth');

const router = Router();

router.use(autenticar, permitirRoles('administrador'));
router.get('/', listar);
router.put('/:id', actualizar);
router.delete('/:id', eliminar);

module.exports = router;
