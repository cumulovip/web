import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const imagesFolder = path.join(root, "assets", "img", "images");
const manifestPath = path.join(root, "data", "hero-images.json");
const extensions = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif"]);

const toPosix = (value) => value.split(path.sep).join("/");

const collectImages = (folder) => {
  if (!fs.existsSync(folder)) return [];
  const entries = fs.readdirSync(folder, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;
    const fullPath = path.join(folder, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectImages(fullPath));
      continue;
    }
    if (entry.isFile() && extensions.has(path.extname(entry.name).toLowerCase())) {
      files.push(fullPath);
    }
  }
  return files;
};

const images = collectImages(imagesFolder)
  .map((file) => toPosix(path.relative(root, file)))
  .sort((a, b) => a.localeCompare(b, "es"));

const manifest = {
  carpeta: "assets/img/images",
  total: images.length,
  imagenes: images
};

fs.mkdirSync(path.dirname(manifestPath), { recursive: true });
fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");

console.log(`Sincronizadas ${images.length} imágenes en ${toPosix(path.relative(root, manifestPath))}`);
