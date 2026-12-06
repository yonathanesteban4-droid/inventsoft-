// MODELO Auditoria: registro de quién hizo qué (inicios de sesión y cambios en los datos).
const db = require('../config/db');
const ModeloBase = require('./ModeloBase');

class Auditoria extends ModeloBase {
  static tabla = 'auditoria';

  static async registrar({ usuario_id = null, usuario, accion, entidad, registro = null, detalle = null }) {
    await db.query(
      'INSERT INTO auditoria (usuario_id, usuario, accion, entidad, registro, detalle) VALUES (?,?,?,?,?,?)',
      [usuario_id, usuario || 'Sistema', accion, entidad, registro === null ? null : String(registro), detalle]);
  }

  // Los 200 más recientes primero
  static async todos() {
    const [filas] = await db.query('SELECT * FROM auditoria ORDER BY id DESC LIMIT 200');
    return filas.map(f => new this(f));
  }
}

module.exports = Auditoria;
