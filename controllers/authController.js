// CONTROLADOR de autenticación: login, recuperación y restablecimiento de contraseña.
const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');
const mailer = require('../config/mailer');
const auditar = require('../utils/auditoria');

const SECRET = () => process.env.JWT_SECRET;

// POST /api/login  -> valida el usuario en la base de datos y entrega un JWT (2 h)
exports.login = async (req, res) => {
  const { correo, password } = req.body;
  const u = await Usuario.porCorreo(correo);
  if (!u || !u.activo || !(await u.verificarPassword(password)))
    return res.status(401).json({ error: 'Correo o contraseña incorrectos' });
  await Usuario.registrarAcceso(u.id);
  await auditar(u, 'Login', 'usuario', u.id, u.correo);
  const token = jwt.sign({ id: u.id, nombre: u.nombre, rol: u.rol }, SECRET(), { expiresIn: '2h' });
  res.json({ token, usuario: { nombre: u.nombre, rol: u.rol, correo: u.correo } });
};

// POST /api/recuperar -> envía por correo un enlace con un JWT válido 15 minutos
exports.recuperar = async (req, res) => {
  const u = await Usuario.porCorreo(req.body.correo);
  if (u && u.activo) {
    // La firma incluye el hash actual: el enlace deja de servir cuando se cambia la contraseña (un solo uso)
    const token = jwt.sign({ id: u.id, tipo: 'recuperar' }, SECRET() + (u.password_hash || ''), { expiresIn: '15m' });
    const base = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
    const enlace = `${base}/restablecer.html?id=${u.id}&token=${token}`;
    try {
      await mailer.enviar({
        para: u.correo,
        asunto: 'Recupera tu contraseña de InventSoft',
        html: `<p>Hola ${u.nombre},</p><p>Para crear una nueva contraseña haz clic aquí (válido 15 minutos):</p><p><a href="${enlace}">${enlace}</a></p>`
      });
    } catch (err) {
      if (!mailer.configurado && process.env.NODE_ENV !== 'production') {
        // Solo para desarrollo: sin SMTP el enlace se muestra en la consola del servidor
        console.log('\n[SMTP no configurado] Enlace de recuperación para', u.correo, '\n' + enlace + '\n');
      } else {
        console.error('No se pudo enviar el correo:', err.message);
        return res.status(500).json({ error: 'No se pudo enviar el correo. Revisa la configuración SMTP.' });
      }
    }
  }
  // Misma respuesta siempre, para no revelar qué correos existen
  res.json({ mensaje: 'Si el correo está registrado, te enviamos un enlace.' });
};

// POST /api/restablecer -> cambia la contraseña si el token es válido
exports.restablecer = async (req, res) => {
  const { id, token, password } = req.body;
  if (!password || password.length < 8) return res.status(400).json({ error: 'Mínimo 8 caracteres' });
  const u = await Usuario.buscar(id);
  try {
    const datos = jwt.verify(token, SECRET() + ((u && u.password_hash) || ''));
    if (!u || datos.tipo !== 'recuperar' || String(datos.id) !== String(id)) throw new Error();
  } catch { return res.status(400).json({ error: 'Enlace inválido o vencido' }); }
  await Usuario.cambiarPassword(id, password);
  await auditar(u, 'Contraseña', 'usuario', id, 'Restablecida con enlace por correo');
  res.json({ mensaje: 'Contraseña actualizada' });
};

exports.estado = (req, res) => res.json({ ok: true });
