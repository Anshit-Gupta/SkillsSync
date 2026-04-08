# Learning Notes

A running log of real issues faced while building SkillsSync, with fixes and reusable debugging patterns.

## How to use this file

- Add one short entry whenever a bug takes more than 10 to 15 minutes.
- For each entry: write symptom, root cause, fix, and prevention.
- Prefer patterns over one-off fixes.

## Runtime Safety Checklist (Next.js)

Before importing anything into a file, identify where that file runs.

- Edge runtime (middleware):
  - Keep logic light.
  - Use URL checks, cookies, and JWT token checks.
  - Avoid Prisma, bcrypt, fs, and other Node-only packages.
- Node runtime (API routes, server actions, server-only modules):
  - Safe for Prisma, bcrypt, DB calls, and Node APIs.
- Client runtime (browser):
  - No server secrets, no Prisma, no Node APIs.

## Entry 001 - Edge runtime does not support Node crypto

Date: 2026-04-08

- Symptom:
  - Build/runtime error: Edge runtime does not support Node.js crypto module.
- Root cause:
  - middleware imported server auth module, which imported Prisma and bcrypt.
  - middleware runs on Edge, but Prisma/bcrypt require Node runtime.
- Fix:
  - Removed server auth import from middleware.
  - Used next-auth JWT token check directly in middleware.
- Prevention:
  - Never import DB/auth server modules into middleware.
  - In middleware, use token checks and redirects only.

## Prisma Patterns in this repo

Current project setup uses Prisma 7 style with driver adapter in runtime code.

- Use adapter-based Prisma client initialization in lib/prisma.ts.
- Keep singleton reuse in development to avoid too many DB connections.
- Ensure DATABASE_URL exists in environment.

## Bug Template (copy/paste)

## Entry XXX - <Title>

Date: YYYY-MM-DD

- Symptom:
- Root cause:
- Fix:
- Prevention:
