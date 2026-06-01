Server-side upload setup

What I added:
- POST /api/upload in server.js that uses the SUPABASE_SERVICE_ROLE_KEY to create the `products` bucket if missing and upload files.

What you need to run locally / in production:

1) Install new dependency:

```bash
cd app
npm install
```

(Multer was added to package.json; run `npm install` to fetch it.)

2) Set environment variables before starting the server (these are required for the server fallback):

- `VITE_SUPABASE_URL` — your Supabase URL (already used by the frontend)
- `SUPABASE_SERVICE_ROLE_KEY` — your Supabase service role key (keep secret; do NOT commit)

Example (PowerShell):

```powershell
$env:VITE_SUPABASE_URL = "https://xyzcompany.supabase.co"
$env:SUPABASE_SERVICE_ROLE_KEY = "<SERVICE_ROLE_KEY>"
npm run start
```

Or set them in your hosting provider's environment secrets.

3) Start app (build + server):

```bash
cd app
npm run start
```

Behavior:
- The client will attempt to upload via the existing client-side `supabase.storage` call.
- If that fails (e.g. `bucket not found` or permission error), the client will POST the file to `/api/upload` as a fallback.
- The server-side endpoint will attempt to create the `products` bucket (public) and retry the upload. This requires the service role key.

Security note:
- The server requires the `SUPABASE_SERVICE_ROLE_KEY`. Treat it as a secret.
- Keep this endpoint internal to your trusted backend (don't expose the service key to the browser).

If you prefer not to provide the service role key, you can instead manually create the `products` bucket in the Supabase dashboard and enable public access; after that the client upload should succeed without the server fallback.
