# AGENTS.md

## Project

This repository contains Ajaia Docs, a lightweight collaborative document editor built for a 4–6 hour product-engineering take-home assignment.

The goal is not to recreate Google Docs. The goal is to ship a clean, working vertical slice that demonstrates product judgment, full-stack execution, persistence, file handling, sharing logic, testing, deployment readiness, and clear documentation.

## Product Goal

Build a lightweight internal document workspace where users can:
- create documents
- rename documents
- edit rich-text content
- save and reopen documents
- import .txt or .md files into new editable documents
- share documents with other seeded users
- clearly distinguish between owned documents and shared documents

## Tech Stack

Use:
- Next.js App Router
- TypeScript
- Tailwind CSS
- Supabase Postgres for persistence
- Tiptap for rich-text editing
- Mocked/seeded users instead of real authentication
- Vitest or Jest for tests
- Vercel-compatible deployment

Do not switch stacks unless explicitly instructed.

## Required Product Scope

The finished project should support:

1. Document creation and editing
   - Create a new document
   - Rename a document
   - Edit document content in the browser
   - Save and reopen documents
   - Preserve formatting or document structure after refresh
   - Support bold, italic, underline, headings, bullet lists, and numbered lists

2. File upload/import
   - Accept .txt and .md files only
   - Clearly state supported file types in the UI and README
   - Import uploaded file content into a new editable document
   - Use the filename as the initial document title when reasonable

3. Sharing
   - Each document has an owner
   - A document owner can grant another seeded user access
   - Dashboard clearly separates “My Documents” and “Shared With Me”
   - Shared access must persist
   - Users without owner/shared access should see an access-denied state

4. Persistence
   - Documents persist after refresh
   - Rich-text content persists after refresh
   - Sharing data persists after refresh

5. Engineering quality
   - Clear setup/run instructions
   - Basic validation and error handling
   - At least one meaningful automated test
   - Architecture note
   - AI workflow note
   - Submission note

## Explicit Non-Goals

Do not implement:
- Real authentication
- Account creation
- Password login
- Real-time collaboration
- Google Docs-style multiplayer cursors
- Comments
- Suggestion mode
- Version history
- Folders
- Notifications
- Full permissions matrix
- Email invites
- .docx import
- PDF export
- AI writing features
- Paid services or paid dependencies

Only add stretch features if explicitly instructed after all required work is stable.

## UX Principles

Keep the app reviewer-friendly:
- No account creation required
- Clear current-user switcher
- Clear “My Documents” section
- Clear “Shared With Me” section
- Simple editor toolbar
- Visible save state
- Clear empty states
- Clear error messages
- Minimal visual clutter
- The product should feel intentionally scoped, not unfinished

## Engineering Principles

Favor:
- Simple readable code
- Thin pages
- Reusable components
- Product logic in lib/
- Minimal abstractions
- Clear loading states
- Clear error states
- Small reviewable diffs
- Working vertical slices

Avoid:
- Over-engineering
- Premature abstraction
- Unnecessary dependencies
- Large rewrites without explanation
- Adding features before the current phase works
- Changing the project structure after it is established

## Suggested Repo Structure

Use a structure similar to:

app/
  layout.tsx
  page.tsx
  documents/
    [id]/
      page.tsx

components/
  AppShell.tsx
  UserSwitcher.tsx
  DocumentList.tsx
  DocumentCard.tsx
  CreateDocumentButton.tsx
  FileImportButton.tsx
  RichTextEditor.tsx
  EditorToolbar.tsx
  SharePanel.tsx
  SaveStatus.tsx
  EmptyState.tsx

lib/
  supabaseClient.ts
  documents.ts
  sharing.ts
  users.ts
  fileImport.ts
  access.ts

tests/
  access.test.ts

supabase/
  schema.sql
  seed.sql

docs/
  ARCHITECTURE.md
  AI_WORKFLOW.md
  SUBMISSION.md

## Data Model Guidance

Use a simple model:

app_users:
- id
- name
- email
- created_at

documents:
- id
- owner_id
- title
- content_json
- content_text
- created_at
- updated_at

document_shares:
- id
- document_id
- user_id
- role
- created_at

Seed at least three users:
- Tanha Islam
- Alex Rivera
- Reviewer User

## Build Phases

Build one phase at a time.

Phase 1:
Project skeleton and dashboard shell.

Phase 2:
Supabase schema, seeded users, and basic document CRUD.

Phase 3:
Tiptap rich-text editor.

Phase 4:
.txt/.md file import into a new document.

Phase 5:
Simple sharing model and owned/shared dashboard distinction.

Phase 6:
One meaningful automated test for access logic.

Phase 7:
Reviewer-facing README, architecture note, AI workflow note, and submission note.

Do not start a later phase until the current phase works.

## Verification

After each phase:
- Run relevant checks.
- Prefer npm run lint, npm run test, and npm run build when available.
- Summarize changed files.
- Explain what manual flow should be tested.
- Note risks or incomplete pieces honestly.
- Stop and wait for the next instruction.

## Working Style

For complex changes, plan before editing.
Build one phase at a time.
Do not move to the next phase until the current phase works.
If a tradeoff is needed, choose the smallest working product slice that satisfies the assignment.
Prioritize a deployed, reviewable product over broad shallow functionality.
