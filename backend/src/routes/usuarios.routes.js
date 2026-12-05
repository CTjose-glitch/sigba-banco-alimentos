const { Router } = require('express');
const { cambiarRol, cambiarFoto } = require('../controllers/usuarios.controller');
const { autenticar } = require('../middleware/auth');

const router = Router();

router.post('/me/rol', autenticar, cambiarRol);
router.patch('/me/foto', autenticar, cambiarFoto);

module.exports = router;
