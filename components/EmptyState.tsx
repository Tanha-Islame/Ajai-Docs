type EmptyStateProps = {
  title: string;
  description: string;
};

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <div className="flex min-h-52 flex-col justify-center rounded-md border border-dashed border-line/70 bg-white/40 px-5 py-9 text-left">
      <h3 className="text-sm font-semibold text-ink">{title}</h3>
      <p className="mt-2 max-w-sm text-sm leading-7 text-slate-500">
        {description}
      </p>
    </div>
  );
}
