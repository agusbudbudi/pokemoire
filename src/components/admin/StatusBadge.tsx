import { STATUS_LABEL } from "@/lib/admin/form";
import type { LotStatus } from "@/lib/catalog/types";

const TONE: Record<LotStatus, string> = {
  draft: "border-mist bg-transparent text-muted",
  available: "border-[#3E8A4A] bg-bubble text-ink",
  booked: "border-ochre bg-gold/40 text-ink",
  sold: "border-ink bg-ink text-paper",
};

export function StatusBadge({ status }: { status: LotStatus }) {
  return (
    <span
      className={`inline-block rounded-[2px] border px-1.5 py-0.5 font-mono text-[10px] tracking-[1.5px] uppercase ${TONE[status]}`}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}
