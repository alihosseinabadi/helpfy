/* Build a single self-contained HTML file from index.html.
   Usage: node build-single.js   ->  dist/index.html
   All local CSS/JS is inlined, local images become data URIs.
   External (fonts, telegram) stay as remote links. */
const fs = require("fs");
const path = require("path");

const root = __dirname;
const outDir = path.join(root, "dist");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
let inlined = 0;
const missing = [];

function readLocal(file) {
  const p = path.join(root, file);
  if (!fs.existsSync(p)) { missing.push(file); return null; }
  return fs.readFileSync(p, "utf8");
}

// <link rel="stylesheet" href="file.css?v=1" />
let out = html.replace(/<link\s+rel="stylesheet"\s+href="(?!https?:|data:)([^"?]+)(\?[^"]*)?"\s*\/?>/g, (m, file) => {
  const css = readLocal(file);
  if (css == null) return m;
  inlined++;
  return `<style data-src="${file}">\n${css}\n</style>`;
});

// <script src="file.js?v=1"></script>
out = out.replace(/<script\s+src="(?!https?:)([^"?]+)(\?[^"]*)?"\s*><\/script>/g, (m, file) => {
  if (file === "config.local.js") return m; // private keys stay out of the bundle
  const js = readLocal(file);
  if (js == null) return m;
  inlined++;
  return `<script data-src="${file}">\n${js}\n</script>`;
});

// local images -> data URIs
out = out.replace(/src="(assets\/[^"]+)"/g, (m, file) => {
  const p = path.join(root, file);
  if (!fs.existsSync(p)) { missing.push(file); return m; }
  const ext = path.extname(file).toLowerCase();
  const mime = ext === ".png" ? "image/png" : ext === ".svg" ? "image/svg+xml" : ext === ".webp" ? "image/webp" : "image/jpeg";
  inlined++;
  return `src="data:${mime};base64,${fs.readFileSync(p).toString("base64")}"`;
});

out = out.replace("</head>", `<meta name="helpfy-build" content="${new Date().toISOString()}" />\n</head>`);

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, "index.html"), out, "utf8");

const kb = (n) => (n / 1024).toFixed(0) + " KB";
console.log("built dist/index.html");
console.log("  inlined:", inlined, "assets");
console.log("  size:", kb(Buffer.byteLength(out)), "(html was", kb(Buffer.byteLength(html)) + ")");
if (missing.length) console.log("  missing:", [...new Set(missing)].join(", "));
