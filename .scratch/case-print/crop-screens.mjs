// Cuts each Screenshot's square out of a real screen and saves it at 640 a side:
// node .scratch/case-print/crop-screens.mjs <folder with the screens>
import sharp from 'sharp';
const [dir] = process.argv.slice(2);
// screen, project folder, which Screenshot, left, top, side
const crops = [
  [13, 'fanship', 1, 0, 0, 1152],
  [12, 'fanship', 2, 425, 470, 592],
  [7, 'celonis', 1, 0, 0, 1082],
  [6, 'celonis', 2, 968, 94, 880],
  [8, 'dixper', 1, 0, 0, 1000],
  [9, 'dixper', 2, 680, 430, 616],
  [5, 'bankinter', 1, 15, 113, 990],
  [4, 'bankinter', 2, 1150, 870, 630],
  [10, 'dreamfit', 1, 0, 0, 1091],
  [11, 'dreamfit', 2, 0, 95, 977],
];
for (const [n, project, shot, left, top, side] of crops) {
  const out = `public/images/${project}/screenshot-${shot}.webp`;
  await sharp(`${dir}/${n}.webp`).extract({ left, top, width: side, height: side }).resize(640, 640).webp({ quality: 88 }).toFile(out);
  console.log(out);
}
