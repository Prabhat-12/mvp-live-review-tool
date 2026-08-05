import type { ReactNode } from "react";
import { PRODUCT_NAME } from "./AppShell";
import { MarkdLogo } from "./MarkdLogo";

export function AuthPageLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <div className="flex w-full flex-col justify-between bg-white px-6 py-8 sm:w-[48%] sm:px-12 sm:py-10">
        <div className="mx-auto w-full max-w-sm">
          <div className="mb-8 flex items-center gap-3">
            <MarkdLogo variant="accent" size="md" />
            <span className="text-sm font-medium text-slate-900">{PRODUCT_NAME}</span>
          </div>
          {children}
        </div>
      </div>

      <div className="relative hidden min-h-screen flex-1 overflow-hidden bg-[#060e1b] sm:flex sm:items-center sm:justify-center">
        <div className="relative flex w-full flex-col items-center justify-center gap-20 py-10">
          <img
            src="/branding/signup-hero.png"
            alt=""
            className="w-full object-contain"
            draggable={false}
          />
          <div className="text-left text-white">
            <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
              Every idea starts with a{" "}
              <span
                className="font-normal text-amber-400"
                style={{ fontFamily: '"Caveat", cursive' }}
              >
                mark.
              </span>
            </h2>
            <p className="mt-3 text-sm font-normal text-slate-300">
              Markd helps teams pin feedback, share ideas, and build better
              products — together.
            </p>
            <p className="mt-6 text-sm font-medium text-white">
              In{" "}
              <span className="underline decoration-amber-400 decoration-2 underline-offset-4">
                real time.
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
