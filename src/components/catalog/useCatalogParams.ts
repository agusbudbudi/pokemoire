"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useTransition } from "react";
import { PARAM } from "@/lib/catalog/query";

type ParamKey = keyof typeof PARAM;

/**
 * State filter katalog disimpan di URL (bisa dibagikan, dan server yang
 * memfilter). Hook ini membaca/menulis parameter tsb.
 */
export function useCatalogParams() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [pending, startTransition] = useTransition();

  const commit = useCallback(
    (mutate: (next: URLSearchParams) => void) => {
      const next = new URLSearchParams(sp.toString());
      mutate(next);
      // filter berubah -> kembali ke halaman 1
      next.delete(PARAM.page);
      const qs = next.toString();
      startTransition(() =>
        router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }),
      );
    },
    [router, pathname, sp],
  );

  const getList = useCallback(
    (key: ParamKey) => (sp.get(PARAM[key]) ?? "").split(",").filter(Boolean),
    [sp],
  );

  const get = useCallback((key: ParamKey) => sp.get(PARAM[key]) ?? "", [sp]);

  const set = useCallback(
    (key: ParamKey, value: string | null) =>
      commit((n) => (value ? n.set(PARAM[key], value) : n.delete(PARAM[key]))),
    [commit],
  );

  const toggle = useCallback(
    (key: ParamKey, value: string) =>
      commit((n) => {
        const cur = (n.get(PARAM[key]) ?? "").split(",").filter(Boolean);
        const list = cur.includes(value)
          ? cur.filter((v) => v !== value)
          : [...cur, value];
        if (list.length) n.set(PARAM[key], list.join(","));
        else n.delete(PARAM[key]);
      }),
    [commit],
  );

  const reset = useCallback(
    () =>
      commit((n) => {
        for (const k of [
          "q",
          "era",
          "type",
          "condition",
          "price",
          "category",
        ] as const)
          n.delete(PARAM[k]);
      }),
    [commit],
  );

  return { get, getList, set, toggle, reset, pending };
}
