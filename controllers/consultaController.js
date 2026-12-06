// CONTROLADOR de consultas: alertas, resumen por categoría y auditoría (salen de las vistas de la base de datos).
const db = require('../config/db');
const Auditoria = require('../models/Auditoria');

exports.alertas = async (req, res) => {
  const [filas] = await db.query('SELECT * FROM v_alertas ORDER BY estado DESC, cod');
  res.json(filas);
};

exports.resumenCategorias = async (req, res) => {
  const [filas] = await db.query('SELECT * FROM v_resumen_categorias ORDER BY categoria');
  res.json(filas);
};

exports.auditoria = async (req, res) => res.json(await Auditoria.todos());
