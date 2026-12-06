// CONTROLADOR de materiales: CRUD.
const Material = require('../models/Material');
const auditar = require('../utils/auditoria');

exports.listar = async (req, res) => res.json(await Material.todos());

exports.crear = async (req, res) => {
  const { cod, nombre, cat, unidad, stock, min } = req.body;
  const m = await new Material({ cod, nombre, cat, unidad, stock, min }).crear();
  await auditar(req.usuario, 'Crear', 'material', m.cod, m.nombre);
  res.status(201).json(m);
};

exports.actualizar = async (req, res) => {
  const actual = await Material.buscar(req.params.cod);
  if (!actual) return res.status(404).json({ error: 'No encontrado' });
  const { nombre, cat, unidad, min } = req.body;
  Object.assign(actual, { nombre, cat, unidad, min });
  await actual.actualizar();
  await auditar(req.usuario, 'Editar', 'material', actual.cod, actual.nombre);
  res.json({ mensaje: 'Actualizado' });
};

exports.eliminar = async (req, res) => {
  if (!(await Material.eliminar(req.params.cod))) return res.status(404).json({ error: 'No encontrado' });
  await auditar(req.usuario, 'Eliminar', 'material', req.params.cod);
  res.json({ mensaje: 'Eliminado' });
};
