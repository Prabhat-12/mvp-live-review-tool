import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

// __NETLIFY_BRANCH__ is a build-time define injected by vite.config.ts.
// In the test environment process.env.BRANCH is not set, so it resolves to "".
// Tests that check the deploy pill label will therefore see the appEnv fallback.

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

  it("renders two pills when VITE_APP_ENV=local", async () => {
    vi.stubEnv("VITE_APP_ENV", "local");
    vi.stubEnv("VITE_DB_ENV", "local");
    const { EnvBadge } = await import("./EnvBadge");
    render(<EnvBadge />);
    // Both pills fall back to "local" because __NETLIFY_BRANCH__ is "" in tests
    const pills = screen.getAllByText("local");
    expect(pills).toHaveLength(2);
  });

  it("renders two pills when VITE_APP_ENV=develop", async () => {
    vi.stubEnv("VITE_APP_ENV", "develop");
    vi.stubEnv("VITE_DB_ENV", "develop");
    const { EnvBadge } = await import("./EnvBadge");
    render(<EnvBadge />);
    const pills = screen.getAllByText("develop");
    expect(pills).toHaveLength(2);
  });

  it("renders two pills when VITE_APP_ENV=staging", async () => {
    vi.stubEnv("VITE_APP_ENV", "staging");
    vi.stubEnv("VITE_DB_ENV", "staging");
    const { EnvBadge } = await import("./EnvBadge");
    render(<EnvBadge />);
    const pills = screen.getAllByText("staging");
    expect(pills).toHaveLength(2);
  });

  it("renders two pills when VITE_APP_ENV=preview", async () => {
    vi.stubEnv("VITE_APP_ENV", "preview");
    vi.stubEnv("VITE_DB_ENV", "preview");
    const { EnvBadge } = await import("./EnvBadge");
    render(<EnvBadge />);
    const pills = screen.getAllByText("preview");
    expect(pills).toHaveLength(2);
  });

  it("DB pill shows VITE_DB_ENV independently of the deploy label", async () => {
    vi.stubEnv("VITE_APP_ENV", "branch");
    vi.stubEnv("VITE_DB_ENV", "preview");
    const { EnvBadge } = await import("./EnvBadge");
    render(<EnvBadge />);
    // Deploy pill falls back to appEnv ("branch"), DB pill shows VITE_DB_ENV ("preview")
    expect(screen.getByText("branch")).toBeInTheDocument();
    expect(screen.getByText("preview")).toBeInTheDocument();
  });

  it("DB pill falls back to appEnv when VITE_DB_ENV is not set", async () => {
    vi.stubEnv("VITE_APP_ENV", "develop");
    vi.stubEnv("VITE_DB_ENV", "");
    const { EnvBadge } = await import("./EnvBadge");
    render(<EnvBadge />);
    // Both pills show "develop" — deploy label from __NETLIFY_BRANCH__ fallback,
    // DB label from appEnv fallback
    const pills = screen.getAllByText("develop");
    expect(pills).toHaveLength(2);
  });

  it("deploy pill has a title attribute for the full branch name", async () => {
    vi.stubEnv("VITE_APP_ENV", "local");
    vi.stubEnv("VITE_DB_ENV", "local");
    const { EnvBadge } = await import("./EnvBadge");
    render(<EnvBadge />);
    expect(screen.getByTitle("Netlify deploy: local")).toBeInTheDocument();
    expect(screen.getByTitle("Database: local")).toBeInTheDocument();
  });
});
