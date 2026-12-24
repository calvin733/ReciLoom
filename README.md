# ReciLoom

ReciLoom is a recipe app where you can make your own variation of someone else's recipe, then compare the two to see exactly what changed.

**Live app:** https://reciloom.vercel.app

I built it as a personal project to learn full-stack web development with TypeScript.

## Features

- Browse and search published recipes without an account
- Make a variation of another member's original recipe
- Compare a variation with its original, ingredient by ingredient and step by step
- Write recipes with a photo, save them as drafts, and publish them when ready
- Edit and delete your own recipes

A variation stays available as a variation even if its original recipe is deleted.

## Tech stack

| Part | Tools |
| --- | --- |
| Client | React, TypeScript, Vite, React Router, plain CSS |
| Server | Node.js, Express, TypeScript, Zod |
| Database | PostgreSQL, Prisma |
| Authentication | Argon2, express-session |
| Tests | Vitest, Supertest, React Testing Library |
| Hosting | Vercel (client and server), Supabase (database) |

## Run it locally

You need Node.js 24 and PostgreSQL.

1. Clone the repository:

   ```bash
   git clone https://github.com/calvin733/reciloom.git
   cd reciloom
   ```

2. Create `server/.env`:

   ```env
   DATABASE_URL="postgresql://postgres:PASSWORD@localhost:5432/reciloom"
   TEST_DATABASE_URL="postgresql://postgres:PASSWORD@localhost:5432/reciloom_test"
   SESSION_SECRET="a-long-random-string"
   PORT=3000
   ```

3. Set up and start the server:

   ```bash
   cd server
   npm install
   npx prisma migrate deploy
   npx prisma db seed
   npm run dev
   ```

   The seed command is optional. It adds sample recipes to your local database.

4. In a second terminal, start the client from the project root:

   ```bash
   cd client
   npm install
   npm run dev
   ```

5. Open http://localhost:5173.

## Tests

Run `npm test` in `client` or `server`. The server tests clear the database in `TEST_DATABASE_URL`, so keep it separate from `DATABASE_URL`.

## Project structure

```
client/          React app
  src/pages/       One file per page
  src/components/  Shared UI components
server/          Express API
  src/routes/      Auth, recipe, and photo endpoints
  prisma/          Database schema, migrations, and sample data
  test/            API tests
```
