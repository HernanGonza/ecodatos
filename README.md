# ECOdatos

Plataforma de formularios y datos ambientales del Ministerio de Ecología y Recursos Naturales Renovables de Misiones: relevamientos de campo, solicitudes, actas y perforaciones, con una web para el escritorio y una [aplicación móvil](https://github.com/HernanGonza/ecodatos-app).

Producción: <https://ecodatos.ecologia.misiones.gob.ar>

## Qué incluye

| Carpeta | Contenido |
| --- | --- |
| `frontend/` | Web en React 19 + Vite: formularios, solicitudes, mapa (Geolytic), recuperación de clave y administración |
| `infra/supabase/` | Supabase auto-alojado: PostgreSQL, autenticación, API REST, almacenamiento y funciones de borde |
| `infra/nginx/` | Reparto del tráfico hacia Supabase, el mapa y el front compilado |
| `infra/mailer/` | Servicio Node.js que envía informes y avisos por SMTP |
| `infra/nats-server.conf` | Mensajería en tiempo real (NATS) |
| `db/migraciones/` | Migraciones propias, con fecha en el nombre; cada archivo explica qué hace |

## Funciones de borde (`infra/supabase/docker/volumes/functions`)

| Grupo | Funciones |
| --- | --- |
| Formularios | `formularios-create`, `formularios-update`, `formulario-metadata`, `universal-create`, `universal-list`, `universal-update`, `universal-delete` |
| Solicitudes | `solicitudes-create`, `solicitudes-list`, `solicitudes-update`, `solicitudes-approve`, `solicitudes-reject`, `solicitudes-reiterar` |
| Administración | `areas-create`, `areas-update`, `modulo-create`, `users-create`, `users-update`, `users-delete`, `users-list`, `users-me` |
| Mensajería | `broadcast-nats`, `nats-bridge`, `queue`, `queue-publish`, `send-report` |
| Ingreso único | `sso` (contrato del [ECOportal](https://github.com/HernanGonza/ecoportal)) |

## Rutas del nginx

| Ruta | Destino |
| --- | --- |
| `/auth/v1/`, `/rest/v1/`, `/storage/v1/`, `/functions/v1/` | Kong (entrada de Supabase) |
| `/studio/` | Supabase Studio |
| `/nats/` | NATS (monitor y WebSocket) |
| `/mapas/`, `/geolytic-api/` | Servidor de mapas |
| `/` | Front compilado (`frontend/dist`) |

## Desarrollo del front

Requisitos: Node 20 o superior.

```bash
cd frontend
npm install
npm run dev
```

## Despliegue

```bash
docker compose up -d      # Supabase, nginx y mailer (red Docker "supabase")
cd frontend && npm install && npm run build && cd ..
docker compose restart nginx
```

Las variables van en `.env` (no se versionan): las de Supabase en `infra/supabase/docker/.env` (hay un `.env.example`) y las del correo (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_SENDER_NAME`, `SERVICE_ROLE_KEY`) en el `.env` de la raíz.

Para actualizar una función de borde, editar su carpeta y reiniciar el servicio `functions`. Las migraciones de `db/migraciones/` se aplican a mano con `psql`, en orden de fecha y con copia previa de la base.

## Ingreso único

La función `sso` expone `GET /functions/v1/sso/acceso` y `POST /functions/v1/sso/login`. Variables: `SSO_JWKS_URL` (https), `SSO_ISSUER`, `SSO_AUD`, `SSO_SISTEMA`, `SSO_INICIO_URL` y `SSO_PORTAL_URL`. La persona se busca por correo; si no existe o está duplicada, no hay acceso.

## Seguridad

No se versionan `.env`, claves de servicio ni volcados de datos. Las claves de servicio de Supabase solo deben vivir en el servidor.

## Documentación

La documentación operativa está en la ECOwiki, en *Desarrollo y Sistemas → ECOdatos*.
