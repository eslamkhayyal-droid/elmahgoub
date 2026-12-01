import { createServerFn } from "@tanstack/react-start";
import { checkAppDownload } from "./app-download.server";

export const getAppDownloadStatusFn = createServerFn({ method: "GET" }).handler(async () =>
  checkAppDownload(),
);
