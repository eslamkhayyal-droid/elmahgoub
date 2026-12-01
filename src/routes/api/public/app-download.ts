import { createFileRoute } from "@tanstack/react-router";
import { APP_DOWNLOAD_FILENAME, openAppApk } from "@/lib/app-download.server";

/**
 * Streams the newest Android APK from the fixed GitHub release so the file
 * saves under the Arabic brand name. Public by design: the APK is the same
 * file anyone can install.
 */
export const Route = createFileRoute("/api/public/app-download")({
  server: {
    handlers: {
      GET: async () => {
        const upstream = await openAppApk();
        if (!upstream?.body) {
          return new Response("التطبيق غير متاح للتحميل حاليًا.", {
            status: 404,
            headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
          });
        }
        const headers = new Headers({
          "Content-Type": "application/vnd.android.package-archive",
          "Content-Disposition": `attachment; filename="elmahgoub-dairy.apk"; filename*=UTF-8''${encodeURIComponent(APP_DOWNLOAD_FILENAME)}`,
          "Cache-Control": "no-store",
        });
        const length = upstream.headers.get("content-length");
        if (length) headers.set("Content-Length", length);
        return new Response(upstream.body, { status: 200, headers });
      },
    },
  },
});
