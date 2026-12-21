import type { Handle } from "@sveltejs/kit/hooks";

import { ifNoneMatchHits, weakEtag } from "#lib/helpers/etag.ts";

export const handle: Handle = async ({ event, resolve }) => {
  const response = await resolve(event, {
    preload: ({ type, path }) =>
      type === "css" || type === "font" || (type === "js" && path.includes("/entry/")),
  });

  // Add an ETag to SSR HTML responses and return 304 when If-None-Match matches.
  // This buffers the whole body, so keep it to text/html: /activity streams its
  // data responses (text/sveltekit-data), which must pass through untouched.
  if (
    event.request.method === "GET" &&
    response.status === 200 &&
    response.headers.get("content-type")?.startsWith("text/html")
  ) {
    const body = await response.arrayBuffer();
    const etag = await weakEtag(body);
    const headers = new Headers(response.headers);
    headers.set("etag", etag);
    if (!headers.has("cache-control")) {
      headers.set("cache-control", "no-cache");
    }

    if (ifNoneMatchHits(event.request.headers.get("if-none-match"), etag)) {
      return new Response(null, { status: 304, headers });
    }
    return new Response(body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  }

  return response;
};
