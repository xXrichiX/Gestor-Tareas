# Gestión de tareas

Aplicación web para el mini proyecto **Equipo 3 — Sistema de gestión de tareas** (Desarrollo Web Profesional). Incluye registro/login con roles **ADMIN** y **USER**, CRUD de tareas, administración de usuarios para ADMIN, recuperación de contraseña por token y **dos APIs REST** (autenticación y tareas) que se comunican entre sí.

---

## Qué incluye el stack

| Parte | Tecnología |
|--------|-------------|
| Interfaz | React 18 + Vite |
| APIs | Node.js + Express (`services/auth`, `services/tasks`) |
| Base de datos | MySQL 8 |
| ORM | Prisma (`db/`); el DDL manual está en `db/schema.sql` |
| Contenedor BD | Docker Compose (solo MySQL) |

---

## Cómo encaja todo (flujo)

1. El **navegador** habla con **auth** (4001) y **tasks** (4002) por HTTP/JSON.
2. **tasks** valida el JWT llamando a **auth** (`GET /auth/me`) — cumple multiservicio.
3. **auth** y **tasks** usan la **misma base** MySQL vía Prisma (`@gestion-tareas/db`).
4. Las **tablas** no las crea el `npm install`: las creas tú ejecutando **`db/schema.sql`** en MySQL.
5. **`npm run db:seed`** inserta el **primer usuario ADMIN** usando variables de entorno (no hay contraseñas fijas en el código).

---

## Estructura del repo

```
GestionTareas/
├── front/                 # React (Vite), puerto 5173
├── services/
│   ├── auth/              # API: registro, login, JWT, recuperación de contraseña
│   └── tasks/             # API: tareas + usuarios (ADMIN); llama a auth
├── db/
│   ├── prisma/
│   │   ├── schema.prisma  # Modelos Prisma (español) ⇄ columnas MySQL
│   │   └── seed.js        # Primer admin (lee SEED_* del .env)
│   ├── schema.sql         # CREATE TABLE — ejecutar en MySQL
│   └── index.js           # Exporta PrismaClient
├── docker-compose.yml     # MySQL en 127.0.0.1:3307
├── package.json           # Monorepo (workspaces) y scripts npm
└── .env                   # Tú lo creas desde .env.example (no se sube a Git)
```

---

## Requisitos

- **Node.js 20+**
- **Docker Desktop** (o compatible) para MySQL del compose, **o** un MySQL 8 instalado con base `gestion_tareas` y usuario con permisos.
- **npm** (viene con Node).

---

## Instalación paso a paso

### 1. Clonar / abrir el proyecto

```bash
cd /Users/angelricardo/GestionTareas
```

### 2. Levantar MySQL con Docker

```bash
docker compose up -d
```

- Crea el contenedor, la base **`gestion_tareas`** y el usuario **`gestion`** / contraseña **`gestion_secret`** (según `docker-compose.yml`).
- El puerto en tu máquina es **3307** (el 3306 del contenedor está mapeado a 3307 para no chocar con otro MySQL local).

Comprobar:

```bash
docker compose ps
```

### 3. Variables de entorno (raíz)

```bash
cp .env.example .env
```

Edita **`.env`**:

| Variable | Uso |
|----------|-----|
| `DATABASE_URL` | Con el compose por defecto: `mysql://gestion:gestion_secret@127.0.0.1:3307/gestion_tareas?connect_timeout=60` |
| `JWT_SECRET` | Cadena larga y aleatoria (obligatorio en serio). |
| `JWT_EXPIRES_IN` | Opcional, ej. `1h`. |
| `AUTH_SERVICE_PORT` / `TASK_SERVICE_PORT` | Por defecto 4001 y 4002. |
| `AUTH_SERVICE_URL` | URL del servicio auth (`http://localhost:4001`). |
| `FRONTEND_URL` | Origen del front (`http://localhost:5173`) para CORS. |
| `SEED_ADMIN_EMAIL` | Correo del primer **ADMIN** (obligatorio para seed). |
| `SEED_ADMIN_PASSWORD` | Contraseña del seed, **mínimo 10 caracteres**. |
| `SEED_ADMIN_NAME` | Opcional (por defecto “Administrador”). |

