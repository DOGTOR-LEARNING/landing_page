import { BLOCKS, DURATION } from '../src/narrated/blocks';
for (const b of BLOCKS) console.log(b.ids.join('+').padEnd(10), b.kind.padEnd(8), b.from.toFixed(1), b.to.toFixed(1));
console.log('DURATION', DURATION, (DURATION/30).toFixed(1));
