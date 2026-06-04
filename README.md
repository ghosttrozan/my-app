# BillFlow — Billing & GST Management

Modern, fast billing software built with Next.js App Router, MongoDB, and Auth.js.

## Features

- Authentication (login, signup, logout, forgot password)
- Dashboard with sales stats and charts
- Customer & product management
- Quick billing (create GST invoices in ~30 seconds)
- Auto invoice numbering (`INV-000001`)
- Print-optimized A4 invoices
- PDF download
- Invoice history with search & filters
- Reports (daily, monthly, GST) — PDF & Excel export
- Business settings with logo upload

## Tech Stack

- Next.js 15+ / React 19
- TypeScript, Tailwind CSS, Shadcn-style UI
- MongoDB Atlas + Mongoose
- NextAuth (Auth.js) credentials
- React Hook Form + Zod
- Zustand, Recharts, Framer Motion
- jsPDF, xlsx

## Setup

1. **Install dependencies**

```bash
cd my-app
npm install
```

2. **Environment variables**

Copy `.env.example` to `.env.local`:

```env
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/billflow
AUTH_SECRET=your-random-secret-min-32-chars
NEXTAUTH_URL=http://localhost:3000
```

Generate `AUTH_SECRET`:

```bash
openssl rand -base64 32
```

3. **MongoDB Atlas**

- Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas)
- Add your IP to Network Access
- Create a database user and copy the connection string into `MONGODB_URI`

4. **Run development server**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — sign up, then start billing.

## Deploy

- **Vercel**: Connect repo, add env vars, deploy
- Ensure `NEXTAUTH_URL` matches your production domain

## Project Structure

See `ARCHITECTURE.md` for full folder layout and module design.

## Quick Workflow

1. Add customers & products in their modules
2. Go to **Quick Bill** → select customer → add products → generate invoice
3. Print or download PDF from invoice detail page
