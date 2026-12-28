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
npm run start:dev
```

El archivo `.env` contiene datos privados y nunca se sube al repositorio.

## Comprobaciones

```powershell
npm run lint
npm run build
npm test
npm run test:e2e
```