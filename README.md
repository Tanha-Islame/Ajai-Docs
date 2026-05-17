# Ajaia Docs

Ajaia Docs is a lightweight internal document workspace built for a 4-6 hour product-engineering take-home assignment.

The goal is not to recreate Google Docs. The app focuses on a clean vertical slice: seeded users, persistent documents, rich-text editing, file import, simple sharing, access checks, and reviewer-friendly setup.

## Tech Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Hosted Supabase Postgres
- Tiptap rich-text editor
- Seeded/mock users instead of real authentication
- Vitest for the access-control test
- Vercel-compatible deployment

## What Works

- Switch between seeded users without account creation.
- Create a document for the selected user.
- Open documents from the dashboard.
- Rename documents.
- Edit rich text with bold, italic, underline, heading, bulleted lists, and numbered lists.
- Save and reopen documents with rich-text structure preserved.
- Import `.txt` and `.md` files into new editable documents.
- Share documents with other seeded users.
- View owned documents separately from documents shared with the selected user.
- Deny access when an unrelated user opens a direct document URL.

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Create a hosted Supabase project.

3. Run the SQL files in the Supabase SQL editor:

```text
supabase/schema.sql
supabase/seed.sql
```

Run `schema.sql` first, then `seed.sql`.

4. Create `.env.local` from `.env.example`:

```bash
cp .env.example .env.local
```

On Windows PowerShell, you can also copy it manually or run:

```powershell
Copy-Item .env.example .env.local
```

5. Fill in the required environment variables.

## Required Env Vars

```text
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

Use the hosted Supabase project URL and anon public key from your Supabase project settings.

## Supabase Setup

The schema defines three tables:

- `app_users`
- `documents`
- `document_shares`

The seed file inserts exactly three reviewer-friendly users with stable UUIDs:

- Tanha Islam, `tanha@example.com`
- Alex Rivera, `alex@example.com`
- Reviewer User, `reviewer@example.com`

This project intentionally does not implement real authentication. Access is enforced in application logic using the currently selected seeded user. Row Level Security policies are not included because there is no authenticated Supabase user session in this scoped take-home slice.

## Run Locally

```bash
npm run dev
```

Then open:

```text
http://localhost:3000
```

## Run Tests

```bash
npm run test
```

The current automated test covers the pure document access decision logic.

## Other Checks

```bash
npm run lint
npm run build
```

## Supported File Imports

Ajaia Docs supports:

- `.txt`
- `.md`

Markdown files are imported as readable text into an editable rich-text document. There is no markdown preview mode and no full markdown parser in this scoped version.

Unsupported files and empty files are rejected with clear errors.

## Deployment Notes

The app is compatible with Vercel.

For deployment:

1. Create or reuse a hosted Supabase project.
2. Run `supabase/schema.sql`.
3. Run `supabase/seed.sql`.
4. Add these environment variables in Vercel:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. Deploy the Next.js app.

Live product URL: TODO

## Known Limitations

- No real authentication.
- No account creation or password login.
- No real-time collaboration.
- No comments, suggestions, version history, folders, notifications, email invites, or export.
- Shared users are editors by default.
- `.docx` and PDF import are intentionally out of scope.
- Supabase RLS is not configured for this scoped mocked-user implementation.
