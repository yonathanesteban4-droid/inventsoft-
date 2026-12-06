// InventSoft - punto de entrada. Solo arma la aplicación; la lógica vive en routes/, controllers/ y models/.
require('dotenv').config();
const path = require('path');
const express = require('express');

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 16) {
  console.error('Falta JWT_SECRET en el archivo .env (mínimo 16 caracteres). Copia .env.example como .env y complétalo.');
  process.exit(1);
}

const app = express();
app.set('trust proxy', true);                                 // detrás del túnel de Cloudflare
app.use(express.json());

// API
app.use('/api', require('./routes/auth'));
app.use('/api/materiales', require('./routes/materiales'));
app.use('/api/movimientos', require('./routes/movimientos'));
app.use('/api/pedidos', require('./routes/pedidos'));
app.use('/api/usuarios', require('./routes/usuarios'));
app.use('/api', require('./routes/catalogos'));      // categorías, unidades, proveedores
app.use('/api', require('./routes/consultas'));      // alertas, reportes, auditoría
app.use('/api', (req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));

// VISTAS: solo se publica la carpeta public/ (el código del servidor no queda expuesto)
app.use(express.static(path.join(__dirname, 'public')));

// Manejador de errores: los modelos lanzan errores con "estado" (400, 409...)
app.use((err, req, res, next) => {
  if (!err.estado) console.error(err);
  res.status(err.estado || 500).json({ error: err.estado ? err.message : 'Error del servidor' });
});

const PORT = process.env.PORT || 3000;
if (require.main === module) {
  app.listen(PORT, () => console.log('InventSoft en http://localhost:' + PORT));
}
module.exports = app;
