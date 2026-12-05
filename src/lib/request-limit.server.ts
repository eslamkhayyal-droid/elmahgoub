import { getRequest } from "@tanstack/react-start/server";

export async function enforceRequestLimit(scope: string, limit: number, seconds: number, identity?: string) {
  const request = getRequest();
  // Hosting supplies this header. Never trust client-chosen X-Forwarded-For.
  // If the host omits the trusted address, use a conservative shared bucket.
  const network = request.headers.get("cf-connecting-ip") ?? "shared-network";
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${scope}:${identity ?? network}`));
  const subject = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2,"0")).join("");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.rpc("consume_request_limit", { p_subject: subject, p_limit: limit, p_seconds: seconds });
  if (error || !data || typeof data !== "object" || Array.isArray(data)) {
    throw new Response("تعذّر تنفيذ الطلب الآن", { status: 503 });
  }
  if (data["allowed"] !== true) {
    const retry = typeof data["retry_after"] === "number" ? data["retry_after"] : seconds;
    throw new Response("طلبات كثيرة؛ حاول بعد قليل", { status: 429, headers: { "Retry-After": String(retry), "Cache-Control": "no-store" } });
  }
}