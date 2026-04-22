import type { ReactNode } from "react";

export function AuthPageLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen">
      {/* Left panel — form */}
      <div className="flex w-full flex-col justify-between bg-white px-6 py-8 sm:w-[48%] sm:px-12 sm:py-10">
        <div className="mx-auto w-full max-w-sm">
          <div className="mb-8 flex justify-start">
            <img
              src="/LPL Black logo.png"
              alt="LPL Logo"
              className="h-26 w-26 object-contain"
            />
          </div>
          {children}
        </div>
      </div>

      {/* Right panel — branding */}
      <div className="relative hidden min-h-screen flex-1 overflow-hidden bg-slate-950 sm:flex sm:items-center sm:justify-center">
        <img
          src="/auth-space-station.jpg"
          alt="Space Station Operations Center"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-8 pb-12 text-white">
          <h2 className="text-xl font-medium tracking-tight sm:text-3xl">
            SpaceStation (LPL Ops Portal)
          </h2>
          <p className="mt-2 max-w-md text-sm font-normal text-slate-300 sm:text-base">
            Internal operations hub for the LPL team.
          </p>
        </div>
      </div>
    </div>
  );
}
