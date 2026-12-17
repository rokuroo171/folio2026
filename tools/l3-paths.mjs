// Lists the 18 hand paths: bbox (rough, from coordinate pairs), start point, point count.
import fs from 'node:fs';
const svg = fs.readFileSync('public/art/Hand Frame 1.svg', 'utf8');
const paths = [...svg.matchAll(/<path d="([^"]+)"/g)].map((m) => m[1]);
console.log('paths', paths.length);
paths.forEach((d, i) => {
  const nums = (d.match(/-?\d+(\.\d+)?/g) || []).map(Number);
  let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
  for (let k = 0; k + 1 < nums.length; k += 2) {
    const x = nums[k], y = nums[k + 1];
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  const m = d.match(/^M\s*(-?[\d.]+)\s+(-?[\d.]+)/);
  const subpaths = (d.match(/[Mm]/g) || []).length;
  const cmds = {};
  for (const c of d.match(/[A-Za-z]/g) || []) cmds[c] = (cmds[c] || 0) + 1;
  console.log(
    String(i).padStart(2),
    `start=(${m ? m[1] : '?'},${m ? m[2] : '?'})`,
    `bbox=[${minX.toFixed(0)}..${maxX.toFixed(0)} x ${minY.toFixed(0)}..${maxY.toFixed(0)}]`,
    `len=${d.length}`,
    `sub=${subpaths}`,
    JSON.stringify(cmds),
  );
});
