// Atajo para dejar constancia en la tabla "auditoria". Nunca rompe la petición si falla.
const Auditoria = require('../models/Auditoria');

module.exports = (actor, accion, entidad, registro, detalle) =>
  Auditoria.registrar({
    usuario_id: actor && actor.id ? actor.id : null,
    usuario: actor && actor.nombre,
    accion, entidad, registro, detalle
  }).catch(err => console.error('Auditoría:', err.message));
