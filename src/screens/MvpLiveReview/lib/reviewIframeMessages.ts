/**
 * postMessage protocol for iframe URL sync between Markd (parent, legacy source preserved for compatibility)
 * and embedded apps (child). Child apps post route changes; parent updates currentPageUrl.
 */

export const MESSAGE_SOURCE = "lpl-sop-mvp-review" as const;
export const MESSAGE_VERSION = 1 as const;
export const ROUTE_MESSAGE_TYPE = "route" as const;
export const PARENT_READY_TYPE = "parent-ready" as const;

export interface RouteMessage {
  source: typeof MESSAGE_SOURCE;
  v: typeof MESSAGE_VERSION;
  type: typeof ROUTE_MESSAGE_TYPE;
  url: string;
}

export interface ParentReadyMessage {
  source: typeof MESSAGE_SOURCE;
  v: typeof MESSAGE_VERSION;
  type: typeof PARENT_READY_TYPE;
}

const MAX_URL_LENGTH = 8192;

export function getTrustedOrigin(projectUrl: string): string | null {
  try {
    return new URL(projectUrl).origin;
  } catch {
    return null;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isRoutePayloadValid(data: unknown): data is RouteMessage {
  if (!isRecord(data)) return false;
  if (data.source !== MESSAGE_SOURCE) return false;
  if (data.v !== MESSAGE_VERSION) return false;
  if (data.type !== ROUTE_MESSAGE_TYPE) return false;
  if (typeof data.url !== "string") return false;
  if (data.url.length === 0 || data.url.length > MAX_URL_LENGTH) return false;
  try {
    new URL(data.url);
  } catch {
    return false;
  }
  return true;
}

export function parseRouteMessage(
  event: MessageEvent,
  trustedOrigin: string | null,
): string | null {
  if (!trustedOrigin) return null;
  if (event.origin !== trustedOrigin) return null;
  if (!isRoutePayloadValid(event.data)) return null;

  const reportedOrigin = getTrustedOrigin(event.data.url);
  if (reportedOrigin !== trustedOrigin) return null;

  return event.data.url;
}

export function createParentReadyMessage(): ParentReadyMessage {
  return {
    source: MESSAGE_SOURCE,
    v: MESSAGE_VERSION,
    type: PARENT_READY_TYPE,
  };
}

export function createRouteMessage(url: string): RouteMessage {
  return {
    source: MESSAGE_SOURCE,
    v: MESSAGE_VERSION,
    type: ROUTE_MESSAGE_TYPE,
    url,
  };
}
