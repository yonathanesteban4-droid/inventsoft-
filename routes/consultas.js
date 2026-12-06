const router = require('express').Router();
const c = require('../controllers/consultaController');
const h = require('../utils/asyncHandler');
const { verificarToken, permitir } = require('../middleware/auth');

router.use(verificarToken);
router.get('/alertas', h(c.alertas));
router.get('/reportes/categorias', h(c.resumenCategorias));
router.get('/auditoria', permitir('Administrador'), h(c.auditoria));

module.exports = router;
