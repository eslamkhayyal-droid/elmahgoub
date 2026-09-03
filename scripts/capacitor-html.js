import { readdirSync, writeFileSync } from "node:fs";

const assetsDir = "dist/client/assets";

function findAsset(pattern) {
  const files = readdirSync(assetsDir);
  const regex = new RegExp(`^${pattern}-.*`);
  const match = files.find((f) => regex.test(f));

  if (!match) {
    throw new Error(`Asset not found for pattern: "${pattern}"`);
  }

  return `assets/${match}`;
}

const mainJs = findAsset("index");
const stylesCss = findAsset("styles");

const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="author" content="المحجوب لمنتجات الألبان" />
  <link rel="stylesheet" href="${stylesCss}" />
</head>
<body>
  <script type="module" src="${mainJs}"></script>
</body>
</html>`;

writeFileSync("dist/client/index.html", html);

console.log("Generated dist/client/index.html");
console.log("main:", mainJs);
console.log("css:", stylesCss);
