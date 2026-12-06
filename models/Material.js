// MODELO Material: CRUD sobre la tabla "materiales" (con su categoría y su unidad).
const db = require('../config/db');
const ModeloBase = require('./ModeloBase');
const Categoria = require('./Categoria');
const Unidad = require('./Unidad');

const CAMPOS = 'cod, nombre, cat, unidad, stock, `min`';   // vista v_materiales (une las tablas)

class Material extends ModeloBase {
  static tabla = 'materiales';
  static clave = 'cod';
  static orden = 'cod';

  static async todos() {
    const [filas] = await db.query(`SELECT ${CAMPOS} FROM v_materiales ORDER BY cod`);
    return filas.map(f => new this(f));
  }

  static async buscar(cod) {
    const [filas] = await db.query(`SELECT ${CAMPOS} FROM v_materiales WHERE cod = ?`, [cod]);
    return filas[0] ? new this(filas[0]) : null;
  }

  errores() {
    const e = [];
    if (!this.cod || !String(this.cod).trim()) e.push('El código es obligatorio');
    if (!this.nombre || !String(this.nombre).trim()) e.push('El nombre es obligatorio');
    if (!this.cat || !this.unidad) e.push('La categoría y la unidad son obligatorias');
    if (!(Number(this.stock) >= 0)) e.push('El stock no puede ser negativo');
    if (!(Number(this.min) >= 0)) e.push('El mínimo no puede ser negativo');
    return e;
  }

  // CREATE
  async crear() {
    this.stock = Number(this.stock ?? 0);
    this.min = Number(this.min ?? 0);
    this.validar();
    const categoriaId = await Categoria.idPorNombre(this.cat);
    const unidadId = await Unidad.idPorNombre(this.unidad);
    try {
      await db.query(
        'INSERT INTO materiales (cod, nombre, categoria_id, unidad_id, stock, `min`) VALUES (?,?,?,?,?,?)',
        [this.cod.trim(), this.nombre.trim(), categoriaId, unidadId, this.stock, this.min]);
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') { const e = new Error('Ya existe un material con ese código'); e.estado = 409; throw e; }
      throw err;
    }
    return this;
  }

  // UPDATE (el stock solo cambia con movimientos, no se edita a mano)
  async actualizar() {
    this.validar();
    const categoriaId = await Categoria.idPorNombre(this.cat);
    const unidadId = await Unidad.idPorNombre(this.unidad);
    const [r] = await db.query(
      'UPDATE materiales SET nombre=?, categoria_id=?, unidad_id=?, `min`=? WHERE cod=?',
      [this.nombre.trim(), categoriaId, unidadId, Number(this.min), this.cod]);
    return r.affectedRows > 0;
  }

  // DELETE (la base de datos lo rechaza si tiene movimientos o pedidos)
  static async eliminar(cod) {
    try { return await super.eliminar(cod); }
    catch (err) {
      if (err.code === 'ER_ROW_IS_REFERENCED_2') {
        const e = new Error('No se puede eliminar: tiene movimientos o pedidos asociados'); e.estado = 409; throw e;
      }
      throw err;
    }
  }
}

module.exports = Material;
