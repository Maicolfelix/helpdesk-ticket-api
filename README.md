# Helpdesk Ticket API

API REST para gestionar tickets de soporte tecnico. El proyecto usa Node.js, HTTP, JSON y persistencia en archivo local para demostrar fundamentos de backend sin depender de frameworks.

## Por que este proyecto se ve mas profesional

- Rutas versionadas con `/api/v1`.
- Separacion por capas: servidor, rutas, controladores, servicio, validacion y almacenamiento.
- CRUD completo de tickets.
- Filtros, busqueda y paginacion.
- Validacion de datos de entrada.
- Manejo consistente de errores HTTP.
- Health check para monitoreo.
- Estadisticas basicas del sistema.
- Tests automatizados con `node:test`.
- Coleccion de Postman incluida.

## Conceptos que demuestra

| Concepto | Donde se ve |
| --- | --- |
| HTTP/HTTPS | Metodos `GET`, `POST`, `PATCH`, `DELETE`, headers y status codes |
| APIs REST | Endpoints versionados y recursos tipo `/tickets/:id` |
| JSON | Requests, responses y almacenamiento en `data/db.json` |
| Programacion backend | Validaciones, servicios, modulos, manejo de errores |
| Testing | Pruebas unitarias y prueba de ciclo completo de la API |
| Postman/curl | Ejemplos para probar endpoints |

## Requisitos

- Node.js 18 o superior

No necesitas instalar dependencias externas.

## Ejecutar el proyecto

```bash
npm start
```

Modo desarrollo:

```bash
npm run dev
```

La API queda disponible en:

```text
http://localhost:3000
```

## Ejecutar tests

```bash
npm test
```

## Estructura

```text
helpdesk-ticket-api/
  data/
    db.json
  examples/
    create-ticket.json
    update-ticket.json
  postman/
    helpdesk-ticket-api.postman_collection.json
  src/
    app.js
    server.js
    config.js
    database/
      jsonStore.js
    lib/
      errors.js
      http.js
      router.js
    modules/
      health/
      tickets/
  tests/
    api.test.js
    ticket-service.test.js
```

## Endpoints

| Metodo | Ruta | Descripcion |
| --- | --- | --- |
| `GET` | `/` | Informacion general de la API |
| `GET` | `/health` | Health check |
| `GET` | `/api/v1/stats` | Estadisticas por estado y prioridad |
| `GET` | `/api/v1/tickets` | Lista tickets con filtros y paginacion |
| `GET` | `/api/v1/tickets/:id` | Consulta un ticket por ID |
| `POST` | `/api/v1/tickets` | Crea un ticket |
| `PATCH` | `/api/v1/tickets/:id` | Actualiza parcialmente un ticket |
| `DELETE` | `/api/v1/tickets/:id` | Elimina un ticket |

## Ejemplos con curl

Health check:

```bash
curl.exe http://localhost:3000/health
```

Listar tickets:

```bash
curl.exe "http://localhost:3000/api/v1/tickets?page=1&limit=10"
```

Filtrar tickets abiertos de prioridad alta:

```bash
curl.exe "http://localhost:3000/api/v1/tickets?status=open&priority=high"
```

Crear ticket:

```bash
curl.exe -X POST http://localhost:3000/api/v1/tickets -H "Content-Type: application/json" -d "@examples/create-ticket.json"
```

Actualizar ticket:

```bash
curl.exe -X PATCH http://localhost:3000/api/v1/tickets/TCK-1001 -H "Content-Type: application/json" -d "@examples/update-ticket.json"
```

Eliminar ticket:

```bash
curl.exe -X DELETE http://localhost:3000/api/v1/tickets/TCK-1001
```

## Ejemplo de respuesta

```json
{
  "data": [
    {
      "id": "TCK-1001",
      "title": "No puedo iniciar sesion",
      "status": "open",
      "priority": "high",
      "requester": {
        "name": "Ana Torres",
        "email": "ana@example.com"
      }
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1
  }
}
```

## Como explicarlo en entrevista

Puedes decir:

> Construí una API REST de tickets de soporte con Node.js. La API tiene rutas versionadas, operaciones CRUD, filtros, paginacion, validacion de datos, manejo de errores HTTP, health check, estadisticas y tests automatizados. Use JSON como formato de intercambio y como almacenamiento local para mantener el proyecto simple y facil de revisar.

## Como subirlo a GitHub

```bash
git init
git add .
git commit -m "Agregar Helpdesk Ticket API"
git branch -M main
git remote add origin https://github.com/tu-usuario/helpdesk-ticket-api.git
git push -u origin main
```

## Siguientes mejoras posibles

- Agregar autenticacion con token.
- Cambiar el archivo JSON por una base de datos.
- Agregar documentacion OpenAPI/Swagger.
- Crear una interfaz web para consultar tickets.
