# Talento BRC

Plataforma web para apoyar la transición laboral hacia energías renovables, turismo y servicios digitales.

## Estructura

- `client/`: React + Vite
- `server/`: Node.js + Express + Prisma + MySQL

## Requisitos

- Node.js 18+
- MySQL 8+

## Variables de entorno

### `server/.env`

```env
PORT=3000
DATABASE_URL="mysql://talento_brc_app:Meneses02101105@localhost:3306/talento_brc"
JWT_SECRET="change-me"
```

### `client/.env`

```env
VITE_API_URL=http://localhost:3000/api
```

## Instalación

### Backend

```bash
cd talento-brc/server
npm install
npx prisma db push
npm run db:seed
npm run dev
```

### Frontend

```bash
cd talento-brc/client
npm install
npm run dev
```

## Endpoints principales

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/users/profile`
- `PUT /api/users/profile`
- `GET /api/skills`
- `POST /api/skills`
- `GET /api/courses`
- `GET /api/jobs`
- `GET /api/recommendations/:userId`

## Nota técnica

Se eligió Prisma por su tipado, soporte sólido para MySQL y facilidad para modelar relaciones de dominio complejas sin perder productividad.
