import { useEffect } from "react";
import { Capacitor } from "@capacitor/core";
import { PushNotifications } from "@capacitor/push-notifications";
import { useServerFn } from "@tanstack/react-start";
import { registerPushTokenFn } from "@/lib/notifications.functions";

/** Only in-site paths are followed when a notification is tapped. */
export function notificationTarget(link: unknown, origin: string): string | null {
  if (typeof link !== "string" || link.trim() === "") return null;
  try {
    const url = new URL(link.trim(), origin);
    if (url.origin !== origin) return null;
    return url.pathname + url.search + url.hash;
  } catch {
    return null;
  }
}

export function usePushNotifications() {
  const registerToken = useServerFn(registerPushTokenFn);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    let cancelled = false;

    async function init() {
      try {
        // Listeners go first: the token can arrive as soon as register() runs.
        await PushNotifications.addListener("registration", async (token) => {
          if (!token.value) return;
          try {
            await registerToken({
              data: {
                token: token.value,
                platform: Capacitor.getPlatform(),
                language: navigator.language?.slice(0, 2) || "ar",
              },
            });
          } catch (e) {
            console.error("Failed to register push token", e);
          }
        });

        await PushNotifications.addListener("registrationError", (err) => {
          console.error("Push registration error", err);
        });

        await PushNotifications.addListener("pushNotificationActionPerformed", (action) => {
          const target = notificationTarget(
            action.notification.data?.["link"],
            window.location.origin,
          );
          if (target) window.location.assign(target);
        });

        if (cancelled) return;

        // Server messages are sent on this channel; Android drops them if it is missing.
        await PushNotifications.createChannel({
          id: "marketing",
          name: "العروض والإشعارات",
          description: "العروض والإشعارات",
          importance: 4,
          visibility: 1,
        });

        const perm = await PushNotifications.requestPermissions();
        if (perm.receive !== "granted") return;

        await PushNotifications.register();
      } catch (e) {
        console.error("Push notifications init failed", e);
      }
    }

    init();

    return () => {
      cancelled = true;
      PushNotifications.removeAllListeners().catch(() => {});
    };
  }, [registerToken]);
}
