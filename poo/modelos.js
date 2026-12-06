/* InventSoft - Modelos con Programación Orientada a Objetos (POO)
   Clases: Material, Movimiento, Pedido, Usuario, Inventario.
   Funciona en el navegador (poo.html) y en Node.js (node poo/pruebas.js). */

class Material {
  #stock; // atributo privado (encapsulamiento)
  constructor(cod, nombre, cat, unidad, stock = 0, min = 0) {
    if (!cod || !nombre) throw new Error('El material necesita código y nombre');
    this.cod = cod; this.nombre = nombre; this.cat = cat;
    this.unidad = unidad; this.min = Number(min); this.#stock = Number(stock);
  }
  get stock() { return this.#stock; }
  registrarEntrada(cant) {
    if (cant <= 0) throw new Error('La cantidad debe ser mayor que 0');
    this.#stock += cant; return this.#stock;
  }
  registrarSalida(cant) {
    if (cant <= 0) throw new Error('La cantidad debe ser mayor que 0');
    if (cant > this.#stock) throw new Error('Stock insuficiente para la salida');
    this.#stock -= cant; return this.#stock;
  }
  actualizarMinimo(min) {
    if (min < 0) throw new Error('El mínimo no puede ser negativo');
    this.min = min;
  }
  obtenerEstado() {
    if (this.#stock === 0) return 'Agotado';
    if (this.#stock <= this.min) return 'Bajo';
    return 'Normal';
  }
}

class Movimiento {
  constructor(fecha, cod, tipo, cant, resp, ref = '') {
    if (!['Entrada', 'Salida'].includes(tipo)) throw new Error('Tipo inválido');
    this.fecha = fecha; this.cod = cod; this.tipo = tipo;
    this.cant = Number(cant); this.resp = resp; this.ref = ref;
  }
  aplicar(material) {
    return this.tipo === 'Entrada' ? material.registrarEntrada(this.cant)
                                   : material.registrarSalida(this.cant);
  }
}

class Pedido {
  constructor(fecha, prov, cod, cant, urg = 'Normal') {
    if (cant <= 0) throw new Error('La cantidad del pedido debe ser mayor que 0');
    this.fecha = fecha; this.prov = prov; this.cod = cod;
    this.cant = Number(cant); this.urg = urg; this.estado = 'Pendiente';
  }
  cambiarEstado(estado) {
    if (!['Pendiente', 'Aprobado', 'Recibido'].includes(estado)) throw new Error('Estado inválido');
    this.estado = estado;
  }
  obtenerResumen() { return `${this.cant} de ${this.cod} a ${this.prov} (${this.estado})`; }
}

class Usuario {
  constructor(nombre, rol, correo, activo = true) {
    if (!Usuario.validarCorreo(correo)) throw new Error('Correo inválido');
    this.nombre = nombre; this.rol = rol; this.correo = correo; this.activo = activo;
  }
  static validarCorreo(correo) { return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(correo); }
  cambiarRol(rol) { this.rol = rol; }
  cambiarEstado() { this.activo = !this.activo; }
}

/* Inventario: reúne las colecciones y hace el CRUD */
class Inventario {
  constructor() { this.materiales = []; this.movimientos = []; this.pedidos = []; this.usuarios = []; }
  // CREATE
  agregarMaterial(m) {
    if (this.buscarMaterial(m.cod)) throw new Error('Ya existe un material con ese código');
    this.materiales.push(m); return m;
  }
  // READ
  buscarMaterial(cod) { return this.materiales.find(m => m.cod === cod) || null; }
  listarMateriales(texto = '') {
    const t = texto.toLowerCase();
    return this.materiales.filter(m => m.nombre.toLowerCase().includes(t) || m.cod.toLowerCase().includes(t));
  }
  // UPDATE
  actualizarMaterial(cod, cambios) {
    const m = this.buscarMaterial(cod); if (!m) throw new Error('Material no encontrado');
    ['nombre', 'cat', 'unidad'].forEach(k => { if (cambios[k] !== undefined) m[k] = cambios[k]; });
    if (cambios.min !== undefined) m.actualizarMinimo(cambios.min);
    return m;
  }
  // DELETE
  eliminarMaterial(cod) {
    const i = this.materiales.findIndex(m => m.cod === cod);
    if (i === -1) throw new Error('Material no encontrado');
    return this.materiales.splice(i, 1)[0];
  }
  registrarMovimiento(mov) {
    const m = this.buscarMaterial(mov.cod); if (!m) throw new Error('Material no encontrado');
    mov.aplicar(m); this.movimientos.push(mov); return m.stock;
  }
  registrarPedido(p) { this.pedidos.push(p); return p; } // no cambia el stock
  obtenerAlertas() { return this.materiales.filter(m => m.obtenerEstado() !== 'Normal'); }
}

if (typeof module !== 'undefined') module.exports = { Material, Movimiento, Pedido, Usuario, Inventario };
