"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/**
 * Menyembunyikan children di path tertentu (mis. footer di /keranjang supaya
 * pengunjung fokus ke tombol kirim). Children tetap di-render di server.
 */
export function HideOnPaths({
  paths,
  children,
}: {
  paths: string[];
  children: ReactNode;
}) {
  const pathname = usePathname();
  if (pathname && paths.includes(pathname)) return null;
  return <>{children}</>;
}
