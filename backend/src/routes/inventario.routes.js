const { Router } = require('express');
const { listar, actualizar, eliminar } = require('../controllers/inventario.controller');
const { autenticar, permitirRoles } = require('../middleware/auth');

const router = Router();

router.use(autenticar);
router.get('/', permitirRoles('voluntario', 'administrador'), listar);
router.put('/:id', permitirRoles('administrador'), actualizar);
router.delete('/:id', permitirRoles('administrador'), eliminar);

module.exports = router;
