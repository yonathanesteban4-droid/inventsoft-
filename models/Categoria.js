// MODELO Categoria: clasificación de los materiales (Láminas, Pinturas...).
const Catalogo = require('./Catalogo');
class Categoria extends Catalogo { static tabla = 'categorias'; }
module.exports = Categoria;
