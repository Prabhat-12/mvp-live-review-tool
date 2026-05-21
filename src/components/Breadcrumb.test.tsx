import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { Breadcrumb } from "./Breadcrumb";

const items = [
  { label: "Projects", path: "/" },
  { label: "Checkout flow" },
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
    expect(screen.getByText("Projects")).toBeInTheDocument();
    expect(screen.getByText("Checkout flow")).toBeInTheDocument();
  });

  it("last item renders as a plain span with no click handler", () => {
    renderBreadcrumb();
    const lastItem = screen.getByText("Checkout flow");
    expect(lastItem.tagName).toBe("SPAN");
  });

  it("items with a path render as clickable buttons", () => {
    renderBreadcrumb();
    const linkItem = screen.getByText("Projects");
    expect(linkItem.tagName).toBe("BUTTON");
  });
});
