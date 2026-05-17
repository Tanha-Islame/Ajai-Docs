# Architecture

## Product Goal

Ajaia Docs is a lightweight internal document workspace for a take-home assignment. It demonstrates a complete but intentionally scoped document workflow: seeded users, persistence, rich-text editing, import, sharing, access control, and basic automated testing.

The product deliberately avoids real authentication, real-time collaboration, comments, version history, folders, and advanced permissions so the core slice stays reviewable.

## Core User Flows

1. Select a seeded user from the dashboard.
2. Create a new document.
3. Rename and edit the document with rich-text controls.
4. Save, refresh, and reopen the document.
5. Import a `.txt` or `.md` file as a new editable document.
6. Share a document with another seeded user.
7. Switch to the shared user and open the document from `Shared With Me`.
8. Open the same direct URL as an unrelated user and see access denied.

## App Structure

```text
app/
  layout.tsx
  page.tsx
  documents/[id]/page.tsx

components/
  AppShell.tsx
  Dashboard.tsx
  UserSwitcher.tsx
  DocumentList.tsx
  DocumentCard.tsx
  DocumentEditor.tsx
  RichTextEditor.tsx
  EditorToolbar.tsx
  FileImportButton.tsx
  SharePanel.tsx
  EmptyState.tsx

lib/
  access.ts
  currentUser.ts
  documents.ts
  fileImport.ts
  sharing.ts
  supabaseClient.ts
  users.ts
  uuid.ts

supabase/
  schema.sql
  seed.sql

tests/
  access.test.ts
```

Pages stay thin and delegate product behavior to `lib/` functions and reusable UI components.

## Supabase Data Model

`app_users`

- `id`
- `name`
- `email`
- `created_at`

`documents`

- `id`
- `owner_id`
- `title`
- `content_json`
- `content_text`
- `created_at`
- `updated_at`

`document_shares`

- `id`
- `document_id`
- `user_id`
- `role`
- `created_at`

`document_shares` has a unique constraint on `(document_id, user_id)` so the same user cannot be shared onto the same document twice.

## Access And Sharing Model

This project uses mocked seeded users rather than real authentication.

Access is checked in application logic:

- the owner can access the document
- users listed in `document_shares` can access the document
- unrelated users cannot access the document

Shared users are editors by default. The `role` field is stored as `editor`, but the UI does not expose a viewer/editor permission matrix.

Row Level Security policies are not included because there is no real authenticated Supabase session in this version. In a production version, RLS would move these checks closer to the database and use real authenticated user IDs.

## Rich-Text Persistence

Tiptap JSON is saved to `documents.content_json`.

Readable plain text is derived from the editor and saved to `documents.content_text` for dashboard previews and easier inspection.

When a document loads:

- `content_json` is used if it is already a valid Tiptap document
- otherwise `content_text` is converted into a simple Tiptap document

This keeps earlier plain-text documents from breaking after rich-text support was added.

## File Import Approach

File import happens in the browser.

- `.txt` and `.md` are the only supported extensions.
- File extension is validated in code, not only through the input `accept` attribute.
- Empty files are rejected.
- The filename without extension becomes the initial document title.
- Imported text is converted into a basic Tiptap JSON document.
- The original file is not stored as an attachment.

Markdown is treated as readable text. There is no markdown parser or preview mode.

## Intentional Tradeoffs

- Hosted Supabase is the primary path to keep reviewer setup and Vercel deployment simpler.
- Seeded users replace real authentication for speed and clarity.
- Shared users are editors by default.
- Access control is application-level because there is no authenticated Supabase session.
- File import is text-only and does not store attachments.
- The editor supports only the required formatting controls.
- The UI prioritizes a calm document workspace over a broad SaaS feature set.

## What I Would Build Next With 2-4 More Hours

- Add a deployed Vercel URL and confirm production Supabase environment variables.
- Add a small amount of integration coverage around document creation and sharing.
- Add a visible current-user indicator on the document page for easier reviewer testing.
- Add a lightweight "last saved" timestamp near the save state.
- Improve keyboard/focus handling for modals.
- Add Supabase RLS once real authentication is introduced.
