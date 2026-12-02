import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { LoginForm, LoginFormFallback } from "@/components/admin/LoginForm";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: `Masuk · Admin ${site.name}`,
  robots: { index: false, follow: false },
};

/** Login admin dengan satu password bersama (ADMIN_PASSWORD). */
export default function AdminLoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-16">
      <div className="w-full max-w-sm border-[1.5px] border-ink bg-parchment p-6 sm:p-8">
        <div className="mb-6 flex items-center gap-2">
          <Image
            src="/brand/logo-transparent.png"
            alt={site.name}
            width={471}
            height={372}
            className="h-10 w-auto"
          />
          <span className="font-mono text-[11px] tracking-[2px] text-rust">
            ADMIN
          </span>
        </div>
        <h1 className="mb-6 font-serif text-3xl">Masuk</h1>
        <Suspense fallback={<LoginFormFallback />}>
          <LoginForm />
        </Suspense>
      </div>
    </main>
  );
}
