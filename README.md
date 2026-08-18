# Gym Management API

API REST para gestionar usuarios, membresías, clases de gimnasio y reservas. El proyecto fue construido para el proyecto final del curso **Desarrollo Backend con Node.js** y usa PostgreSQL real, no una base de datos simulada en memoria.

## Tecnologías

- Node.js y Express
- Sequelize y PostgreSQL
- bcrypt para contraseñas
- JSON Web Tokens (JWT)
- express-validator
- helmet, cors, morgan y express-rate-limit
- Jest y Supertest
- Docker Compose para ejecutar PostgreSQL

## Requisitos previos

1. Node.js 18 o superior.
2. Docker Desktop para Windows. Descárgalo desde la [documentación oficial de instalación de Docker Desktop](https://docs.docker.com/desktop/setup/install/windows-install/). La instalación por usuario con backend WSL 2 es la opción recomendada para la mayoría de equipos Windows.
3. Git es opcional si recibiste el proyecto como ZIP.

## Arquitectura

```text
gym-management-api/
├── config/
│   └── database.js
├── controllers/
│   ├── authController.js
│   ├── bookingController.js
│   ├── classController.js
│   ├── healthController.js
│   ├── membershipController.js
│   └── userController.js
├── middlewares/
│   ├── authMiddleware.js
│   ├── customMiddleware.js
│   ├── errorHandler.js
│   ├── rateLimiter.js
│   └── validators.js
├── models/
│   ├── Booking.js
│   ├── GymClass.js
│   ├── Membership.js
│   ├── User.js
│   └── index.js
├── postman/
│   └── gym-management-api.postman_collection.json
├── routes/
│   ├── authRoutes.js
│   ├── bookingRoutes.js
│   ├── classRoutes.js
│   ├── healthRoutes.js
│   ├── membershipRoutes.js
│   └── userRoutes.js
├── tests/
│   └── api.test.js
├── utils/
│   ├── AppError.js
│   └── asyncHandler.js
├── .env.example
├── .gitignore
├── app.js
├── docker-compose.yml
├── package.json
├── README.md
├── seed.js
└── server.js
```

`routes` recibe las peticiones, `controllers` contiene la lógica de negocio, `models` define tablas y asociaciones Sequelize, `middlewares` aplica validación/autenticación/errores, `config` conecta la base y `utils` contiene utilidades reutilizables. `app.js` configura Express sin abrir un puerto para que los tests puedan importar la aplicación; `server.js` conecta PostgreSQL, sincroniza las tablas, crea el admin inicial y escucha peticiones.

## PostgreSQL y Docker explicado desde cero

### Conceptos

- **PostgreSQL** es el motor que guarda los datos en tablas relacionadas.
- **Docker** es una herramienta que ejecuta software dentro de entornos aislados.
- Un **contenedor** es una instancia ejecutándose de una imagen.
- Una **imagen** es el paquete base inmutable a partir del cual Docker crea contenedores.
- **Docker Compose** permite describir servicios en `docker-compose.yml` y arrancarlos con un comando. La documentación oficial explica el flujo `docker compose up`, volúmenes y logs en su [guía de Compose](https://docs.docker.com/compose/gettingstarted/).

Aquí Docker ejecuta únicamente PostgreSQL. Node.js sigue ejecutándose directamente en Windows, por lo que la conexión de Sequelize usa `localhost:5432`.

### 1. Instalar Docker Desktop en Windows

1. Abre la documentación oficial enlazada arriba y descarga Docker Desktop.
2. Ejecuta el instalador.
3. Mantén seleccionada la opción de usar WSL 2 si tu equipo la ofrece.
4. Reinicia Windows si el instalador lo solicita.
5. Abre Docker Desktop y espera hasta que indique que el motor está funcionando.
6. En PowerShell comprueba la instalación:

```powershell
docker --version
docker compose version
```

Los comandos anteriores solo imprimen las versiones instaladas.

### 2. Crear el archivo de configuración local

Desde la carpeta del proyecto:

```powershell
Copy-Item .env.example .env
```

Este comando copia la plantilla. El archivo `.env` es local y está ignorado por Git.

El `.env` debe tener, como mínimo:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=gym_management
DB_USER=gym_user
DB_PASSWORD=gym_password_dev
JWT_SECRET=cambia-esto-por-una-cadena-larga-y-privada
JWT_EXPIRES_IN=1h
ADMIN_EMAIL=admin@gym.local
ADMIN_PASSWORD=Admin12345!
```

`POSTGRES_DB`, `POSTGRES_USER` y `POSTGRES_PASSWORD` viven en `docker-compose.yml` y crean la base, el usuario y su contraseña dentro del contenedor. `DB_NAME`, `DB_USER` y `DB_PASSWORD` son los mismos datos vistos desde Node.js. `DB_HOST=localhost` significa que Node se conecta al puerto publicado por Docker en tu propia computadora.

Nunca publiques `.env`, `JWT_SECRET`, contraseñas reales ni credenciales de producción. Sí puedes publicar `.env.example`, porque solo contiene nombres y valores de desarrollo de ejemplo.

### 3. Levantar PostgreSQL

```powershell
docker compose up -d
```

`docker compose up` crea o inicia el servicio descrito en `docker-compose.yml`; `-d` lo deja ejecutándose en segundo plano. La primera vez Docker descarga la imagen `postgres:16-alpine`, crea el contenedor `gym-postgres` y guarda los datos en el volumen `gym_postgres_data`.

Comprueba su estado:

```powershell
docker compose ps
```

Debe aparecer el servicio `postgres` como `running` o `Up`, idealmente con el health check en estado `healthy`.

Comprueba que PostgreSQL acepta conexiones:

```powershell
docker compose exec postgres pg_isready -U gym_user -d gym_management
```

`docker compose exec` ejecuta un comando dentro del contenedor que ya está activo. `pg_isready` responde si PostgreSQL está listo.

### 4. Instalar y arrancar la API

```powershell
npm install
npm run dev
```

`npm install` descarga las dependencias de `package.json`. `npm run dev` ejecuta Node con Nodemon, que reinicia la API cuando cambias un archivo. Para ejecución normal usa `npm start`.

Al iniciar, Sequelize autentica la conexión y ejecuta `sequelize.sync()`. Esto crea las tablas si todavía no existen. Para este proyecto educativo se usa sincronización automática porque permite empezar sin aprender migraciones todavía; en producción conviene utilizar migraciones versionadas.

La API queda en `http://localhost:3000` y crea automáticamente este usuario administrador local si no existe:

- Email: `admin@gym.local`
- Contraseña: `Admin12345!`
- Rol: `admin`

### 5. Operaciones habituales de Docker

```powershell
docker compose logs -f postgres
```

Muestra los logs de PostgreSQL en tiempo real. Pulsa `Ctrl+C` para dejar de verlos.

```powershell
docker compose stop
```

Detiene el contenedor, pero conserva el contenedor y los datos.

```powershell
docker compose start
```

Vuelve a iniciar un contenedor detenido.

```powershell
docker compose down
```

Detiene y elimina los contenedores y la red del proyecto, pero conserva el volumen de datos. Después puedes ejecutar otra vez `docker compose up -d`.

```powershell
docker compose down -v
```

Hace lo mismo y además elimina el volumen `gym_postgres_data`, por lo que borra todos los datos locales. Úsalo solo si quieres empezar desde cero.

### 6. Verificar la conexión desde Node.js

Con Docker activo y `.env` creado, ejecuta:

```powershell
node -e "require('dotenv').config(); const db=require('./config/database'); db.authenticate().then(()=>console.log('PostgreSQL conectado')).catch(console.error).finally(()=>db.close())"
```

El comando abre una conexión usando exactamente la configuración de Sequelize, imprime el resultado y la cierra.

## Instalación completa desde cero

```powershell
npm install
Copy-Item .env.example .env
docker compose up -d
npm run dev
```

En otra ventana de PowerShell verifica:

```powershell
Invoke-RestMethod http://localhost:3000/health
```

Una respuesta correcta contiene `success: true` y `database: "connected"`.

## Modelo y reglas de negocio

- `User` tiene rol `member` o `admin`.
- `User` tiene una `Membership`; la columna `userId` de membresías es única.
- `User` tiene muchas `Booking`.
- `GymClass` tiene muchas `Booking`.
- `Booking` pertenece a un usuario y a una clase.
- La combinación `userId + classId` es única: un usuario no puede reservar la misma clase dos veces.
- Una reserva siempre usa el usuario del JWT; nunca se confía en un `userId` enviado por el cliente.
- No se reserva una clase cancelada/completada, ya iniciada o llena.
- La capacidad de una clase debe ser un entero positivo.
- No se reduce la capacidad por debajo de las reservas confirmadas.
- Una clase con reservas no se elimina; debe cancelarse mediante `PUT`.
- Un member solo consulta sus usuarios/membresías/reservas permitidos y no puede administrar el catálogo.
- Un admin gestiona usuarios, membresías, clases y todas las reservas.

## Autenticación y permisos

Flujo: **registro → contraseña hasheada con bcrypt → login → JWT → `verifyToken` lee `Authorization: Bearer <token>` → `checkRole` comprueba permisos → controlador → respuesta**.

El registro nunca acepta `role`; siempre crea `member`. El admin inicial se crea desde variables de entorno. Solo un admin autenticado puede cambiar el rol mediante `PUT /api/users/:id`.

Para llamadas protegidas añade:

```http
Authorization: Bearer TU_JWT
```

## Endpoints

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| GET | `/health` | Público | Comprueba API y PostgreSQL |
| POST | `/api/auth/register` | Público | Registra member y devuelve JWT |
| POST | `/api/auth/login` | Público | Inicia sesión y devuelve JWT |
| GET | `/api/users` | Admin | Lista usuarios |
| GET | `/api/users/:id` | Admin o propio usuario | Detalle de usuario |
| PUT | `/api/users/:id` | Admin o propio usuario | Actualiza datos |
| DELETE | `/api/users/:id` | Admin | Elimina usuario |
| GET | `/api/memberships` | Autenticado | Admin ve todas; member ve las propias |
| GET | `/api/memberships/:id` | Admin o propietario | Detalle de membresía |
| POST | `/api/memberships` | Admin | Crea membresía |
| PUT | `/api/memberships/:id` | Admin | Actualiza membresía |
| DELETE | `/api/memberships/:id` | Admin | Elimina membresía |
| GET | `/api/classes` | Público | Lista clases |
| GET | `/api/classes/:id` | Público | Detalle de clase |
| POST | `/api/classes` | Admin | Crea clase |
| PUT | `/api/classes/:id` | Admin | Actualiza clase |
| DELETE | `/api/classes/:id` | Admin | Elimina clase sin reservas |
| GET | `/api/bookings` | Autenticado | Admin ve todas; member ve las propias |
| GET | `/api/bookings/:id` | Admin o propietario | Detalle de reserva |
| POST | `/api/bookings` | Autenticado | Reserva para el usuario del JWT |
| PUT | `/api/bookings/:id` | Admin o propietario | Confirma o cancela |
| DELETE | `/api/bookings/:id` | Admin o propietario | Elimina/cancela reserva |

## Códigos HTTP utilizados

- `200`: lectura o actualización correcta.
- `201`: registro, membresía, clase o reserva creada.
- `204`: eliminación correcta sin cuerpo.
- `400`: datos inválidos o referencia mal formada.
- `401`: falta el JWT o es inválido.
- `403`: el usuario está autenticado, pero no tiene permiso.
- `404`: ruta o recurso inexistente.
- `409`: conflicto de negocio, por ejemplo email repetido, reserva duplicada o clase llena.
- `503`: PostgreSQL no está disponible.
- `500`: error inesperado del servidor.

Los errores siguen este formato:

```json
{
  "success": false,
  "message": "Clase no encontrada"
}
```

## Ejemplos rápidos

Registrar un member:

```json
{
  "name": "Juan Member",
  "email": "juan@example.com",
  "password": "Member12345!"
}
```

Crear una clase como admin:

```json
{
  "name": "Yoga",
  "description": "Clase para todos los niveles",
  "instructor": "Ana Instructor",
  "startAt": "2026-12-15T18:00:00.000Z",
  "endAt": "2026-12-15T19:00:00.000Z",
  "capacity": 20
}
```

Reservar una clase como member:

```json
{
  "classId": 1
}
```

## Postman

Importa `postman/gym-management-api.postman_collection.json` en Postman. La colección incluye carpetas `Auth`, `Users`, `Memberships`, `Classes`, `Bookings` y `Health`, además de las variables `baseUrl`, `token`, `userId`, `classId`, `bookingId` y `membershipId`.

1. Ejecuta `Auth > Login` con el admin inicial.
2. El script de tests del request guarda automáticamente `data.token` en la variable `token`.
3. Crea o consulta recursos y copia sus ids en las variables correspondientes si no coinciden con los valores iniciales.
4. Para probar permisos de member, registra otro usuario, vuelve a hacer login con ese usuario y ejecuta sus endpoints permitidos.

## Tests

Los tests usan PostgreSQL y no una base en memoria. Antes de ejecutarlos, levanta Docker y asegúrate de que `.env` apunta al contenedor:

```powershell
docker compose up -d
npm test
```

Se prueban al menos:

1. `GET /health` y la conexión a PostgreSQL.
2. `POST /api/auth/register`, comprobando que el rol creado sea `member`.
3. `POST /api/auth/login`, comprobando que devuelva JWT.

El test usa `sequelize.sync({ force: true })`, por lo que limpia las tablas antes de comenzar. Usa una base de pruebas separada si ya tienes datos locales importantes; puedes cambiar temporalmente `DB_NAME` en `.env` antes de ejecutar la suite.

## Párrafo para la entrega

Elegí el dominio de gestión de un gimnasio y reservas de clases porque representa un problema real con usuarios, permisos y relaciones entre datos.  
El sistema permite que los administradores organicen clases, membresías y usuarios.  
Los miembros pueden consultar la agenda y reservar únicamente para su propia cuenta.  
El modelo de reservas permite aplicar reglas reales como capacidad máxima y evitar duplicados.  
PostgreSQL resulta apropiado porque las entidades están relacionadas y necesitan integridad referencial.  
JWT y bcrypt protegen el acceso y las contraseñas.  
Este dominio reúne de forma práctica los contenidos de REST, middleware, autenticación y persistencia del curso.

## Checklist final del proyecto

- ✅ Express y arquitectura por capas.
- ✅ CRUD completo en usuarios, membresías, clases y reservas.
- ✅ express-validator en todos los endpoints de escritura.
- ✅ `AppError`, `errorHandler` y `notFound` centralizados.
- ✅ Códigos HTTP correctos y respuestas JSON consistentes.
- ✅ helmet, cors y morgan en orden; middleware personalizado de contexto.
- ✅ Rate limiting en autenticación y rutas principales.
- ✅ bcrypt, JWT, `verifyToken`, `checkRole` y roles `admin`/`member`.
- ✅ El registro no acepta `role` y crea siempre `member`.
- ✅ Sequelize conectado a PostgreSQL mediante Docker Compose.
- ✅ Asociaciones `hasOne`, `hasMany` y `belongsTo`.
- ✅ Controladores con async/await y errores centralizados.
- ✅ `GET /health`.
- ✅ Tres tests con Jest + Supertest usando PostgreSQL.
- ✅ Colección Postman con todos los endpoints.
- ✅ README con instalación, Docker, variables, endpoints y usuario de prueba.
