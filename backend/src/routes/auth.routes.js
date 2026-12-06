const { Router } = require('express');
const { registro, login, olvideContrasena, yo } = require('../controllers/auth.controller');
const { autenticar } = require('../middleware/auth');

const router = Router();

router.post('/registro', registro);
router.post('/login', login);
router.post('/olvide', olvideContrasena);
router.get('/me', autenticar, yo);

module.exports = router;
