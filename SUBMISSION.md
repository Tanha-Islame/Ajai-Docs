# Submission

## Source Code

Source code is included in this repository.

## Links

Live product URL: TODO

Walkthrough video URL: TODO

The walkthrough placeholder is also available in:

```text
walkthrough-video-link.txt
```

## Seeded Users

Use the current-user switcher to test as:

- Tanha Islam, `tanha@example.com`
- Alex Rivera, `alex@example.com`
- Reviewer User, `reviewer@example.com`

No account creation or password login is required.

## What Works End To End

- Seeded user switching
- Document creation
- Document opening from the dashboard
- Title editing
- Rich-text editing
- Explicit save
- Save, refresh, and reopen
- `.txt` import into a new editable document
- `.md` import into a new editable document
- Owner sharing with another seeded user
- Separate `My Documents` and `Shared With Me` sections
- Shared users can edit shared documents
- Unrelated users see access denied on direct document URLs
- Automated access-control test

## Known Limitations

- No real authentication.
- No account creation or password login.
- No real-time collaboration.
- No comments or suggestion mode.
- No version history.
- No folders.
- No notifications or email invites.
- No `.docx` import.
- No PDF export.
- No AI writing features.
- Shared users are editors by default.
- Supabase Row Level Security is not configured because this scoped version uses mocked seeded users rather than real authenticated sessions.

## Intentionally Out Of Scope

The assignment goal is a clean, working vertical slice rather than a Google Docs clone. The following were intentionally excluded:

- multiplayer cursors
- full permissions matrix
- markdown preview mode
- file attachment storage
- paid services or paid dependencies
- broad dashboard/product-management features

## How To Evaluate The Sharing Flow

1. Select `Tanha Islam`.
2. Create a new document.
3. Add content and save.
4. Click `Share`.
5. Share the document with `Alex Rivera`.
6. Go back to the dashboard.
7. Switch current user to `Alex Rivera`.
8. Confirm the document appears under `Shared With Me`.
9. Open it as Alex, edit it, and save.
10. Switch to `Reviewer User`.
11. Open the direct document URL and confirm access is denied unless it has also been shared with Reviewer User.

## How To Run Locally

1. Install dependencies:

```bash
npm install
```

2. Create a hosted Supabase project.

3. Run:

```text
supabase/schema.sql
supabase/seed.sql
```

4. Copy `.env.example` to `.env.local`.

5. Set:

```text
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

6. Start the app:

```bash
npm run dev
```

7. Open:

```text
http://localhost:3000
```

## How To Run Tests

```bash
npm run test
```

Recommended checks:

```bash
npm run lint
npm run build
```
