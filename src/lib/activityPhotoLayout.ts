/** Justified rows preserve source order and image ratios; avoid a lone final tile. */
export function layoutActivityPhotos(ratios: number[], width: number, gap = 8) {
  if (!ratios.length || width <= 0) return { height: 0, placements: [] };
  if (ratios.length === 1) {
    const height = Math.min(200, width / ratios[0]);
    const photoWidth = height * ratios[0];
    return { height, placements: [{ x: (width - photoWidth) / 2, y: 0, width: photoWidth, height }] };
  }
  const cost = Array(ratios.length + 1).fill(Infinity);
  const ends = Array(ratios.length).fill(ratios.length);
  cost[ratios.length] = 0;
  for (let start = ratios.length - 1; start >= 0; start--) {
    let sum = 0;
    for (let end = start + 1; end <= Math.min(start + 3, ratios.length); end++) {
      sum += ratios[end - 1];
      const count = end - start;
      if (count < 2 || ratios.length - end === 1) continue;
      const height = (width - gap * (count - 1)) / sum;
      const score = Math.log(height / 130) ** 2 * count + cost[end];
      if (score < cost[start]) { cost[start] = score; ends[start] = end; }
    }
  }
  const placements = [];
  let y = 0;
  for (let start = 0; start < ratios.length;) {
    const end = ends[start];
    const height = (width - gap * (end - start - 1)) / ratios.slice(start, end).reduce((a, b) => a + b, 0);
    let x = 0;
    for (let index = start; index < end; index++) {
      const photoWidth = height * ratios[index];
      placements.push({ x, y, width: photoWidth, height });
      x += photoWidth + gap;
    }
    y += height + gap;
    start = end;
  }
  return { height: y - gap, placements };
}
