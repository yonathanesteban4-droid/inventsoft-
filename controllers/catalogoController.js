// CONTROLADOR de catálogos: categorías, unidades y proveedores.
const Categoria = require('../models/Categoria');
const Unidad = require('../models/Unidad');
const Proveedor = require('../models/Proveedor');
const auditar = require('../utils/auditoria');

exports.categorias = async (req, res) => res.json(await Categoria.todos());
exports.unidades = async (req, res) => res.json(await Unidad.todos());

// Proveedores: CRUD completo (leer: cualquier rol; escribir: solo Administrador)
exports.proveedores = async (req, res) => res.json(await Proveedor.todos());

exports.crearProveedor = async (req, res) => {
  const { nombre, contacto, telefono, correo } = req.body;
  const p = await new Proveedor({ nombre, contacto, telefono, correo }).crear();
  await auditar(req.usuario, 'Crear', 'proveedor', p.id, p.nombre);
  res.status(201).json(p);
};

exports.actualizarProveedor = async (req, res) => {
  const p = await Proveedor.buscar(req.params.id);
  if (!p) return res.status(404).json({ error: 'No encontrado' });
  const { nombre, contacto, telefono, correo, activo } = req.body;
  Object.assign(p, { nombre, contacto, telefono, correo, activo });
  await p.actualizar();
  await auditar(req.usuario, 'Editar', 'proveedor', p.id, p.nombre);
  res.json({ mensaje: 'Actualizado' });
};

exports.eliminarProveedor = async (req, res) => {
  if (!(await Proveedor.eliminar(req.params.id))) return res.status(404).json({ error: 'No encontrado' });
  await auditar(req.usuario, 'Eliminar', 'proveedor', req.params.id);
  res.json({ mensaje: 'Eliminado' });
};
