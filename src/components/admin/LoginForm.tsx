"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { useSearchParams } from "next/navigation";
import { login, type LoginState } from "@/app/admin/masuk/actions";
import { inputCls } from "./FormParts";

export function LoginForm() {
  const next = useSearchParams().get("next") ?? "/admin";
  const [state, action] = useActionState<LoginState, FormData>(login, {});

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <div>
        <label htmlFor="admin-password" className="mb-1 block text-sm font-semibold">
          Password
        </label>
        <input
          id="admin-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          autoFocus
          aria-invalid={!!state.error}
          aria-describedby={state.error ? "admin-password-err" : undefined}
          className={inputCls}
        />
        {state.error && (
          <p id="admin-password-err" role="alert" className="mt-1 text-xs text-rust">
            {state.error}
          </p>
        )}
      </div>
      <LoginButton />
    </form>
  );
}

function LoginButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full cursor-pointer rounded-[2px] bg-ink px-6 py-3 font-semibold text-paper hover:text-gold disabled:cursor-wait disabled:opacity-60"
    >
      {pending ? "Memeriksa…" : "Masuk"}
    </button>
  );
}

/** Fallback statis selama search params belum tersedia (prerender). */
export function LoginFormFallback() {
  return (
    <div className="space-y-4" aria-hidden>
      <div className="h-[66px]" />
      <div className="h-12 rounded-[2px] bg-ink/80" />
    </div>
  );
}
