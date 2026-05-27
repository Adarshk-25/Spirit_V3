# Spirit V3

Containerized deployment for the Spirit FastAPI backend, React frontend,
PostgreSQL database, and Node-RED runtime.

## Included

| Directory | Purpose |
| --- | --- |
| `backend/` | Existing FastAPI application and backend Dockerfile |
| `frontend/` | Existing React application, built and served with Nginx |
| `nodered/` | Node-RED image with the required contributed nodes installed |
| `postgres/init/` | Optional sanitized database initialization scripts |
| `docker-compose.yml` | Single-command local deployment |

## Run On Another Device

Install Docker Desktop or Docker Engine with the Compose plugin, then run:

```powershell
git clone https://github.com/Adarshk-25/Spirit_V3.git
Set-Location Spirit_V3
Copy-Item .env.example .env
```

Review `.env`, then start the test deployment:

```powershell
docker compose up --build -d
docker compose ps
```

The committed example uses the test database password `Admin`. Change it for
any environment that contains non-test data or is network-accessible.

Open:

- Frontend: <http://localhost:3000>
- Backend health: <http://localhost:8000/health>
- Node-RED editor: <http://localhost:1880>

The frontend Nginx container proxies browser `/api` requests to the backend
container. The backend and Node-RED should connect to PostgreSQL using host
`postgres` and port `5432` inside Compose.

PostgreSQL runs with the `TZ` value from `.env` so Node-RED-generated
timestamps match the frontend's local rolling time window.

## Database Data

The repository includes `postgres/init/10-spirit-schema.sql` and
`postgres/init/20-spirit-test-data.sql.gz`, PostgreSQL 17 exports for the
current test database. A new container creates the required tables and loads
the test records automatically.

Because this GitHub repository is public, do not replace the included test
export with production or sensitive records. To refresh the schema-only dump
on the source computer:

```powershell
$env:PGPASSWORD = "<local-postgres-password>"
& 'C:\Program Files\PostgreSQL\17\bin\pg_dump.exe' `
  --host localhost --username postgres --dbname Spirit `
  --schema-only --no-owner --no-privileges `
  --file postgres/init/10-spirit-schema.sql
Remove-Item Env:PGPASSWORD
```

Initialization scripts run only on first database volume creation. To recreate
a disposable development database:

```powershell
docker compose down -v
docker compose up --build -d
```

## Node-RED Flows

The container installs the contributed nodes identified in the current local
Node-RED installation: PostgreSQL, Modbus, dashboard, FlowFuse dashboard, and
table nodes.

The active flow export is not included because it contains database credentials
and external broker/certificate configuration. Export and sanitize flows before
publication. After importing them into the containerized Node-RED editor, set
PostgreSQL nodes to:

```text
Host: postgres
Port: 5432
Database: Spirit (or DB_NAME)
User: postgres (or DB_USER)
Password: the value configured in .env
```

Keep MQTT passwords, TLS private keys, and Node-RED credential files outside
this public repository.

## Useful Commands

```powershell
docker compose logs -f backend frontend nodered postgres
docker compose down
docker compose down -v
```
