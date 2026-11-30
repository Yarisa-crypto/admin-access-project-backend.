# Proyecto Final – Backend (API REST)

API REST para la gestión de **usuarios, autenticación y proyectos** con control de acceso por roles. Es el backend del proyecto final de Programación Web (UTP) y lo consume el frontend Angular del repositorio `proyecto-final-frontend`.

## Tecnologías

- Node.js + Express 5
- Sequelize (ORM) + PostgreSQL
- JSON Web Tokens (`jsonwebtoken`) para autenticación
- `bcryptjs` para el hash de contraseñas
- `cors` y `dotenv`
- `nodemon` (desarrollo)

## Requisitos

- Node.js 20 o superior
- npm
- PostgreSQL 14 o superior, con una base de datos creada

## Instalación

```bash
git clone <url-del-repositorio>
cd backend
npm install
```

## Variables de entorno

Crea un archivo `.env` en la raíz del backend (copia `.env.example`):

```env
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=tu_clave_de_postgres
DB_NAME=nombre_de_tu_base
JWT_SECRET=un_texto_largo_y_secreto
```

| Variable | Descripción |
|---|---|
| `PORT` | Puerto del servidor (3000 por defecto) |
| `DB_HOST`, `DB_PORT` | Dirección y puerto de PostgreSQL |
| `DB_USER`, `DB_PASSWORD` | Credenciales de PostgreSQL |
| `DB_NAME` | Nombre de la base de datos (debe existir) |
| `JWT_SECRET` | Clave con la que se firman los tokens |

> El archivo `.env` no se sube a GitHub (está en `.gitignore`).

## Ejecución

```bash
npm run dev     # desarrollo, con recarga automática (nodemon)
npm start       # producción
```

Al arrancar debe aparecer:

```
Conectado a PostgreSQL ...
Servidor escuchando en el puerto http://localhost:3000
```

## Base de datos

Al iniciar, el backend sincroniza los modelos con `sequelize.sync({ force: false })`: crea las tablas que falten y **no borra ni modifica** las existentes.

| Tabla | Descripción |
|---|---|
| `roles` | Roles fijos: `1 = Administrador`, `2 = Usuario` |
| `roles_permisos` | Permisos asociados a cada rol |
| `usuarios` | Usuarios del sistema (`administrador_id` apunta a su administrador) |
| `proyectos` | Proyectos, cada uno con su administrador |
| `usuarios_proyectos` | Relación muchos a muchos entre usuarios y proyectos |

La tabla `roles` debe existir con los dos roles. Si la base es nueva, créala así:

```sql
CREATE TABLE roles (id INTEGER PRIMARY KEY, nombre VARCHAR(50) NOT NULL UNIQUE);
INSERT INTO roles (id, nombre) VALUES (1, 'Administrador'), (2, 'Usuario');
```

### Crear el primer administrador

Las contraseñas se guardan con bcrypt. Genera el hash:

```bash
node -e "console.log(require('bcryptjs').hashSync('Admin123*',10))"
```

e inserta el usuario:

```sql
INSERT INTO usuarios (nombre, email, password, rol_id, administrador_id)
VALUES ('Administrador', 'admin@correo.com', '<HASH>', 1, NULL);
```

## Estructura del proyecto

```
src/
├── app.js              # Configuración de Express, CORS y rutas
├── server.js           # Arranque del servidor y conexión a la base de datos
├── config/             # Conexión a PostgreSQL (Sequelize)
├── controllers/        # Reciben la petición y devuelven la respuesta
├── services/           # Lógica de negocio y acceso a datos
├── routes/             # Definición de endpoints y permisos por rol
├── middleware/         # Autenticación JWT, verificación de rol y errores
├── models/             # Modelos Sequelize y asociaciones
└── utils/              # Constantes (roles) y utilidades
```

Arquitectura por capas: `routes → controllers → services → models`.

## Autenticación y roles

1. El cliente inicia sesión en `POST /api/v1/auth/login` y recibe un token JWT.
2. En las demás peticiones envía el token en el encabezado:

```
Authorization: Bearer <token>
```

| Rol | id | Permisos |
|---|---|---|
| Administrador | 1 | Gestiona usuarios y proyectos propios |
| Usuario | 2 | Consulta los proyectos en los que participa |

Un administrador solo ve y modifica los usuarios y proyectos que están bajo su administración.

## Endpoints

Base: `http://localhost:3000/api/v1`

### Autenticación

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| POST | `/auth/login` | Público | Inicia sesión. Body: `{ "email", "password" }`. Devuelve `{ message, token }` |

### Usuarios (solo administrador)

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/users/create` | Crea un usuario. Body: `{ nombre, email, password, rol_id, administrador_id }` |
| GET | `/users` | Lista los usuarios del administrador (filtro opcional `?email=`) |
| PUT | `/users/update/:id` | Actualiza un usuario |
| DELETE | `/users/delete/:id` | Elimina un usuario |
| GET | `/users/rol/:id` | Lista los usuarios de un rol (`1` o `2`) |

### Proyectos

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| POST | `/projects/create` | Admin | Crea un proyecto. Body: `{ nombre, descripcion }` |
| GET | `/projects` | Admin | Lista los proyectos del administrador |
| PUT | `/projects/update/:id` | Admin | Actualiza un proyecto |
| DELETE | `/projects/delete/:id` | Admin | Elimina un proyecto |
| POST | `/projects/associate` | Admin | Asigna usuarios. Body: `{ proyecto_id, usuarios_ids: [] }` |
| DELETE | `/projects/disassociate` | Admin | Quita un usuario. Body: `{ proyecto_id, usuario_id }` |
| GET | `/projects/mine` | Admin y Usuario | Proyectos propios o en los que participa |
| GET | `/projects/:id` | Admin y Usuario | Detalle de un proyecto |

## Respuestas de error

Los errores devuelven un JSON con el mensaje:

```json
{ "message": "Descripción del error" }
```

| Código | Significado |
|---|---|
| 400 | Datos inválidos o faltantes |
| 401 | Token ausente, inválido o expirado |
| 403 | Sin permiso para esta acción |
| 404 | Recurso no encontrado |
| 500 | Error interno del servidor |

## Conexión con el frontend

El frontend Angular llama a este backend usando la propiedad `urlServicios` de `src/environments/environment*.ts`. Con el backend en el puerto 3000 debe estar así:

```ts
urlServicios: 'http://localhost:3000'
```

Pasos para correr todo junto:

1. Backend: `npm run dev` (puerto 3000).
2. Frontend: `npm start` (puerto 4200).
3. Abrir `http://localhost:4200` e iniciar sesión.

## Probar la API sin el frontend

```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@correo.com","password":"Admin123*"}'
```

También puedes usar Postman o Thunder Client con el token en el encabezado `Authorization`.

## Autor

Yefri – Estudiante de Desarrollo de Software, Universidad Tecnológica de Pereira (UTP).