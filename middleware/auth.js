// Middleware de seguridad: valida el JWT y los roles.
const jwt = require('jsonwebtoken');

// Deja pasar solo peticiones con un JWT válido (cabecera Authorization: Bearer <token>)
function verificarToken(req, res, next) {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  try {
    req.usuario = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Sesión inválida o vencida' });
  }
}

// Restringe una ruta a ciertos roles: permitir('Administrador', 'Operario')
function permitir(...roles) {
  return (req, res, next) =>
    roles.includes(req.usuario.rol)
      ? next()
      : res.status(403).json({ error: 'Tu rol no tiene permiso para esta acción' });
}

module.exports = { verificarToken, permitir };
