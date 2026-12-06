const router = require('express').Router();
const c = require('../controllers/authController');
const h = require('../utils/asyncHandler');

router.get('/estado', c.estado);
router.post('/login', h(c.login));
router.post('/recuperar', h(c.recuperar));
router.post('/restablecer', h(c.restablecer));

module.exports = router;
