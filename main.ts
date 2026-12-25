import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const src = join(here, "POSTS.json");

let data: unknown;
try {
  data = JSON.parse(readFileSync(src, "utf8"));
} catch (e) {
  console.error("POSTS.json tidak bisa dibaca/parse:", e);
  process.exit(1);
}

const posts = (data as { posts?: unknown }).posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  console.error("POSTS.json harus punya array posts berisi 1-4 URL");
  process.exit(1);
}
for (const p of posts) {
  if (typeof p !== "string" || !/^https:\/\/x\.com\/[^/]+\/status\/\d+$/.test(p)) {
    console.error("URL post tidak valid:", p);
    process.exit(1);
  }
}

if (new Set(posts).size !== posts.length) {
  console.error("POSTS.json mengandung URL duplikat");
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(src, join(outDir, "POSTS.json"));
console.log(`POSTS.json (${posts.length} posts) disalin ke ${outDir}`);
