// MODELO Catalogo (POO): clase padre de las listas que se reutilizan (categorías, unidades, proveedores).
// Cada hija solo dice en qué tabla vive; aquí está lo común.
const db = require('../config/db');
const ModeloBase = require('./ModeloBase');

class Catalogo extends ModeloBase {
  static orden = 'nombre';

  errores() {
    return String(this.nombre || '').trim() ? [] : ['El nombre es obligatorio'];
  }

  // Devuelve el id de un nombre; si todavía no existe lo crea (así el formulario sigue siendo de texto libre)
  static async idPorNombre(nombre, conexion = db) {
    const n = String(nombre || '').trim();
    await conexion.query(`INSERT IGNORE INTO ${this.tabla} (nombre) VALUES (?)`, [n]);
    const [filas] = await conexion.query(`SELECT id FROM ${this.tabla} WHERE nombre = ?`, [n]);
    return filas[0].id;
  }

  // DELETE: la base de datos lo rechaza si algún material o pedido lo está usando
  static async eliminar(valor) {
    try { return await super.eliminar(valor); }
    catch (err) {
      if (err.code === 'ER_ROW_IS_REFERENCED_2') {
        const e = new Error('No se puede eliminar: está en uso'); e.estado = 409; throw e;
      }
      throw err;
    }
  }
}

module.exports = Catalogo;
