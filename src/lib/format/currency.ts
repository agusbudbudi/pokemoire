const idr = new Intl.NumberFormat("id-ID");

/** 12500000 -> "Rp 12.500.000" */
export function rupiah(n: number): string {
  return `Rp ${idr.format(n)}`;
}
