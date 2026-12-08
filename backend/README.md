# Printy API

Backend modular con FastAPI, SQLAlchemy 2 y autenticación JWT. Incluye cuentas de usuario y gestión de negocios, sucursales y encargados. No incluye migraciones ni módulos de pedidos o pagos.

## Ejecutar localmente

Requiere Python 3.12 o superior y `uv`.

```bash
cd backend
cp .env.example .env
```

Reemplazá `JWT_SECRET_KEY` por un valor generado con:

```bash
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Después instalá y ejecutá:

```bash
uv sync
uv run uvicorn app.main:app --reload
```

La documentación OpenAPI queda disponible en `/docs`.

Por defecto usa SQLite. `AUTO_CREATE_TABLES=true` crea tablas ausentes a partir de los modelos al iniciar; no altera tablas existentes ni reemplaza un sistema de migraciones. El archivo `.env.example` activa esta opción para desarrollo. Para producción, configurá `AUTO_CREATE_TABLES=false` y administrá el esquema fuera de la aplicación.

Para crear el primer administrador, configurá juntos `BOOTSTRAP_ADMIN_EMAIL` y `BOOTSTRAP_ADMIN_PASSWORD` en `.env`. Si ya existe ese correo, el proceso de inicio no modifica la cuenta. El registro público siempre crea un usuario cliente. Ser dueño o encargado se deriva de los vínculos que tenga con negocios; no es un rol global de la cuenta.

## Endpoints

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| `POST` | `/api/v1/auth/register` | Público | Registra una cuenta de usuario cliente |
| `POST` | `/api/v1/auth/token` | Público | Login OAuth2 form; el campo `username` recibe el correo |
| `POST` | `/api/v1/auth/change-password` | JWT | Cambia la contraseña e invalida tokens anteriores |
| `GET` | `/api/v1/users/me` | JWT | Obtiene el perfil propio |
| `PATCH` | `/api/v1/users/me` | JWT | Actualiza nombre o teléfono propios |
| `GET` | `/api/v1/users` | Administrador | Lista usuarios con filtros y paginación |
| `GET` | `/api/v1/users/{user_id}` | Administrador | Consulta un usuario |
| `PATCH` | `/api/v1/users/{user_id}` | Administrador | Actualiza perfil, rol o estado activo |
| `DELETE` | `/api/v1/users/{user_id}` | Administrador | Desactiva al usuario sin borrar su registro |
| `POST` | `/api/v1/businesses` | JWT | Crea un negocio y vincula al usuario actual como dueño |
| `GET` | `/api/v1/businesses` | JWT | Lista negocios donde el usuario es dueño o encargado |
| `GET` | `/api/v1/businesses/{business_id}` | Miembro | Consulta un negocio vinculado |
| `PATCH` | `/api/v1/businesses/{business_id}` | Dueño | Actualiza los datos del negocio |
| `POST` | `/api/v1/businesses/{business_id}/branches` | Dueño | Crea una sucursal |
| `GET` | `/api/v1/businesses/{business_id}/branches` | Miembro | Lista sucursales; un encargado ve solo las asignadas |
| `PATCH` | `/api/v1/businesses/{business_id}/branches/{branch_id}` | Dueño | Actualiza una sucursal |
| `DELETE` | `/api/v1/businesses/{business_id}/branches/{branch_id}` | Dueño | Desactiva una sucursal sin borrar su registro |
| `POST` | `/api/v1/businesses/{business_id}/managers` | Dueño | Vincula un usuario existente por correo y le asigna sucursales |
| `GET` | `/api/v1/businesses/{business_id}/managers` | Dueño | Lista encargados y sus sucursales asignadas |
| `PUT` | `/api/v1/businesses/{business_id}/managers/{user_id}` | Dueño | Reemplaza las sucursales asignadas a un encargado |
| `DELETE` | `/api/v1/businesses/{business_id}/managers/{user_id}` | Dueño | Quita al encargado del negocio |
| `GET` | `/api/v1/printers` | Público | Lista imprentas activas con sus sucursales activas |

El único rol global de privilegio es `administrator` para administración de plataforma. Toda cuenta pública tiene el rol base `customer`; la relación `business_memberships` indica si esa cuenta es `owner` o `manager` en cada negocio. Un usuario puede ser dueño de varios negocios y encargado de sucursales en otros. La autorización se comprueba contra los vínculos persistidos en cada solicitud.

El diagrama ER y las reglas de relación están en [`docs/database.md`](docs/database.md). No se generaron migraciones. `AUTO_CREATE_TABLES=true` crea tablas ausentes en desarrollo; en una base existente, el cambio de esquema debe aplicarse mediante el proceso de migración que el proyecto adopte.

## Organización

```text
app/
├── core/                 # Configuración, base de datos, JWT y dependencias
├── models/               # SQLAlchemy ORM y roles
├── repositories/         # Consultas y persistencia reutilizables
├── routes/v1/
│   ├── auth/              # Registro, login y cambio de contraseña
│   ├── users/             # Perfil y administración de usuarios
│   └── businesses/        # Negocios, sucursales y encargados
├── schemas/              # Contratos de entrada y respuesta
└── services/
    ├── auth/              # Registro, login, resolución JWT y bootstrap admin
    ├── users/             # Perfil y operaciones administrativas
    └── businesses/        # Reglas de acceso y gestión de negocios
```

Las consultas SQLAlchemy viven en `UserRepository` y `BusinessRepository`; los servicios coordinan reglas de negocio y las rutas traducen solicitudes HTTP. Las contraseñas se guardan hasheadas con Argon2. Usuarios y sucursales se desactivan de forma lógica para conservar referencias futuras.
