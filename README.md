# MVP Live Review Tool

Live feedback and annotation on deployed URLs. Pin comments, draw on screen, and sync reviews in real time.

## Stack

- React + TypeScript + Vite + Tailwind CSS
- Supabase (Auth, Postgres, Realtime)
- Netlify (hosting)

## Getting started

```bash
npm install
cp .env.example .env.local   # if present; otherwise create .env.local
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

### Environment variables

```env
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon-key>
VITE_APP_ENV=local          # local | preview | production
VITE_DB_ENV=local
```

### Database

For a **new** Supabase project, run once in the SQL Editor:

[`supabase/apply_all_migrations.sql`](supabase/apply_all_migrations.sql)

Or use the Supabase CLI: `supabase link --project-ref <ref>` then `supabase db push`.

### Auth (Supabase dashboard)

- Enable Email provider; configure magic link / confirm email as needed
- Redirect URLs: `http://localhost:5173/auth/callback` and your production URL
- Disable Google OAuth unless re-enabled in a later phase

## Routes

| Path | Access |
|------|--------|
| `/login` | Public |
| `/join/:projectId/:token` | Public guest join |
| `/` | Projects (signed-in creators) |
| `/project/:projectId` | Review session (creators or guests with name) |
| `/accounts` | Team placeholder |
| `/profile` | Account / sign out |

## Build

```bash
npm run build
npm test
```

## Roadmap

See [`docs/mvp-review-roadmap.md`](docs/mvp-review-roadmap.md) for organizations, RBAC, and integrations.
