import { describe, expect, it } from "vitest";
import {
  createParentReadyMessage,
  createRouteMessage,
  getTrustedOrigin,
  isRoutePayloadValid,
  MESSAGE_SOURCE,
  MESSAGE_VERSION,
  PARENT_READY_TYPE,
  parseRouteMessage,
  ROUTE_MESSAGE_TYPE,
} from "./reviewIframeMessages";

describe("reviewIframeMessages", () => {
  describe("getTrustedOrigin", () => {
    it("extracts origin from valid URL", () => {
      expect(getTrustedOrigin("https://example.com/path")).toBe(
        "https://example.com",
      );
      expect(getTrustedOrigin("http://localhost:3000/app")).toBe(
        "http://localhost:3000",
      );
    });

    it("returns null for invalid URL", () => {
      expect(getTrustedOrigin("not-a-url")).toBe(null);
      expect(getTrustedOrigin("")).toBe(null);
    });
  });

  describe("isRoutePayloadValid", () => {
    const validPayload = {
      source: MESSAGE_SOURCE,
      v: MESSAGE_VERSION,
      type: ROUTE_MESSAGE_TYPE,
      url: "https://example.com/page",
    };

    it("accepts valid payload", () => {
      expect(isRoutePayloadValid(validPayload)).toBe(true);
    });

    it("rejects wrong source", () => {
      expect(
        isRoutePayloadValid({ ...validPayload, source: "other-source" }),
      ).toBe(false);
    });

    it("rejects wrong version", () => {
      expect(isRoutePayloadValid({ ...validPayload, v: 2 })).toBe(false);
      expect(isRoutePayloadValid({ ...validPayload, v: "1" })).toBe(false);
    });

    it("rejects wrong type", () => {
      expect(isRoutePayloadValid({ ...validPayload, type: "other" })).toBe(
        false,
      );
    });

    it("rejects invalid URL", () => {
      expect(isRoutePayloadValid({ ...validPayload, url: "not-a-url" })).toBe(
        false,
      );
      expect(isRoutePayloadValid({ ...validPayload, url: "" })).toBe(false);
      expect(isRoutePayloadValid({ ...validPayload, url: 123 })).toBe(false);
    });

    it("rejects non-object payloads", () => {
      expect(isRoutePayloadValid(null)).toBe(false);
      expect(isRoutePayloadValid(undefined)).toBe(false);
      expect(isRoutePayloadValid("string")).toBe(false);
      expect(isRoutePayloadValid(123)).toBe(false);
      expect(isRoutePayloadValid([])).toBe(false);
    });

    it("rejects URL exceeding max length", () => {
      const longUrl = `https://example.com/${"a".repeat(9000)}`;
      expect(isRoutePayloadValid({ ...validPayload, url: longUrl })).toBe(
        false,
      );
    });
  });

  describe("parseRouteMessage", () => {
    const trustedOrigin = "https://example.com";
    const validPayload = {
      source: MESSAGE_SOURCE,
      v: MESSAGE_VERSION,
      type: ROUTE_MESSAGE_TYPE,
      url: "https://example.com/dashboard",
    };

    function createMockEvent(
      origin: string,
      data: unknown,
    ): MessageEvent {
      return { origin, data } as MessageEvent;
    }

    it("parses valid message from trusted origin", () => {
      const event = createMockEvent(trustedOrigin, validPayload);
      expect(parseRouteMessage(event, trustedOrigin)).toBe(
        "https://example.com/dashboard",
      );
    });

    it("returns null for untrusted origin", () => {
      const event = createMockEvent("https://evil.com", validPayload);
      expect(parseRouteMessage(event, trustedOrigin)).toBe(null);
    });

    it("returns null for null trusted origin", () => {
      const event = createMockEvent(trustedOrigin, validPayload);
      expect(parseRouteMessage(event, null)).toBe(null);
    });

    it("returns null for invalid payload", () => {
      const event = createMockEvent(trustedOrigin, { invalid: "payload" });
      expect(parseRouteMessage(event, trustedOrigin)).toBe(null);
    });

    it("rejects URL with different origin than event origin", () => {
      const spoofedPayload = {
        ...validPayload,
        url: "https://other-site.com/steal",
      };
      const event = createMockEvent(trustedOrigin, spoofedPayload);
      expect(parseRouteMessage(event, trustedOrigin)).toBe(null);
    });
  });

  describe("createParentReadyMessage", () => {
    it("creates correctly shaped message", () => {
      const msg = createParentReadyMessage();
      expect(msg.source).toBe(MESSAGE_SOURCE);
      expect(msg.v).toBe(MESSAGE_VERSION);
      expect(msg.type).toBe(PARENT_READY_TYPE);
    });
  });

  describe("createRouteMessage", () => {
    it("creates correctly shaped message", () => {
      const url = "https://example.com/page";
      const msg = createRouteMessage(url);
      expect(msg.source).toBe(MESSAGE_SOURCE);
      expect(msg.v).toBe(MESSAGE_VERSION);
      expect(msg.type).toBe(ROUTE_MESSAGE_TYPE);
      expect(msg.url).toBe(url);
    });
  });
});
