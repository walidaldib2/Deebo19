const fs = require("fs");
const path = require("path");

const root = __dirname;
const output = path.join(root, "www");
const assets = [
  "index.html",
  "app.js",
  "emergency-report.js",
  "word-export.js",
  "db.js",
  "team-sync.js",
  "qrcode.js",
  "document-intelligence.js",
  "pdfjs.bundle.js",
  "pdf.worker.bundle.mjs",
  "pdf-roster-import.js",
  "ocr.bundle.js",
  "biometric.bundle.js",
  "native-plugins.bundle.js",
  "style.css",
  "elaraby-theme.css",
  "preferences.css",
  "preferences.js",
  "sw.js",
  "manifest.json",
  "icon.svg",
  "elaraby-logo.jpg"
];

fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output, { recursive: true });
for (const name of assets) {
  const source = path.join(root, name);
  if (!fs.existsSync(source)) throw new Error("Missing Android web asset: " + name);
  fs.copyFileSync(source, path.join(output, name));
}
const ocrSource = path.join(root, "ocr");
if (!fs.existsSync(ocrSource)) throw new Error("Missing local OCR assets directory.");
fs.cpSync(ocrSource, path.join(output, "ocr"), { recursive: true });
console.log("Prepared " + assets.length + " DEEBO web assets plus offline OCR assets in www/.");
