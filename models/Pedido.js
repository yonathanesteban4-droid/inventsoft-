// MODELO Pedido: requisiciones a proveedores.
const db = require('../config/db');
const ModeloBase = require('./ModeloBase');
const Proveedor = require('./Proveedor');

class Pedido extends ModeloBase {
  static tabla = 'pedidos';
  static clave = 'id';
  static orden = 'fecha DESC, id DESC';
  static estados = ['Pendiente', 'Aprobado', 'Enviado', 'Recibido'];
  static urgencias = ['Alta', 'Media', 'Baja'];

  // Lee de la vista v_pedidos (une pedido + proveedor + material)
  static async todos() {
    const [filas] = await db.query('SELECT * FROM v_pedidos ORDER BY fecha DESC, id DESC');
    return filas.map(f => new this(f));
  }

  errores() {
    const e = [];
    if (!this.prov) e.push('Falta el proveedor');
    if (!this.cod) e.push('Falta el material');
    if (!(Number(this.cant) > 0)) e.push('La cantidad debe ser mayor que 0');
    if (this.urg && !Pedido.urgencias.includes(this.urg)) e.push('Urgencia inválida');
    return e;
  }

  async crear() {
    this.validar();
    this.fecha = this.fecha || new Date().toISOString().slice(0, 10);
    this.urg = this.urg || 'Media';
    const proveedorId = await Proveedor.idPorNombre(this.prov);
    try {
      const [r] = await db.query(
        'INSERT INTO pedidos (fecha, proveedor_id, cod, cant, urg, estado, usuario_id) VALUES (?,?,?,?,?,?,?)',
        [this.fecha, proveedorId, this.cod, Number(this.cant), this.urg, 'Pendiente', this.usuario_id || null]);
      this.id = r.insertId; this.estado = 'Pendiente';
    } catch (err) {
      if (err.code === 'ER_NO_REFERENCED_ROW_2') { const e = new Error('El material no existe'); e.estado = 400; throw e; }
      throw err;
    }
    return this;
  }

  static async cambiarEstado(id, estado) {
    if (!Pedido.estados.includes(estado)) { const e = new Error('Estado inválido'); e.estado = 400; throw e; }
    const [r] = await db.query('UPDATE pedidos SET estado = ? WHERE id = ?', [estado, id]);
    return r.affectedRows > 0;
  }
}

module.exports = Pedido;
