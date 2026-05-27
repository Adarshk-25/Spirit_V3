# PostgreSQL initialization

`10-spirit-schema.sql` contains the schema-only PostgreSQL 17 export and
`20-spirit-test-data.sql.gz` contains the approved test dataset loaded on first
startup. `99-initialization-complete.sh` gates service health until all seed
files are applied. Replace the data export only with reviewed test records.
The official PostgreSQL image runs `*.sql`, `*.sql.gz`, and executable `*.sh`
files here only when the `postgres_data` volume is created for the first time.

Recommended export from an existing installation:

```powershell
$env:PGPASSWORD = "<source-database-password>"
pg_dump --host localhost --username postgres --dbname Spirit `
  --no-owner --no-privileges --format plain `
  --file deploy/postgres/init/10-spirit.sql
Remove-Item Env:PGPASSWORD
```

Do not commit database credentials or production-sensitive records.
