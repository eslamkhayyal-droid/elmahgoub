import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";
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

function createPublicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) {
          h.delete("Authorization");
        }
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

/* ------------------------------------------------------------------ */
/* Register/update a push token from the Android app                  */
/* ------------------------------------------------------------------ */
export const registerPushTokenFn = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => tokenSchema.parse(data))
  .handler(async ({ data }) => {
    const supabase = createPublicClient();

    const { error } = await supabase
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
  .inputValidator((data: unknown) => sendSchema.parse(data))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    const { data: isAdmin } = await supabase.rpc("has_role", {
      _user_id: userId,
      _role: "admin",
    });
    if (!isAdmin) throw new Error("Forbidden");

    const serviceAccountJson = process.env["FIREBASE_SERVICE_ACCOUNT_JSON"];
    if (!serviceAccountJson) {
      throw new Error("Firebase service account is not configured");
    }

    let serviceAccount: {
      project_id: string;
      client_email: string;
      private_key: string;
    };
    try {
      serviceAccount = JSON.parse(serviceAccountJson);
    } catch {
      throw new Error("Invalid Firebase service account JSON");
    }

    const { data: tokens, error: tokensError } = await supabase
      .from("push_tokens")
      .select("token");
    if (tokensError) throw new Error(tokensError.message);

    const accessToken = await getGoogleAccessToken(serviceAccount);

    let sent = 0;
    let failed = 0;

    for (const row of tokens ?? []) {
      const ok = await sendFcmMessage({
        accessToken,
        projectId: serviceAccount.project_id,
        token: row.token,
        title: data.title,
        body: data.body,
        link: data.link,
      });
      if (ok) {
        sent++;
      } else {
        failed++;
      }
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
/* FCM helpers                                                          */
/* ------------------------------------------------------------------ */

async function getGoogleAccessToken(serviceAccount: {
  client_email: string;
  private_key: string;
}) {
  const now = Math.floor(Date.now() / 1000);
  const claim = {
    iss: serviceAccount.client_email,
    sub: serviceAccount.client_email,
    scope: "https://www.googleapis.com/auth/firebase.messaging",
    aud: "https://oauth2.googleapis.com/token",
    iat: now,
    exp: now + 3600,
  };

  const header = { alg: "RS256", typ: "JWT" };
  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  const encodedClaim = base64UrlEncode(JSON.stringify(claim));
  const signingInput = `${encodedHeader}.${encodedClaim}`;

  const privateKey = await importRsaPrivateKey(serviceAccount.private_key);
  const signature = await crypto.subtle.sign(
    { name: "RSASSA-PKCS1-v1_5" },
    privateKey,
    new TextEncoder().encode(signingInput),
  );

  const jwt = `${signingInput}.${base64UrlEncode(String.fromCharCode(...new Uint8Array(signature)))}`;

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: jwt,
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Google OAuth error: ${res.status} ${text}`);
  }

  const json = (await res.json()) as { access_token: string };
  return json.access_token;
}

async function sendFcmMessage({
  accessToken,
  projectId,
  token,
  title,
  body,
  link,
}: {
  accessToken: string;
  projectId: string;
  token: string;
  title: string;
  body: string;
  link?: string;
}) {
  const payload: Record<string, unknown> = {
    message: {
      token,
      notification: { title, body },
      android: {
        priority: "high",
        notification: {
          sound: "default",
          channel_id: "marketing",
        },
      },
    },
  };

  if (link) {
    (payload.message as Record<string, unknown>).data = { link };
    (payload.message as Record<string, unknown>).android = {
      ...(payload.message as Record<string, unknown>).android,
      notification: {
        ...((payload.message as Record<string, unknown>).android as Record<string, unknown>)
          .notification,
        click_action: link,
      },
    };
  }

  const res = await fetch(
    `https://fcm.googleapis.com/v1/projects/${projectId}/messages:send`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    },
  );

  return res.ok;
}

function base64UrlEncode(input: string) {
  return btoa(input)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

async function importRsaPrivateKey(pem: string) {
  const pemHeader = "-----BEGIN PRIVATE KEY-----";
  const pemFooter = "-----END PRIVATE KEY-----";
  const pemContents = pem
    .replace(pemHeader, "")
    .replace(pemFooter, "")
    .replace(/\s/g, "");
  const binaryDer = Uint8Array.from(atob(pemContents), (c) => c.charCodeAt(0));

  return crypto.subtle.importKey(
    "pkcs8",
    binaryDer.buffer,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"],
  );
}
