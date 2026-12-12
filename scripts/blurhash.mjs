// Writes a blurhash for every screenshot in src/assets/sites to hashes.json.
// Run `npm run blurhash` after adding or replacing one.
import { readdir, readFile, writeFile } from "node:fs/promises";
import { encode } from "blurhash";
import jpeg from "jpeg-js";

const DIR = new URL("../src/assets/sites/", import.meta.url);
const WIDTH = 64;

/** Average the pixels down to a small image: encoding the full one is slow. */
const shrink = ({ data, width, height }) => {
  const w = WIDTH;
  const h = Math.round((height / width) * w);
  const out = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const x0 = Math.floor((x * width) / w);
      const x1 = Math.floor(((x + 1) * width) / w);
      const y0 = Math.floor((y * height) / h);
      const y1 = Math.floor(((y + 1) * height) / h);
      const sum = [0, 0, 0];
      for (let sy = y0; sy < y1; sy++) {
        for (let sx = x0; sx < x1; sx++) {
          for (let c = 0; c < 3; c++) sum[c] += data[(sy * width + sx) * 4 + c];
        }
      }
      const n = (x1 - x0) * (y1 - y0);
      const at = (y * w + x) * 4;
      for (let c = 0; c < 3; c++) out[at + c] = sum[c] / n;
      out[at + 3] = 255;
    }
  }
  return [out, w, h];
};

const files = (await readdir(DIR)).filter((f) => f.endsWith(".jpg")).sort();
const hashes = {};
for (const file of files) {
  const image = jpeg.decode(await readFile(new URL(file, DIR)), { useTArray: true });
  hashes[file.replace(/\.jpg$/, "")] = encode(...shrink(image), 5, 4);
}
await writeFile(new URL("hashes.json", DIR), `${JSON.stringify(hashes, null, 2)}\n`);
console.log(`Hashed ${files.length} screenshots`);
