import Link from "next/link";

type AppShellProps = {
  children: React.ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  return (
    <main className="min-h-screen bg-paper">
      <div className="mx-auto flex w-full max-w-7xl flex-col px-4 py-5 sm:px-6 lg:px-8">
        <header className="mb-9 flex items-center border-b border-line/70 pb-4">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-sm font-semibold text-ink"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-ink text-xs font-bold text-white">
              A
            </span>
            <span>Ajaia Docs</span>
          </Link>
        </header>
        {children}
      </div>
    </main>
  );
}
