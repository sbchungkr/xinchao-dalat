# Codex handoff notes

This project has been imported locally and can be continued from Codex.

## Project shape

- App type: React + Vite + TypeScript client with an Express/TypeScript server.
- Main app entry: `server/index.ts`
- Client routes: `client/src/App.tsx`
- Shared Drizzle schema/types: `shared/schema.ts`
- Replit run command: `npm run dev`
- Replit/local app port: `5000`

## Local Codex runtime

The normal system PATH in this Codex desktop session may not include `git`, `node`, or `npm`. Use the bundled runtime paths when running commands:

```powershell
$env:PATH='C:\Users\정승봉\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin;C:\Users\정승봉\.cache\codex-runtimes\codex-primary-runtime\dependencies\bin;' + $env:PATH
& 'C:\Users\정승봉\.cache\codex-runtimes\codex-primary-runtime\dependencies\bin\pnpm.cmd' run check
```

Git is available here:

```powershell
& 'C:\Users\정승봉\.cache\codex-runtimes\codex-primary-runtime\dependencies\native\git\cmd\git.exe' status --short --branch
```

## Environment variables

`DATABASE_URL` is required at server startup by `server/db.ts`. Without it, the full local app will not boot.

Common variables used by the app:

- `DATABASE_URL`
- `SESSION_SECRET`
- `PORT`, defaults to `5000`
- `APP_URL`
- `VITE_GA4_ID`
- `TOSS_SECRET_KEY`, `TOSS_CLIENT_KEY`
- `RESEND_API_KEY`, `RESEND_VERIFIED`, `FROM_EMAIL`
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
- `KAKAO_CLIENT_ID`, `KAKAO_CLIENT_SECRET`
- `AI_INTEGRATIONS_OPENAI_API_KEY`, `AI_INTEGRATIONS_OPENAI_BASE_URL`
- `PRIVATE_OBJECT_DIR`, `PUBLIC_OBJECT_SEARCH_PATHS`

## Current baseline

Git status at handoff:

```text
## main
 M package-lock.json
 M package.json
?? .pnpm-store/
?? pnpm-lock.yaml
?? pnpm-workspace.yaml
```

Those changes were already present during inspection and should be treated as existing workspace state.

`pnpm run check` runs but currently fails with many TypeScript errors. The visible groups include:

- Old data/component field mismatches such as `nameKo` vs `koreanName`, `reviewCount` vs `reviews`, and missing `featured` fields.
- `Set`/`Map` iteration errors because `tsconfig.json` has no explicit `target` or `downlevelIteration`.
- Several schema export/type mismatches in `server/db-storage.ts` and `server/storage.ts`.
- Missing `nanoid` module/type resolution in `server/vite.ts`.
- Page-level issues in `places.tsx`, `premium.tsx`, `search.tsx`, and admin pages.

## Recommended next steps

1. Add or provide a local `DATABASE_URL` before trying to run the full app.
2. Decide whether to clean the TypeScript baseline first or continue feature work with known existing type debt.
3. If cleaning the baseline, start with shared schema/type alignment because many client and server errors cascade from that.
4. Keep Replit-specific integrations isolated while working locally; many are only fully configured inside Replit.
