<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Project Guidelines

## Build and Verify
- Install dependencies: `npm install`
- Start local dev server: `npm run dev`
- Build production bundle: `npm run build`
- Run production server: `npm start`
- Lint: `npm run lint`
- Type-check: `npx tsc --noEmit`
- Create migration after schema changes: `npx prisma migrate dev --name <name>`
- Regenerate Prisma client/types: `npx prisma generate`

## Architecture
- Framework: Next.js App Router (`app/`)
- Auth: NextAuth v5 in `lib/auth.ts`, routed via `app/api/auth/[...nextauth]/route.ts`
- Data layer: Prisma + PostgreSQL with schema in `prisma/schema.prisma`
- Shared server utilities: `lib/` (`lib/prisma.ts`, `lib/auth.ts`)
- Generated Prisma output: `app/generated/prisma/`

## Conventions
- Always import the shared Prisma client from `@/lib/prisma`. Do not create new `PrismaClient` instances.
- Keep authentication logic centralized in `lib/auth.ts`; auth route files should only re-export handlers.
- Treat `app/generated/prisma/` as generated output. Do not hand-edit generated files.
- Use `@/*` path alias from `tsconfig.json` for internal imports.
- Prefer schema validation at boundaries (for example with Zod in API handlers).

## Environment and Safety
- Required auth environment variables: `NEXTAUTH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
- Keep secrets in local env files and never commit real credentials.
- After changing Prisma models, always commit both schema and migration files together.

## Repo Docs
- `README.md`: currently generic Next.js starter content.
- `roadmap.txt`: product and implementation phases.
- `notes.txt`: local rationale and implementation notes.
- Link to these files for detail; keep this file short and always-on.
