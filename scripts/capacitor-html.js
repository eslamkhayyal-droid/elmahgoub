import { readdirSync, readFileSync, writeFileSync } from "fs";
import { join } from "path";

const assetsDir = "dist/client/assets";

function findAsset(pattern) {
  const files = readdirSync(assetsDir);
  const regex = new RegExp(`^${pattern}-[a-zA-Z0-9]+\\.(js|css)$`);
  const match = files.find((f) => regex.test(f));
  if (!match) throw new Error(`Asset not found for pattern: ${pattern}`);
  return `/assets/${match}`;
}

const mainJs = findAsset("index");
const stylesCss = findAsset("styles");

const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="author" content="المحجوب لمنتجات الألبان" />
    <title>المحجوب لمنتجات الألبان</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />
    <link rel="stylesheet" href="${stylesCss}" />
    <link rel="icon" type="image/png" href="/favicon.png" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
    <link rel="manifest" href="/manifest.webmanifest" />
  </head>
  <body>
    <script type="module" src="${mainJs}"></script>
  </body>
</html>
`;

writeFileSync("dist/client/index.html", html);
console.log("Generated dist/client/index.html");
console.log("  main:", mainJs);
console.log("  css:", stylesCss);
