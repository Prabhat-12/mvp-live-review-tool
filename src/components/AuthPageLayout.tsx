import type { ReactNode } from "react";
import { PRODUCT_NAME } from "./AppShell";

export function AuthPageLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <div className="flex w-full flex-col justify-between bg-white px-6 py-8 sm:w-[48%] sm:px-12 sm:py-10">
        <div className="mx-auto w-full max-w-sm">
          <div className="mb-8 flex items-center gap-3">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-400 text-xs font-semibold text-slate-900"
              aria-hidden
            >
              MR
            </div>
            <span className="text-sm font-medium text-slate-900">{PRODUCT_NAME}</span>
          </div>
          {children}
        </div>
      </div>

      <div className="relative hidden min-h-screen flex-1 overflow-hidden bg-slate-950 sm:flex sm:items-center sm:justify-center">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-amber-400/10 via-transparent to-transparent" />
        <div className="relative max-w-md px-8 text-white">
          <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
            Live feedback on real URLs
          </h2>
          <p className="mt-3 text-sm font-normal text-slate-300">
            Pin comments, draw annotations, and review deployed apps with your
            team in real time.
          </p>
        </div>
      </div>
    </div>
  );
}
