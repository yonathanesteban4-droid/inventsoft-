// MODELO Unidad: unidad de medida (Unidad, Galón, Kilo...).
const Catalogo = require('./Catalogo');
class Unidad extends Catalogo { static tabla = 'unidades'; }
module.exports = Unidad;
