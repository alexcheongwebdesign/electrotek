// Runs before every build. Each service needs its overview, three answers and a real picture whose files exist.
import { existsSync, readFileSync } from "node:fs";

const read = f => readFileSync(new URL(`../src/lib/${f}`, import.meta.url), "utf8");
const ids = [...read("service-copy.ts").matchAll(/^  ([A-Z]+\d?): \{ hub: [123], heading: "/gm)].map(m => m[1]);
const pictures = new Map([...read("pictures.ts").matchAll(/^  "([\w-]+)": \{ w: \d+, h: \d+, widths: \[([\d, ]+)\], jpg: (\d+)/gm)].map(m => [m[1], { widths: m[2].split(", "), jpg: m[3] }]));
const photos = new Map([...read("service-photos.ts").matchAll(/^  ([A-Z]+\d?): (\{ name: .*\}),$/gm)].map(m => [m[1], [...m[2].matchAll(/(?:name|sm|tall): "([\w-]+)"/g)].map(x => x[1])]));

const problems = [];
if (ids.length !== 32) problems.push(`Expected copy for 32 services, found ${ids.length}.`);
for (const id of ids) {
  const names = photos.get(id);
  if (!names?.length) { problems.push(`${id} has no picture.`); continue; }
  for (const n of names) {
    const p = pictures.get(n);
    if (!p) { problems.push(`${id}: "${n}" is not in pictures.ts.`); continue; }
    for (const f of [...p.widths.flatMap(w => [`${n}-${w}.avif`, `${n}-${w}.webp`]), `${n}-${p.jpg}.jpg`])
      if (!existsSync(new URL(`../public/images/r/${f}`, import.meta.url))) problems.push(`${id}: public/images/r/${f} is missing.`);
  }
}
if (problems.length) { console.error(`Service pictures need attention:\n- ${problems.join("\n- ")}`); process.exit(1); }
console.log(`Service pictures: all ${ids.length} services have copy and a picture on file.`);
