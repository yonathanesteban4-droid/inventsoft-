const router = require('express').Router();
const c = require('../controllers/usuarioController');
const h = require('../utils/asyncHandler');
const { verificarToken, permitir } = require('../middleware/auth');

router.use(verificarToken, permitir('Administrador'));        // solo el administrador gestiona usuarios
router.get('/', h(c.listar));
router.post('/', h(c.crear));
router.put('/:id', h(c.actualizar));
router.delete('/:id', h(c.eliminar));

module.exports = router;
