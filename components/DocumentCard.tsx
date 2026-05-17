import Link from "next/link";

type DocumentCardProps = {
  href: string;
  title: string;
  description: string;
  meta?: string;
  badge?: string;
};

export function DocumentCard({
  href,
  title,
  description,
  meta,
  badge,
}: DocumentCardProps) {
  return (
    <Link
      href={href}
      className="group block rounded-md px-4 py-5 transition hover:bg-white focus:outline-none focus:ring-2 focus:ring-brand/15"
    >
      <div className="flex items-center justify-between gap-3">
        <h3 className="line-clamp-1 text-base font-semibold leading-7 text-ink group-hover:text-brand">
          {title}
        </h3>
        {badge ? (
          <span
            className={`shrink-0 rounded-full border px-2 py-0.5 text-xs font-medium ${
              badge === "Shared"
                ? "border-blue-100 bg-blue-50/70 text-brand"
                : "border-slate-200 bg-slate-50 text-slate-500"
            }`}
          >
            {badge}
          </span>
        ) : null}
      </div>
      <p className="mt-2 line-clamp-3 text-sm leading-7 text-slate-600">
        {description}
      </p>
      {meta ? (
        <p className="mt-3 text-[13px] font-medium leading-5 text-slate-400">
          {meta}
        </p>
      ) : null}
    </Link>
  );
}
