import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const tokenSchema = z.object({
  token: z.string().min(1),
  platform: z.string().default("android"),
  language: z.string().default("ar"),
});

const sendSchema = z.object({
  title: z.string().min(1).max(200),
  body: z.string().min(1).max(500),
  link: z.string().max(500).optional(),
});

/* ------------------------------------------------------------------ */
/* Register/update a push token from the Android app                  */
/* ------------------------------------------------------------------ */
export const registerPushTokenFn = createServerFn({ method: "POST" })
  .validator((data: unknown) => tokenSchema.parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { error } = await supabaseAdmin
      .from("push_tokens")
      .upsert(
        {
          token: data.token,
          platform: data.platform,
          language: data.language,
          last_seen_at: new Date().toISOString(),
        },
        { onConflict: "token" },
      );

    if (error) throw new Error(error.message);
    return { ok: true };
  });

/* ------------------------------------------------------------------ */
/* Send a marketing notification to all stored tokens                   */
/* ------------------------------------------------------------------ */
export const sendNotificationFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: unknown) => sendSchema.parse(data))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    const { data: isAdmin } = await supabase.rpc("has_role", {
      _user_id: userId,
      _role: "admin",
    });
    if (!isAdmin) throw new Error("Forbidden");

    const lovableKey = process.env["LOVABLE_API_KEY"];
    const connectionKey = process.env["FIREBASE_MESSAGING_API_KEY"];
    if (!lovableKey || !connectionKey) {
      throw new Error("خدمة الإشعارات (Firebase) غير مربوطة بعد");
    }

    const { data: tokens, error: tokensError } = await supabase
      .from("push_tokens")
      .select("token");
    if (tokensError) throw new Error(tokensError.message);

    let sent = 0;
    let failed = 0;
    const stale: string[] = [];

    for (const row of tokens ?? []) {
      const result = await sendFcmMessage({
        lovableKey,
        connectionKey,
        token: row.token,
        title: data.title,
        body: data.body,
        link: data.link,
      });
      if (result === "sent") {
        sent++;
      } else {
        failed++;
        if (result === "stale") stale.push(row.token);
      }
    }

    // Devices that uninstalled the app: stop sending to them.
    if (stale.length > 0) {
      await supabase.from("push_tokens").delete().in("token", stale);
    }

    const { error: logError } = await supabase.from("notification_logs").insert({
      title: data.title,
      body: data.body,
      link: data.link ?? null,
      sent_count: sent,
      failed_count: failed,
      sent_by: userId,
    });
    if (logError) throw new Error(logError.message);

    return { sent, failed };
  });

/* ------------------------------------------------------------------ */
/* List notification history                                          */
/* ------------------------------------------------------------------ */
export const listNotificationLogsFn = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const { data: isAdmin } = await supabase.rpc("has_role", {
      _user_id: userId,
      _role: "admin",
    });
    if (!isAdmin) throw new Error("Forbidden");

    const { data, error } = await supabase
      .from("notification_logs")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);
    return data ?? [];
  });

/* ------------------------------------------------------------------ */
/* FCM helper (through the Firebase Cloud Messaging connection)        */
/* ------------------------------------------------------------------ */

const FCM_GATEWAY_URL = "https://connector-gateway.lovable.dev/firebase_messaging";

async function sendFcmMessage({
  lovableKey,
  connectionKey,
  token,
  title,
  body,
  link,
}: {
  lovableKey: string;
  connectionKey: string;
  token: string;
  title: string;
  body: string;
  link?: string | undefined;
}): Promise<"sent" | "stale" | "failed"> {
  const message: {
    token: string;
    notification: { title: string; body: string };
    data?: { link: string };
    android: { priority: "high"; notification: { sound: "default"; channel_id: "marketing" } };
  } = {
    token,
    notification: { title, body },
    android: {
      priority: "high",
      notification: { sound: "default", channel_id: "marketing" },
    },
  };
  // The app reads data.link when the notification is tapped.
  if (link) message.data = { link };

  const res = await fetch(`${FCM_GATEWAY_URL}/v1/projects/_/messages:send`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${lovableKey}`,
      "X-Connection-Api-Key": connectionKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ message }),
  });

  if (res.ok) return "sent";
  const errorBody = await res.text();
  console.error(`FCM send failed [${res.status}]: ${errorBody}`);
  // 401/403 mean the connection itself is broken, not this device.
  if (res.status === 404 || (res.status === 400 && errorBody.includes("INVALID_ARGUMENT"))) {
    return "stale";
  }
  return "failed";
}
