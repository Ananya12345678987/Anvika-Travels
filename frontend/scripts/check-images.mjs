// Finds image URLs in src/data that no longer load.
// Run from the frontend folder:  node scripts/check-images.mjs
import fs from "fs";
import path from "path";

const dataDir = path.join(process.cwd(), "src", "data");
const urls = new Map(); // url -> files that use it

for (const file of fs.readdirSync(dataDir).filter((f) => f.endsWith(".js"))) {
  const text = fs.readFileSync(path.join(dataDir, file), "utf8");
  for (const match of text.matchAll(/https:\/\/images\.unsplash\.com\/[^"'\s]+/g)) {
    const url = match[0];
    urls.set(url, [...(urls.get(url) || []), file]);
  }
}

let broken = 0;
for (const [url, files] of urls) {
  try {
    const res = await fetch(url, { method: "HEAD" });
    if (!res.ok) {
      broken += 1;
      console.log(`BROKEN (${res.status})  ${url}\n   used in: ${[...new Set(files)].join(", ")}`);
    }
  } catch (err) {
    broken += 1;
    console.log(`FAILED  ${url}  (${err.message})`);
  }
}
console.log(broken ? `\n${broken} of ${urls.size} image URLs need replacing.` : `\nAll ${urls.size} image URLs work.`);
