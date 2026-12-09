import { parseArgs } from 'node:util';
import { dither } from './dither.ts';

const usage = 'pnpm dither <source> <#brand-colour> <out.png> [--size 240x143] [--factor 4]';

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: { size: { type: 'string', default: '240x143' }, factor: { type: 'string', default: '4' } },
});
const [source, colour, out] = positionals;
const size = /^(\d+)x(\d+)$/.exec(values.size);
if (positionals.length !== 3 || !size || !/^\d+$/.test(values.factor)) {
  console.error(`Usage: ${usage}`);
  process.exit(1);
}
const [width, height, factor] = [Number(size[1]), Number(size[2]), Number(values.factor)];

await dither({ source, colour, out, size: [width, height], factor });
console.log(`${out}: ${width * factor} x ${height * factor}`);
