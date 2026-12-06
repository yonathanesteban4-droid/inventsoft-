// CONTROLADOR de pedidos a proveedores.
const Pedido = require('../models/Pedido');
const auditar = require('../utils/auditoria');

exports.listar = async (req, res) => res.json(await Pedido.todos());

exports.crear = async (req, res) => {
  const { prov, cod, cant, urg } = req.body;
  const p = await new Pedido({ prov, cod, cant, urg, usuario_id: req.usuario.id }).crear();
  await auditar(req.usuario, 'Crear', 'pedido', p.id, prov + ' - ' + cod + ' x' + cant);
  res.status(201).json(p);
};

exports.cambiarEstado = async (req, res) => {
  if (!(await Pedido.cambiarEstado(req.params.id, req.body.estado))) return res.status(404).json({ error: 'No encontrado' });
  await auditar(req.usuario, 'Editar', 'pedido', req.params.id, 'Estado: ' + req.body.estado);
  res.json({ mensaje: 'Estado actualizado' });
};
