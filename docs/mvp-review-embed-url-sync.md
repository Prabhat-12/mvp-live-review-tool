# MVP Live Review — Iframe URL Sync Protocol

When an app is embedded in the MVP Live Review tool, the portal cannot read the iframe's URL due to cross-origin restrictions. This document describes a simple **postMessage** protocol that lets your app report route changes to the portal so pins and comments are automatically tagged to the correct page.

## Quick Start (React Router v6)

Add this snippet to your root layout or `App.tsx`:

```tsx
import { useEffect } from "react";
import { useLocation } from "react-router-dom";

function ReviewUrlBridge() {
  const location = useLocation();

  const postRoute = () => {
    if (window.parent === window) return;
    window.parent.postMessage(
      {
        source: "lpl-sop-mvp-review",
        v: 1,
        type: "route",
        url: window.location.href,
      },
      "*", // or specify the portal origin for tighter security
    );
  };

  useEffect(() => {
    postRoute();
  }, [location]);

  useEffect(() => {
    // Parent sends `parent-ready` when iframe load is complete.
    const onMessage = (event) => {
      if (!event?.data || typeof event.data !== "object") return;
      if (event.data.source !== "lpl-sop-mvp-review") return;
      if (event.data.v !== 1) return;
      if (event.data.type !== "parent-ready") return;
      postRoute();
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  return null;
}

// Use it in your App:
// <BrowserRouter>
//   <ReviewUrlBridge />
//   <Routes>...</Routes>
// </BrowserRouter>
```

That's it. The portal will update the URL field automatically whenever the route changes and after each iframe reload.

## Message Contract

| Field    | Type     | Value                                         |
| -------- | -------- | --------------------------------------------- |
| `source` | `string` | `"lpl-sop-mvp-review"` (fixed identifier)     |
| `v`      | `number` | `1` (protocol version)                        |
| `type`   | `string` | `"route"` for URL updates                     |
| `url`    | `string` | Full absolute URL (`window.location.href`)    |

Parent to child handshake:

| Field    | Type     | Value                                         |
| -------- | -------- | --------------------------------------------- |
| `source` | `string` | `"lpl-sop-mvp-review"`                        |
| `v`      | `number` | `1`                                           |
| `type`   | `string` | `"parent-ready"`                              |

**Example payload:**

```json
{
  "source": "lpl-sop-mvp-review",
  "v": 1,
  "type": "route",
  "url": "https://yourapp.example/dashboard?tab=overview"
}
```

## Framework Examples

### Next.js (App Router)

Create `app/components/ReviewUrlBridge.tsx`:

```tsx
"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect } from "react";

export function ReviewUrlBridge() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (window.parent === window) return;

    window.parent.postMessage(
      {
        source: "lpl-sop-mvp-review",
        v: 1,
        type: "route",
        url: window.location.href,
      },
      "*",
    );
  }, [pathname, searchParams]);

  return null;
}
```

Add it to your root layout:

```tsx
// app/layout.tsx
import { ReviewUrlBridge } from "./components/ReviewUrlBridge";

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <ReviewUrlBridge />
        {children}
      </body>
    </html>
  );
}
```

### Plain JavaScript (history.pushState)

For apps that use raw `history.pushState` or `history.replaceState`:

```js
(function () {
  if (window.parent === window) return;

  function sendUrl() {
    window.parent.postMessage(
      {
        source: "lpl-sop-mvp-review",
        v: 1,
        type: "route",
        url: window.location.href,
      },
      "*",
    );
  }

  // Patch pushState/replaceState
  const origPush = history.pushState;
  const origReplace = history.replaceState;

  history.pushState = function (...args) {
    origPush.apply(this, args);
    sendUrl();
  };

  history.replaceState = function (...args) {
    origReplace.apply(this, args);
    sendUrl();
  };

  // Handle back/forward
  window.addEventListener("popstate", sendUrl);

  // Initial URL on load
  sendUrl();
})();
```

### Vue Router

```ts
// In your router setup or App.vue
import { watch } from "vue";
import { useRoute } from "vue-router";

const route = useRoute();

watch(
  () => route.fullPath,
  () => {
    if (window.parent === window) return;
    window.parent.postMessage(
      {
        source: "lpl-sop-mvp-review",
        v: 1,
        type: "route",
        url: window.location.href,
      },
      "*",
    );
  },
  { immediate: true },
);
```

## Security Notes

### Target Origin

The examples use `"*"` as the target origin for simplicity. For production, you can specify the portal origin:

```ts
window.parent.postMessage(payload, "https://your-sop-portal.example");
```

This prevents other sites from receiving the message if they happen to iframe your app.

### Portal-Side Validation

The portal validates:

1. **Origin check:** The message's `event.origin` must match the project URL's origin.
2. **Payload shape:** Must have correct `source`, `v`, and `type` fields.
3. **URL origin:** The URL in the payload must have the same origin as `event.origin` (prevents spoofing).

## Troubleshooting

### URL not updating

1. **Check if embedded:** The bridge only posts when `window.parent !== window`. Open DevTools and verify `window.parent` is different.
2. **Check console errors:** Cross-origin errors may appear if the portal blocks the message (unlikely with correct origin).
3. **Verify payload shape:** Use DevTools → Application → postMessage to inspect sent messages.

### Pins still showing from wrong page

1. **Existing comments:** Comments created before integration have the old URL. The portal shows pins tagged to the current URL only.
2. **URL mismatch:** Ensure `window.location.href` matches what you expect (check trailing slashes, query params, etc.).

### Portal shows "Manual" instead of "Live"

The portal resets to "manual" when you edit the URL field by hand. Navigate in the embedded app or reload the iframe so your bridge sends a new message and restores "Live" status.

## Protocol Versioning

The `v` field allows future changes without breaking existing integrations:

- **v1:** Current version, supports `route` messages only.
- Future versions may add `ping`, `ready`, or other message types.

The portal ignores messages with unsupported versions.
