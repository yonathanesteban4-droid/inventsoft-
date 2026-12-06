// MODELO Usuario: cuentas del sistema. Las contraseñas se guardan con bcrypt.
const bcrypt = require('bcryptjs');
const db = require('../config/db');
const ModeloBase = require('./ModeloBase');

class Usuario extends ModeloBase {
  static tabla = 'usuarios';
  static clave = 'id';
  static orden = 'id';
  static roles = ['Administrador', 'Operario', 'Usuario'];

  // Los usuarios se leen unidos a su rol (tabla roles)
  static SELECT = `SELECT u.id, u.nombre, u.correo, u.password_hash, r.nombre AS rol, u.activo, u.creado, u.ultimo_acceso
                   FROM usuarios u JOIN roles r ON r.id = u.rol_id`;

  static async todos() {
    const [filas] = await db.query(`${Usuario.SELECT} ORDER BY u.id`);
    return filas.map(f => new Usuario(f));
  }

  static async buscar(id) {
    const [filas] = await db.query(`${Usuario.SELECT} WHERE u.id = ?`, [id]);
    return filas[0] ? new Usuario(filas[0]) : null;
  }

  errores() {
    const e = [];
    if (!this.nombre || !String(this.nombre).trim()) e.push('El nombre es obligatorio');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(this.correo || '')) e.push('Correo inválido');
    if (!Usuario.roles.includes(this.rol)) e.push('Rol inválido');
    return e;
  }

  // Nunca se envía el hash de la contraseña al navegador
  toJSON() {
    const { password_hash, ...publico } = this;
    return { ...publico, activo: Boolean(this.activo) };
  }

  static async porCorreo(correo) {
    const [filas] = await db.query(`${Usuario.SELECT} WHERE u.correo = ?`, [String(correo || '').trim().toLowerCase()]);
    return filas[0] ? new Usuario(filas[0]) : null;
  }

  async verificarPassword(password) {
    return Boolean(this.password_hash) && bcrypt.compare(password || '', this.password_hash);
  }

  // CREATE: la contraseña es opcional; sin ella el usuario crea la suya con "¿Olvidaste tu contraseña?"
  async crear(passwordPlano) {
    this.rol = this.rol || 'Usuario';
    this.correo = String(this.correo || '').trim().toLowerCase();
    this.validar();
    const hash = passwordPlano ? await bcrypt.hash(passwordPlano, 10) : null;
    try {
      const [r] = await db.query(
        'INSERT INTO usuarios (nombre, correo, password_hash, rol_id) VALUES (?,?,?,(SELECT id FROM roles WHERE nombre = ?))',
        [this.nombre.trim(), this.correo, hash, this.rol]);
      this.id = r.insertId; this.activo = true;
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') { const e = new Error('Ya existe un usuario con ese correo'); e.estado = 409; throw e; }
      throw err;
    }
    return this;
  }

  static async cambiarRol(id, rol) {
    if (!Usuario.roles.includes(rol)) { const e = new Error('Rol inválido'); e.estado = 400; throw e; }
    const [r] = await db.query('UPDATE usuarios SET rol_id = (SELECT id FROM roles WHERE nombre = ?) WHERE id = ?', [rol, id]);
    return r.affectedRows > 0;
  }

  static async registrarAcceso(id) {
    await db.query('UPDATE usuarios SET ultimo_acceso = NOW() WHERE id = ?', [id]);
  }

  static async cambiarActivo(id, activo) {
    const [r] = await db.query('UPDATE usuarios SET activo = ? WHERE id = ?', [activo ? 1 : 0, id]);
    return r.affectedRows > 0;
  }

  static async cambiarPassword(id, passwordPlano) {
    const [r] = await db.query('UPDATE usuarios SET password_hash = ? WHERE id = ?', [await bcrypt.hash(passwordPlano, 10), id]);
    return r.affectedRows > 0;
  }
}

module.exports = Usuario;
