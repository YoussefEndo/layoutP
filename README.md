# 📐 LayoutFlow

Enterprise layout management system (Motherson) — track manufacturing layouts and their printing status, with role-based access control, bulk import/export, and a full audit trail.

## Stack

- **Next.js 16** (App Router) · React 19 · Tailwind CSS v4
- **Prisma 6 + SQL Server**
- **JWT auth** (jose) + bcryptjs

## Requirements

- **Node.js 20.9+** (Next.js 16 does not run on Node 18)
- **SQL Server** (Express is enough) running locally

## Quick start

```bash
npm install
npx prisma db push   # create the database + tables
npm run seed         # seed roles, permissions, default admin
npm run dev          # http://localhost:3000
```

Default admin: `admin@layoutflow.com` / `admin1234` — **change the password after first login**.

> 📖 Full installation & troubleshooting guide (FR/Darija): [`SETUP.md`](SETUP.md)
> 🪟 Windows one-click setup: `setup.bat`

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm start` | Serve production build |
| `npm run seed` | Seed roles, permissions, admin user |
| `npx prisma db push` | Create/update DB schema |
