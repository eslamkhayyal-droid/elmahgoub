import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";
import { securityHeaders } from "./lib/security-headers";

type ServerEntry = {
  fetch: (request: Request, options?: { context: { nonce: string } }) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

export default {
  async fetch(request: Request, _env: unknown, _ctx: unknown) {
    const nonce = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(18))));
    const headers = securityHeaders(nonce, process.env["NODE_ENV"] === "production");
    const secure = (response: Response) => {
      const result = new Response(response.body, response);
      for (const [key,value] of Object.entries(headers)) result.headers.set(key,value);
      return result;
    };
    try {
      const path = new URL(request.url).pathname;
      if (/(^|\/)\.(env|git)(\/|\.|$)/i.test(path)) return secure(new Response("Not found", { status: 404 }));
      if (Number(request.headers.get("content-length")) > 8 * 1024 * 1024) return secure(new Response("الملف أكبر من الحجم المسموح", { status: 413 }));
      const handler = await getServerEntry();
      const requestHeaders = new Headers(request.headers);
      requestHeaders.set("x-internal-csp-nonce", nonce);
      const response = await handler.fetch(new Request(request, { headers: requestHeaders }), { context: { nonce } });
      return secure(await normalizeCatastrophicSsrResponse(response));
    } catch (error) {
      console.error(error);
      return secure(new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      }));
    }
  },
};
