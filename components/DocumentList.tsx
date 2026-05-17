type DocumentListProps = {
  title: string;
  description?: string;
  count?: number;
  children: React.ReactNode;
};

export function DocumentList({
  title,
  description,
  count = 0,
  children,
}: DocumentListProps) {
  return (
    <section className="min-w-0">
      <div className="mb-4 flex items-end justify-between gap-4 border-b border-line/70 pb-3">
        <div>
          <h2 className="text-lg font-semibold text-ink">{title}</h2>
          {description ? (
            <p className="mt-1.5 text-sm leading-6 text-slate-500">
              {description}
            </p>
          ) : null}
        </div>
        <span className="shrink-0 text-sm font-medium text-slate-500">
          {count} {count === 1 ? "doc" : "docs"}
        </span>
      </div>
      <div>{children}</div>
    </section>
  );
}
