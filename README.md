# Cafe Management

A full-stack cafe management application organized as separate backend, frontend, and database workspaces.

## Technology

- **Backend:** Node.js, Express 5, PostgreSQL, JWT, bcrypt, Zod, Helmet, and Socket.IO.
- **Frontend:** React, Zustand, GSAP, and Tailwind CSS.
- **Database:** PostgreSQL with schema assets maintained in the repository.

## Project structure

- `backend/` - API and server-side application.
- `frontend/` - client application.
- `database/` - database schema and related assets.
- `docs/` - project documentation.

## Getting started

Install the root dependencies:

```bash
npm install
```

Install workspace dependencies where needed:

```bash
npm install --prefix backend
npm install --prefix frontend
```

Configure the environment from `.env.example`. Set database connection details and strong, private authentication secrets for your own environment.

Start the development services:

```bash
npm run dev
```

Run the database schema command when the database is ready:

```bash
npm run db:schema
```

## Validation

Run the repository's configured tests:

```bash
npm test
```

Build and lint scripts are defined by the frontend workspace. Run them from `frontend/` if available.

## Security

Never commit real `.env` files, credentials, database dumps containing personal data, or production secrets. Review authentication, authorization, input validation, and database query handling before deployment.
