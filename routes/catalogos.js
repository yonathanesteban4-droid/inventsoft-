const router = require('express').Router();
const c = require('../controllers/catalogoController');
const h = require('../utils/asyncHandler');
const { verificarToken, permitir } = require('../middleware/auth');

router.use(verificarToken);
router.get('/categorias', h(c.categorias));
router.get('/unidades', h(c.unidades));
router.get('/proveedores', h(c.proveedores));
router.post('/proveedores', permitir('Administrador'), h(c.crearProveedor));
router.put('/proveedores/:id', permitir('Administrador'), h(c.actualizarProveedor));
router.delete('/proveedores/:id', permitir('Administrador'), h(c.eliminarProveedor));

module.exports = router;
