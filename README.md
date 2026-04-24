# Aftercare Manager

Milestone 1 MVP for a multi-site aftercare manager for a Scottish housebuilder.

## Stack

- Next.js
- TypeScript
- App Router
- Tailwind CSS
- PostgreSQL
- Prisma ORM
- Zod
- React Hook Form

## Local setup

1. Copy `.env.example` to `.env`
2. Create a PostgreSQL database called `aftercare_dev`
3. Install dependencies
4. Run migrations
5. Seed the admin user
6. Start the dev server

```bash
npm install
npx prisma migrate dev
npm run seed
npm run dev
```

## Default seeded login

- Email: `admin@example.com`
- Password: `ChangeMe123!`

Override these in `.env` before seeding if needed.

## Uploads

Milestone 1 stores uploaded files under `public/uploads` for local development.
Move this to object storage before production deployment.
