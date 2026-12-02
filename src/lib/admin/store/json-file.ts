import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Satu file JSON berisi array, dengan antrian tulis per file.
 * File belum ada → baca dari `seed`; dibuat saat penulisan pertama.
 * Tulis atomik (file sementara + rename) supaya file tidak pernah setengah jadi.
 */
export function jsonFile<T>(resolvePath: () => string, seed: T[]) {
  async function read(): Promise<T[]> {
    try {
      return JSON.parse(await readFile(resolvePath(), "utf8")) as T[];
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code === "ENOENT") return seed;
      throw err;
    }
  }

  async function persist(items: T[]) {
    const file = resolvePath();
    await mkdir(path.dirname(file), { recursive: true });
    const tmp = `${file}.${process.pid}.tmp`;
    await writeFile(tmp, JSON.stringify(items, null, 2) + "\n", "utf8");
    await rename(tmp, file);
  }

  // dua simpan bersamaan dalam satu proses tidak saling timpa
  let queue: Promise<unknown> = Promise.resolve();
  function mutate<R>(fn: (items: T[]) => Promise<[T[], R]> | [T[], R]) {
    const run = queue.then(async () => {
      const [next, result] = await fn(await read());
      await persist(next);
      return result;
    });
    queue = run.catch(() => undefined);
    return run;
  }

  return { read, mutate };
}

/** Buang field bernilai undefined supaya JSON tetap rapi. */
export function dropUndefined<T extends object>(obj: T): T {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== undefined),
  ) as T;
}
