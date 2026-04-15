import { describe, expect, it } from "vitest";
import { toolsRegistry } from "./toolsRegistry";

describe("toolsRegistry", () => {
  it("every entry has required fields", () => {
    toolsRegistry.forEach((tool) => {
      expect(tool.id).toBeTruthy();
      expect(tool.label).toBeTruthy();
      expect(tool.description).toBeTruthy();
      expect(["active", "in-development", "coming-soon"]).toContain(tool.status);
    });
  });

  it("active tools all have paths starting with /", () => {
    const activeTools = toolsRegistry.filter((t) => t.status === "active");
    activeTools.forEach((tool) => {
      expect(tool.path).toMatch(/^\//);
    });
  });

  it("exactly 2 active tools exist", () => {
    const activeTools = toolsRegistry.filter((t) => t.status === "active");
    expect(activeTools).toHaveLength(2);
  });

  it("in-development tools all have an owner field", () => {
    const devTools = toolsRegistry.filter((t) => t.status === "in-development");
    devTools.forEach((tool) => {
      expect(tool.owner).toBeDefined();
      expect(typeof tool.owner).toBe("string");
    });
  });
});
