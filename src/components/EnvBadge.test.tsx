import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

describe("EnvBadge", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("renders nothing when VITE_APP_ENV is not set", async () => {
    vi.stubEnv("VITE_APP_ENV", "");
    const { EnvBadge } = await import("./EnvBadge");
    const { container } = render(<EnvBadge />);
    expect(container.firstChild).toBeNull();
  });

  it("renders nothing when VITE_APP_ENV=production", async () => {
    vi.stubEnv("VITE_APP_ENV", "production");
    const { EnvBadge } = await import("./EnvBadge");
    const { container } = render(<EnvBadge />);
    expect(container.firstChild).toBeNull();
  });

  it("renders Local DB badge when VITE_APP_ENV=local", async () => {
    vi.stubEnv("VITE_APP_ENV", "local");
    const { EnvBadge } = await import("./EnvBadge");
    render(<EnvBadge />);
    expect(screen.getByText("Local DB")).toBeInTheDocument();
  });

  it("renders Preview DB badge when VITE_APP_ENV=preview", async () => {
    vi.stubEnv("VITE_APP_ENV", "preview");
    const { EnvBadge } = await import("./EnvBadge");
    render(<EnvBadge />);
    expect(screen.getByText("Preview DB")).toBeInTheDocument();
  });
});
