# Printy

Prueba de concepto para la plataforma de impresión on demand Printy.

```bash
cd frontend
npm install
npm run dev
```

El frontend React y sus recorridos están documentados en [frontend/README.md](frontend/README.md). El backend FastAPI de usuarios se configura y ejecuta desde [backend/README.md](backend/README.md).
# Printy

Para levantar la aplicación completa con React, FastAPI y PostgreSQL:

```bash
docker compose up --build
```

- Frontend: http://localhost:5173
- API y documentación: http://localhost:8000/docs

La base PostgreSQL persiste en el volumen `printy-postgres`. Para detener los servicios usá `docker compose down`; para borrar también los datos locales, `docker compose down -v`.
