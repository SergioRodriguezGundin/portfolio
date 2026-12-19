// Crops a reference Cover to the illustration panel's shape and turns its design-system colours
// into a project's: node .scratch/case-print/recolour.mjs <in> <out> <top> <blue-to> <green-to>
import sharp from 'sharp';
const [src, out, top, blueTo, greenTo] = process.argv.slice(2);
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const NIGHT = hex('#050505'), PAPER = hex('#eef0e8'), BLUE = hex('#1010ee'), GREEN = hex('#99ee33');
const map = [[NIGHT, NIGHT], [PAPER, PAPER], [BLUE, hex(blueTo)], [GREEN, hex(greenTo)]];
const meta = await sharp(src).metadata();
const height = Math.round((meta.width * 572) / 960);
const { data, info } = await sharp(src).extract({ left: 0, top: Number(top), width: meta.width, height }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
for (let i = 0; i < data.length; i += 3) {
  let best = 0, bestD = Infinity;
  map.forEach(([from], k) => {
    const d = (data[i] - from[0]) ** 2 + (data[i + 1] - from[1]) ** 2 + (data[i + 2] - from[2]) ** 2;
    if (d < bestD) { bestD = d; best = k; }
  });
  data.set(map[best][1], i);
}
await sharp(data, { raw: info }).png().toFile(out);
