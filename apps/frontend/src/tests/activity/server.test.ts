import { afterEach, describe, expect, it, mock, spyOn } from "bun:test";

import type { Contributions, LatestActivity } from "#lib/api.ts";

// The route reads its binding from cloudflare:workers, which only exists in the
// Workers runtime. Stand in a module whose BACKEND each test sets.
type Backend = { fetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response> };
const env: { BACKEND?: Backend } = {};
mock.module("cloudflare:workers", () => ({ env }));

const { load } = await import("../../routes/activity/+page.server.ts");

const body: { log: LatestActivity[]; contributions: Contributions } = {
  log: [
    {
      type: "pr-merged",
      private: true,
      repo: null,
      message: null,
      url: null,
      timestamp: "2026-03-30T12:00:00Z",
    },
  ],
  contributions: { publicCount: 3, privateCount: 5, days: 7 },
};

const respondingWith = (response: () => Response): Backend => ({ fetch: async () => response() });

// load only reads isDataRequest: true for __data.json (a navigation inside the
// running app), false for the HTML of a full page load.
const run = (isDataRequest: boolean) => load({ isDataRequest } as Parameters<typeof load>[0]);

afterEach(() => {
  delete env.BACKEND;
});

describe("/activity load", () => {
  it("awaits the log on a full page load, so it is in the SSR HTML", async () => {
    env.BACKEND = respondingWith(() => Response.json(body));
    const { activity } = await run(false);
    expect(activity).toEqual(body);
  });

  it("returns the log as a promise on a data request, so it streams", async () => {
    env.BACKEND = respondingWith(() => Response.json(body));
    const { activity } = await run(true);
    expect(activity).toBeInstanceOf(Promise);
    expect(await activity).toEqual(body);
  });

  it("returns the page's static data without waiting for the backend", async () => {
    // A backend that never answers must not hold up the shell on a data request.
    env.BACKEND = { fetch: () => new Promise<Response>(() => {}) };
    const { description, structuredData } = await run(true);
    expect(description).toBeString();
    expect(structuredData).toBeArray();
  });

  for (const isDataRequest of [false, true]) {
    const path = isDataRequest ? "data request" : "full page load";

    it(`resolves to null when the backend throws (${path})`, async () => {
      const logged = spyOn(console, "error").mockImplementation(() => {});
      env.BACKEND = {
        fetch: async () => {
          throw new Error("binding unreachable");
        },
      };
      const { activity } = await run(isDataRequest);
      // Resolves rather than rejects: a rejected streamed promise can crash the server.
      expect(await activity).toBeNull();
      expect(logged).toHaveBeenCalledTimes(1);
      logged.mockRestore();
    });

    it(`resolves to null when the backend answers with an error (${path})`, async () => {
      env.BACKEND = respondingWith(() =>
        Response.json({ error: "github_unavailable" }, { status: 502 }),
      );
      const { activity } = await run(isDataRequest);
      expect(await activity).toBeNull();
    });

    it(`resolves to null without a backend binding (${path})`, async () => {
      const { activity } = await run(isDataRequest);
      expect(await activity).toBeNull();
    });
  }
});
