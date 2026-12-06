// MODELO Movimiento: entradas y salidas de material (kárdex).
const db = require('../config/db');
const ModeloBase = require('./ModeloBase');

class Movimiento extends ModeloBase {
  static tabla = 'movimientos';
  static clave = 'id';
  static orden = 'fecha DESC, id DESC';

  errores() {
    const e = [];
    if (!this.cod) e.push('Falta el material');
    if (!['Entrada', 'Salida'].includes(this.tipo)) e.push('Tipo de movimiento inválido');
    if (!(Number(this.cant) > 0)) e.push('La cantidad debe ser mayor que 0');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(this.fecha || '')) e.push('Fecha inválida');
    return e;
  }

  // Una entrada suma stock, una salida resta y nunca deja el stock negativo.
  // Se hace en una transacción: o se guardan las dos cosas o ninguna.
  async registrar() {
    this.validar();
    const delta = this.tipo === 'Entrada' ? Number(this.cant) : -Number(this.cant);
    const conexion = await db.getConnection();
    try {
      await conexion.beginTransaction();
      const [r] = await conexion.query(
        'UPDATE materiales SET stock = stock + ? WHERE cod = ? AND stock + ? >= 0', [delta, this.cod, delta]);
      if (!r.affectedRows) {
        const e = new Error('Stock insuficiente o material inexistente'); e.estado = 400; throw e;
      }
      await conexion.query(
        'INSERT INTO movimientos (fecha, cod, tipo, cant, usuario_id, resp, ref) VALUES (?,?,?,?,?,?,?)',
        [this.fecha, this.cod, this.tipo, Number(this.cant), this.usuario_id || null, this.resp, this.ref || null]);
      await conexion.commit();
    } catch (err) {
      await conexion.rollback();
      throw err;
    } finally {
      conexion.release();
    }
    return this;
  }
}

module.exports = Movimiento;
