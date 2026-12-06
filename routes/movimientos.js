const router = require('express').Router();
const c = require('../controllers/movimientoController');
const h = require('../utils/asyncHandler');
const { verificarToken, permitir } = require('../middleware/auth');

router.use(verificarToken);
router.get('/', h(c.listar));
router.post('/', permitir('Administrador', 'Operario'), h(c.registrar));

module.exports = router;
