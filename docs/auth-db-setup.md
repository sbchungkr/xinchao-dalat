# Auth and Database Setup

## Required environment variables

Create `.env` from `.env.example` and fill these values:

```bash
DATABASE_URL=postgresql://USER:PASSWORD@HOST:PORT/DATABASE?sslmode=require
APP_URL=http://127.0.0.1:5174
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
RESEND_API_KEY=
RESEND_VERIFIED=false
FROM_EMAIL=admin@xinchao.co.kr
```

For production, set:

```bash
APP_URL=https://xinchao.co.kr
```

## Google OAuth callback URLs

Register these in Google Cloud Console:

```text
http://127.0.0.1:5174/api/auth/google/callback
https://xinchao.co.kr/api/auth/google/callback
```

If Replit uses a different public domain, also register:

```text
https://YOUR_REPLIT_DOMAIN/api/auth/google/callback
```

## Database schema

After `DATABASE_URL` is set, push the Drizzle schema:

```bash
pnpm db:push
```

The auth flow uses these tables:

- `users`
- `sessions`
- `password_reset_tokens`

## Login methods

Enabled:

- Email sign up and login
- Google login

Disabled:

- Kakao login
