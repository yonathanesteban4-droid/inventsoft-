// CONTROLADOR de movimientos (kárdex): entradas y salidas.
const Movimiento = require('../models/Movimiento');
const auditar = require('../utils/auditoria');

exports.listar = async (req, res) => res.json(await Movimiento.todos());

exports.registrar = async (req, res) => {
  const { fecha, cod, tipo, cant, ref } = req.body;
  // El responsable es siempre el usuario que inició sesión (viene del JWT)
  await new Movimiento({ fecha, cod, tipo, cant, ref, usuario_id: req.usuario.id, resp: req.usuario.nombre }).registrar();
  await auditar(req.usuario, tipo, 'movimiento', cod, cant + ' unidades' + (ref ? ' - ' + ref : ''));
  res.status(201).json({ mensaje: 'Movimiento registrado' });
};
