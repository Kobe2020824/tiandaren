# Tiandaren

Tiandaren is a multi-tenant personal website editor.

- `tiandaren.com` is the shared editor entrance.
- `zs0211.tiandaren.com` is a tenant public site.
- Every tenant site ID is `name initials + MMDD birthday`.

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

The gate answer defaults to `添哥`. You can override it in `.env.local`:

```bash
GATE_PASSWORD=添哥
ROOT_DOMAIN=tiandaren.com
NEXT_PUBLIC_SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
```

If Supabase variables are empty, the API uses an in-memory store. That is only for local UI development; data resets when the dev server restarts.

## Supabase

1. Create a Supabase project.
2. Run `supabase/schema.sql` in the SQL editor.
3. Add these environment variables to Vercel:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `GATE_PASSWORD`
   - `ROOT_DOMAIN`

## Vercel Domains

Recommended first production setup:

- Add `tiandaren.com` to the Vercel project.
- Add `*.tiandaren.com` to the same Vercel project.
- Use Vercel nameservers for wildcard subdomain certificate automation.

The app reads the current request host. If someone opens `zs0211.tiandaren.com`, it extracts `zs0211`, loads that site record, and renders the saved public website.
