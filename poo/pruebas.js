// Ejecutar con: node poo/pruebas.js
const assert = require('assert');
const { Material, Movimiento, Pedido, Usuario, Inventario } = require('./modelos.js');
let ok = 0; const t = (n, f) => { f(); ok++; console.log('✔', n); };
const inv = new Inventario();
inv.agregarMaterial(new Material('MAT-001', 'Lámina de acero', 'Metales', 'und', 10, 5));
t('Crear material', () => assert.strictEqual(inv.materiales.length, 1));
t('No repetir código', () => assert.throws(() => inv.agregarMaterial(new Material('MAT-001', 'X', 'Y', 'und'))));
t('Buscar material', () => assert.strictEqual(inv.listarMateriales('acero').length, 1));
t('Entrada suma stock', () => assert.strictEqual(inv.registrarMovimiento(new Movimiento('2026-11-25', 'MAT-001', 'Entrada', 5, 'Ana')), 15));
t('Salida resta stock', () => assert.strictEqual(inv.registrarMovimiento(new Movimiento('2026-11-25', 'MAT-001', 'Salida', 12, 'Ana')), 3));
t('Salida mayor al stock se rechaza', () => assert.throws(() => inv.registrarMovimiento(new Movimiento('2026-11-25', 'MAT-001', 'Salida', 4, 'Ana'))));
t('Cantidad 0 se rechaza', () => assert.throws(() => inv.registrarMovimiento(new Movimiento('2026-11-25', 'MAT-001', 'Entrada', 0, 'Ana'))));
t('Estado Bajo y alerta', () => { assert.strictEqual(inv.buscarMaterial('MAT-001').obtenerEstado(), 'Bajo'); assert.strictEqual(inv.obtenerAlertas().length, 1); });
t('Pedido no cambia stock', () => { inv.registrarPedido(new Pedido('2026-11-25', 'Aceros SA', 'MAT-001', 20)); assert.strictEqual(inv.buscarMaterial('MAT-001').stock, 3); });
t('Actualizar material', () => assert.strictEqual(inv.actualizarMaterial('MAT-001', { min: 2 }).obtenerEstado(), 'Normal'));
t('Correo inválido se rechaza', () => assert.throws(() => new Usuario('Ana', 'Admin', 'correo-malo')));
t('Eliminar material', () => { inv.eliminarMaterial('MAT-001'); assert.strictEqual(inv.materiales.length, 0); });
console.log(`\n${ok} pruebas superadas`);
