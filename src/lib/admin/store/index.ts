import "server-only";
import { catalogSource } from "@/lib/catalog/source";
import { apiStore } from "./api";
import { dbCardStore } from "./db";
import { fileStore } from "./file";
import { staticStore } from "./static";
import type { AdminCardStore } from "./types";

/** Store admin mengikuti sumber katalog publik, jadi yang diedit = yang tampil. */
export function adminStore(): AdminCardStore {
  switch (catalogSource()) {
    case "api":
      return apiStore;
    case "local":
      return fileStore;
    case "db":
      return dbCardStore;
    default:
      return staticStore;
  }
}

export * from "./types";
