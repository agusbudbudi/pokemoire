import type { ReactNode } from "react";

export function PageHead({
  title,
  accent,
  children,
}: {
  title: string;
  accent?: string;
  children?: ReactNode;
}) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-serif text-[clamp(26px,3vw,32px)] leading-tight font-normal tracking-[-0.5px]">
          {title} {accent && <i className="text-ochre">{accent}</i>}
        </h1>
      </div>
      {children}
    </header>
  );
}

const dateFmt = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Jakarta",
});

export function formatDate(iso: string) {
  return dateFmt.format(new Date(iso));
}
