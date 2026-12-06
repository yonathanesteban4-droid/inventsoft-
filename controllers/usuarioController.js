// CONTROLADOR de usuarios y roles (solo Administrador).
const Usuario = require('../models/Usuario');
const auditar = require('../utils/auditoria');

exports.listar = async (req, res) => res.json(await Usuario.todos());

exports.crear = async (req, res) => {
  const { nombre, correo, rol } = req.body;
  // Sin contraseña: el usuario la crea con "¿Olvidaste tu contraseña?"
  const u = await new Usuario({ nombre, correo, rol }).crear();
  await auditar(req.usuario, 'Crear', 'usuario', u.id, u.correo + ' (' + u.rol + ')');
  res.status(201).json(u);
};

exports.actualizar = async (req, res) => {
  const { id } = req.params;
  const { rol, activo } = req.body;
  const esYo = String(req.usuario.id) === String(id);
  if (esYo && ((rol !== undefined && rol !== req.usuario.rol) || activo === false))
    return res.status(400).json({ error: 'No puedes cambiar tu propio rol ni bloquearte' });
  let encontrado = true;
  if (rol !== undefined) encontrado = await Usuario.cambiarRol(id, rol);
  if (activo !== undefined) encontrado = await Usuario.cambiarActivo(id, Boolean(activo));
  if (!encontrado) return res.status(404).json({ error: 'No encontrado' });
  await auditar(req.usuario, 'Editar', 'usuario', id, [rol !== undefined && 'rol: ' + rol, activo !== undefined && 'activo: ' + activo].filter(Boolean).join(', '));
  res.json({ mensaje: 'Actualizado' });
};

exports.eliminar = async (req, res) => {
  if (String(req.usuario.id) === String(req.params.id))
    return res.status(400).json({ error: 'No puedes eliminar tu propia cuenta' });
  if (!(await Usuario.eliminar(req.params.id))) return res.status(404).json({ error: 'No encontrado' });
  await auditar(req.usuario, 'Eliminar', 'usuario', req.params.id);
  res.json({ mensaje: 'Eliminado' });
};
