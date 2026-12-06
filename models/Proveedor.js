// MODELO Proveedor: a quién se le hacen los pedidos. Hereda de Catalogo y agrega datos de contacto.
const db = require('../config/db');
const Catalogo = require('./Catalogo');

class Proveedor extends Catalogo {
  static tabla = 'proveedores';

  errores() {
    const e = super.errores();
    if (this.correo && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(this.correo)) e.push('Correo inválido');
    return e;
  }

  toJSON() { return { ...this, activo: this.activo === undefined ? true : Boolean(this.activo) }; }

  // CREATE
  async crear() {
    this.validar();
    try {
      const [r] = await db.query(
        'INSERT INTO proveedores (nombre, contacto, telefono, correo) VALUES (?,?,?,?)',
        [this.nombre.trim(), this.contacto || null, this.telefono || null, this.correo || null]);
      this.id = r.insertId; this.activo = true;
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') { const e = new Error('Ya existe un proveedor con ese nombre'); e.estado = 409; throw e; }
      throw err;
    }
    return this;
  }

  // UPDATE
  async actualizar() {
    this.validar();
    const [r] = await db.query(
      'UPDATE proveedores SET nombre=?, contacto=?, telefono=?, correo=?, activo=? WHERE id=?',
      [this.nombre.trim(), this.contacto || null, this.telefono || null, this.correo || null, this.activo === false ? 0 : 1, this.id]);
    return r.affectedRows > 0;
  }
}

module.exports = Proveedor;
