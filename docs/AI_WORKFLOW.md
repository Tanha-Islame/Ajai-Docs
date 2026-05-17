# AI Workflow

## AI Tools Used

I used Codex as a pair-programming assistant inside the local project workspace.

Codex helped with:

- phase planning
- Next.js component scaffolding
- Supabase data-access helpers
- Tiptap integration
- file import validation
- sharing/access-control implementation
- small UI refinement passes
- documentation drafting
- running lint, build, and test commands

## Where AI Sped Up The Work

AI was most useful for keeping the assignment organized into small phases and preserving scope. It helped quickly draft repeatable patterns for:

- loading seeded users from Supabase
- creating and listing documents
- converting plain text into Tiptap JSON
- deriving readable preview text from rich-text content
- handling duplicate shares gracefully
- writing a pure access helper that can be tested without Supabase

It also helped produce reviewer-facing documentation after the product slice was working.

## AI Suggestions Changed Or Rejected

Several possible expansions were intentionally avoided:

- Real authentication was not added.
- Row Level Security was not added because the app uses mocked seeded users, not real Supabase auth sessions.
- A full Markdown parser was not added; `.md` imports preserve readable text.
- `.docx`, PDF import/export, comments, folders, notifications, AI writing, and real-time collaboration were kept out of scope.
- A full viewer/editor permissions matrix was not built; shared users are editors by default.
- Large SaaS-style dashboard treatments were pared back in favor of a quieter document workspace.

## Verification

Correctness and reliability were checked with:

- `npm run test`
- `npm run lint`
- `npm run build`
- local browser smoke checks for dashboard, editor, import modal, and share modal rendering
- manual flow reasoning for seeded user switching, create/open/save/reopen, import, share, shared editing, and access denied

The automated test focuses on the pure access decision:

- owner can access
- shared user can access
- unrelated user cannot access

UX quality was refined through several constrained passes focused on hierarchy, density, spacing, and reducing generic dashboard styling without changing product behavior.
