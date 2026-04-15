import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { Breadcrumb } from "./Breadcrumb";

const items = [
  { label: "System Tools", path: "/system-tools" },
  { label: "Status Update Tool" },
];

function renderBreadcrumb() {
  return render(
    <MemoryRouter>
      <Breadcrumb items={items} />
    </MemoryRouter>
  );
}

describe("Breadcrumb", () => {
  it("renders all breadcrumb items", () => {
    renderBreadcrumb();
    expect(screen.getByText("System Tools")).toBeInTheDocument();
    expect(screen.getByText("Status Update Tool")).toBeInTheDocument();
  });

  it("last item renders as a plain span with no click handler", () => {
    renderBreadcrumb();
    const lastItem = screen.getByText("Status Update Tool");
    expect(lastItem.tagName).toBe("SPAN");
  });

  it("items with a path render as clickable buttons", () => {
    renderBreadcrumb();
    const linkItem = screen.getByText("System Tools");
    expect(linkItem.tagName).toBe("BUTTON");
  });
});
