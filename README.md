# OutfitLab API

Backend de OutfitLab, un armario virtual con avatar personalizado, construido con NestJS, TypeScript y PostgreSQL.

## Requisitos

- Node.js 22 LTS
- PostgreSQL 16, instalado en Windows o con Docker Desktop
- Git y VS Code

## Instalación en Windows

```powershell
npm install
Copy-Item .env.example .env
```

El archivo `.env` contiene datos privados y nunca se sube al repositorio.

## Base de datos

Con Docker Desktop:

```powershell
docker compose up -d
```

Con PostgreSQL instalado en Windows, se ejecuta esto una sola vez en pgAdmin o en psql, línea por línea:

```sql
CREATE ROLE outfitlab LOGIN PASSWORD 'outfitlab_dev';
CREATE DATABASE outfitlab OWNER outfitlab;
CREATE DATABASE outfitlab_test OWNER outfitlab;
```

Después se crean las tablas y se inicia la API:

```powershell
npm run migration:run
npm run start:dev
```

La API responde en `http://localhost:3000/api/v1` y su documentación está en `http://localhost:3000/api/docs`.

Para generar una migración a partir de las entidades:

```powershell
npm run migration:generate src/database/migrations/NombreDeLaMigracion
```

## Comprobaciones

```powershell
npm run lint
npm run build
npm test
npm run test:e2e
```
