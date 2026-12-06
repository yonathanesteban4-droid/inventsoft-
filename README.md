# InventSoft

Sistema web de control de inventario para un taller de carrocerías. Permite gestionar materiales, registrar entradas y salidas (kárdex), hacer pedidos a proveedores, ver alertas de stock y administrar usuarios con roles.

Tecnologías: Node.js, Express, MySQL/MariaDB, JWT, bcrypt y Nodemailer. Arquitectura MVC con clases de Programación Orientada a Objetos.

## Requisitos

- Node.js 18 o superior
- MySQL o MariaDB (sirve el de XAMPP)
- Git

## Instalación (clonar y ejecutar)

1. Clonar el repositorio e instalar dependencias:

   ```
   git clone <URL-DEL-REPOSITORIO>
   cd inventsoft
   npm install
   ```

2. Crear la base de datos. Opción A (la más fácil con XAMPP): abrir phpMyAdmin, ir a **Importar** y elegir el archivo `database/inventsoft.sql`. Opción B, desde CMD:

   ```
   mysql -u root -p < database\inventsoft.sql
   ```

3. Copiar `.env.example` como `.env` y completar los datos (usuario y clave de MySQL, `JWT_SECRET` y, si se quiere enviar correos, el Gmail con contraseña de aplicación). Si no se configura el correo, el enlace de recuperación de contraseña aparece en la consola del servidor.

4. Crear el usuario administrador (la contraseña se guarda encriptada con bcrypt):

   ```
   npm run crear-admin -- admin@inventsoft.com TuClaveSegura1 "Tu Nombre"
   ```

5. Iniciar el servidor y abrir http://localhost:3000

   ```
   npm start
   ```

Los demás usuarios de demostración (Carlos Pinto, Andrea Ruiz, etc.) se crean sin contraseña: cada uno entra por **¿Olvidaste tu contraseña?** y la crea con el enlace que recibe por correo.

## Acceso desde internet con el túnel de Cloudflare

Con el servidor ya corriendo (`npm start`), en otra terminal:

```
cloudflared tunnel --url http://localhost:3000
```

Cloudflare muestra una dirección `https://....trycloudflare.com`. Esa es la URL pública del proyecto. Para que el enlace del correo de recuperación apunte a esa dirección, ponerla en `APP_URL` dentro de `.env` y reiniciar el servidor. Si no está instalado: `winget install --id Cloudflare.cloudflared`.

## Roles y permisos

| Rol | Puede |
| --- | --- |
| Administrador | Todo: materiales, movimientos, pedidos y gestión de usuarios |
| Operario | Ver, crear y editar materiales; registrar movimientos y pedidos |
| Usuario | Solo consultar |

Las rutas de la API exigen un JWT válido y el servidor valida el rol en cada una.

## Estructura del proyecto (MVC)

```
server.js            Arranque de Express
routes/              Rutas de la API (qué URL llama a qué controlador)
controllers/         Controladores: reciben la petición y responden
middleware/          verificarToken (JWT) y permitir (roles)
models/              Modelos POO: ModeloBase y sus hijas Material, Movimiento, Pedido, Usuario,
                     Auditoria y Catalogo (padre de Categoria, Unidad y Proveedor)
config/              Conexión a la base de datos y envío de correo
database/            inventsoft.sql (único script de la base de datos)
scripts/             crear-admin.js
public/              Vistas: páginas HTML, CSS y JavaScript del navegador
poo/                 Clases del dominio con pruebas (npm test)
docs/                Diagrama MVC y diagrama de la base de datos
```

Flujo de una petición: la vista (`public/js`) llama a la API con el JWT, la ruta valida el token y el rol, el controlador usa un modelo y el modelo consulta la base de datos.

## Base de datos

Un único script (`database/inventsoft.sql`) crea **9 tablas** y **5 vistas** y carga datos de demostración. Se puede importar más de una vez sin duplicar datos.

| Tabla | Qué guarda |
| --- | --- |
| `roles` | Administrador, Operario y Usuario, con su descripción |
| `usuarios` | Cuenta, contraseña encriptada (bcrypt), rol, estado y último acceso |
| `categorias` · `unidades` | Listas reutilizables para clasificar y medir los materiales |
| `proveedores` | Proveedores con datos de contacto |
| `materiales` | Inventario: código, nombre, categoría, unidad, stock y stock mínimo |
| `movimientos` | Kárdex: entradas y salidas, con el responsable y la referencia (factura u O.T.) |
| `pedidos` | Pedidos a proveedores, con urgencia, estado y quién los hizo |
| `auditoria` | Quién hizo qué y cuándo (inicios de sesión y cambios en los datos) |

Las vistas (`v_materiales`, `v_alertas`, `v_kardex`, `v_pedidos`, `v_resumen_categorias`) calculan el estado del stock, las alertas y los reportes a partir de las tablas, sin guardar datos repetidos. El diagrama está en `docs/diagrama-bd.png`.

Rutas nuevas de la API (todas exigen JWT): `GET /api/categorias`, `/api/unidades`, `/api/alertas`, `/api/reportes/categorias`; CRUD de `/api/proveedores` (escribir solo Administrador); y `GET /api/auditoria` (solo Administrador).

## Pruebas

```
npm test
```

Ejecuta las pruebas de las clases del dominio (`poo/pruebas.js`).

## Modo demostración

Si se abren las páginas de `public/` sin el servidor (doble clic en `index.html`), el sitio funciona con datos de ejemplo guardados en el navegador. Con el servidor activo, todo se lee y se guarda en la base de datos.
