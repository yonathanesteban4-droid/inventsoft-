// Crea (o actualiza) el administrador:
//   npm run crear-admin -- correo@ejemplo.com MiClaveSegura1 "Nombre Apellido"
require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('../config/db');

(async () => {
  const [correo, clave, nombre = 'Administrador'] = process.argv.slice(2);
  if (!correo || !clave || clave.length < 8) {
    console.log('Uso: npm run crear-admin -- correo clave(mínimo 8) "Nombre"');
    return process.exit(1);
  }
  const hash = await bcrypt.hash(clave, 10);
  await db.query(
    `INSERT INTO usuarios (nombre, correo, password_hash, rol_id, activo)
     VALUES (?,?,?,(SELECT id FROM roles WHERE nombre = 'Administrador'),TRUE)
     ON DUPLICATE KEY UPDATE nombre=VALUES(nombre), password_hash=VALUES(password_hash), rol_id=VALUES(rol_id), activo=TRUE`,
    [nombre, correo.toLowerCase(), hash]);
  console.log('Administrador listo:', correo);
  await db.end();
})().catch(e => { console.error('Error:', e.message); process.exit(1); });
