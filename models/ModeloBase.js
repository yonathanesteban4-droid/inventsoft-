// MODELO base (POO): todas las entidades heredan de aquí.
// Reúne lo común: acceso a la tabla, listar, buscar, eliminar y validar.
const db = require('../config/db');

class ModeloBase {
  static tabla = null;   // nombre de la tabla (lo define cada clase hija)
  static clave = 'id';   // columna que identifica cada fila
  static orden = 'id';   // orden por defecto al listar

  constructor(datos = {}) {
    Object.assign(this, datos);
  }

  static async todos() {
    const [filas] = await db.query(`SELECT * FROM ${this.tabla} ORDER BY ${this.orden}`);
    return filas.map(f => new this(f));
  }

  static async buscar(valor) {
    const [filas] = await db.query(`SELECT * FROM ${this.tabla} WHERE ${this.clave} = ?`, [valor]);
    return filas[0] ? new this(filas[0]) : null;
  }

  static async eliminar(valor) {
    const [r] = await db.query(`DELETE FROM ${this.tabla} WHERE ${this.clave} = ?`, [valor]);
    return r.affectedRows > 0;
  }

  // Cada clase hija devuelve la lista de errores de sus propios datos
  errores() { return []; }

  validar() {
    const lista = this.errores();
    if (lista.length) {
      const e = new Error(lista.join('. '));
      e.estado = 400;
      throw e;
    }
  }
}

module.exports = ModeloBase;