**No subas `.env` a Git** (está en `.gitignore`).

### 4. Variables del front (opcional)

```bash
cp front/.env.example front/.env
```

Si no creas `front/.env`, Vite usa por defecto `http://localhost:4001` y `http://localhost:4002` (ver `front/src/api/client.js`).

### 5. Dependencias Node

```bash
npm install
```

Esto instala workspaces y ejecuta **`prisma generate`** (cliente Prisma).

### 6. Crear tablas en MySQL

Espera **15–30 s** después de `docker compose up` a que MySQL acepte conexiones.

Conecta con **Workbench**, **DBeaver** u otro cliente a:

- Host: `127.0.0.1`
- Puerto: **3307**
- Usuario: `gestion`
- Contraseña: `gestion_secret`
- Base: `gestion_tareas`

Abre **`db/schema.sql`**, ejecuta **todo el script** (crea `users`, `tasks`, claves foráneas).

### 7. Primer administrador (seed)

Asegúrate de tener en **`.env`** `SEED_ADMIN_EMAIL` y `SEED_ADMIN_PASSWORD` (≥10 caracteres). Luego:

```bash
npm run db:seed
```

Si ya existe un usuario con ese correo, el seed no duplica. No imprime la contraseña por consola.

### 8. Desarrollo — tres terminales

```bash
npm run dev:auth
```

```bash
npm run dev:tasks
```

```bash
npm run dev:web
```

| Servicio | URL |
|----------|-----|
| Front | http://localhost:5173 |
| Auth API | http://localhost:4001 |
| Tasks API | http://localhost:4002 |

Inicia sesión con el correo y la contraseña definidos en `SEED_*`.

---

## Scripts npm útiles (desde la raíz)

| Script | Qué hace |
|--------|-----------|
| `npm install` | Dependencias + `postinstall` → `prisma generate` |
| `npm run db:generate` | Regenera el cliente Prisma tras cambiar `schema.prisma` |
| `npm run db:seed` | Crea el primer ADMIN si no existe (lee `.env`) |
| `npm run dev:auth` | Servicio auth en caliente |
| `npm run dev:tasks` | Servicio tasks en caliente |
| `npm run dev:web` | Vite / React |

---

## Docker: imagen, volumen y datos

- **Imagen:** `mysql:8.0` (se descarga la primera vez con `docker compose up`).
- **Volumen:** `gestiontareas_mysql_data` guarda los archivos de datos de MySQL (persisten aunque apagues el contenedor).
- **Borrar datos y empezar de cero:** `docker compose down -v` luego `docker compose up -d`, vuelve a ejecutar `db/schema.sql` y `npm run db:seed`.

Comandos de inspección:

```bash
docker compose ps
docker compose logs mysql --tail 40
docker volume ls
```

---

## Build del front (producción estática)

```bash
npm run build --workspace=@gestion-tareas/web
```

Salida en `front/dist/`. Sirve esa carpeta con un servidor web o probá con `npm run preview --workspace=@gestion-tareas/web`.

---

## Problemas frecuentes

- **Error de conexión a MySQL (Prisma P1001 / timeout):** espera a que el contenedor termine de arrancar; revisa `DATABASE_URL` (puerto **3307** si usas este compose).
- **Seed falla por contraseña corta:** `SEED_ADMIN_PASSWORD` debe tener al menos **10** caracteres.
- **Tablas no existen:** ejecuta otra vez **`db/schema.sql`** en la base correcta.
- **CORS:** `FRONTEND_URL` en `.env` debe coincidir con la URL desde la que abres el front (por defecto `http://localhost:5173`).

---

## Seguridad (recordatorio)

- Contraseñas de usuario se guardan con **bcrypt**; JWT con expiración configurada en env.
- En entrega académica: no compartas tu `.env` real; usa `.env.example` como plantilla.

---

## Licencia / uso

Proyecto académico; ajusta licencia o autoría según indique tu institución.
