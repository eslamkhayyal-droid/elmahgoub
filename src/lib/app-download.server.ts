/**
 * Android app download: the GitHub Actions build re-uploads the newest APK to
 * one fixed release tag, so this address never changes between versions.
 */
// "owner/repo" of the public GitHub repository that builds the app.
export const APP_GITHUB_REPO: string = "eslamkhayyal-droid/elmahgoub";
export const APP_RELEASE_TAG = "app-latest";
export const APP_ASSET_NAME = "elmahgoub-dairy.apk";
export const APP_DOWNLOAD_FILENAME = "المحجوب لمنتجات الألبان.apk";

const REPO_PATTERN = /^[\w.-]+\/[\w.-]+$/;

/** Newest first: the fixed release the workflows overwrite, then GitHub's latest release. */
export function appApkUrls(): string[] {
  if (!REPO_PATTERN.test(APP_GITHUB_REPO)) return [];
  const base = `https://github.com/${APP_GITHUB_REPO}/releases`;
  return [
    `${base}/download/${APP_RELEASE_TAG}/${APP_ASSET_NAME}`,
    `${base}/latest/download/app-release.apk`,
    `${base}/latest/download/app-debug.apk`,
  ];
}

/** Opens the first APK address that answers; the caller owns the body. */
export async function openAppApk(init?: RequestInit): Promise<Response | null> {
  for (const url of appApkUrls()) {
    try {
      const res = await fetch(url, init);
      if (res.ok && res.body) return res;
      await res.body?.cancel();
    } catch {
      // try the next address
    }
  }
  return null;
}

export type AppDownloadStatus = { available: boolean; sizeBytes: number | null };

export async function checkAppDownload(): Promise<AppDownloadStatus> {
  const res = await openAppApk({ headers: { Range: "bytes=0-0" } });
  if (!res) return { available: false, sizeBytes: null };
  await res.body?.cancel();
  const total = Number(res.headers.get("content-range")?.split("/")[1]);
  return { available: true, sizeBytes: Number.isFinite(total) && total > 0 ? total : null };
}
