const router = require('express').Router();
const c = require('../controllers/pedidoController');
const h = require('../utils/asyncHandler');
const { verificarToken, permitir } = require('../middleware/auth');

router.use(verificarToken);
router.get('/', h(c.listar));
router.post('/', permitir('Administrador', 'Operario'), h(c.crear));
router.put('/:id/estado', permitir('Administrador'), h(c.cambiarEstado));

module.exports = router;
