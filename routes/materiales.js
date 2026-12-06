const router = require('express').Router();
const c = require('../controllers/materialController');
const h = require('../utils/asyncHandler');
const { verificarToken, permitir } = require('../middleware/auth');

router.use(verificarToken);                                   // todo requiere JWT
router.get('/', h(c.listar));                                 // leer: cualquier rol
router.post('/', permitir('Administrador', 'Operario'), h(c.crear));
router.put('/:cod', permitir('Administrador', 'Operario'), h(c.actualizar));
router.delete('/:cod', permitir('Administrador'), h(c.eliminar));

module.exports = router;
