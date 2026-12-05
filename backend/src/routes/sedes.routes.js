const { Router } = require('express');
const { listar } = require('../controllers/sedes.controller');

const router = Router();

router.get('/', listar); // público

module.exports = router;
