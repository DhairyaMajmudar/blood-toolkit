export function readLargeSampleMedians(body = '') {
  const section = body.split(/^## Results\s*$/m)[1]?.split(/^## /m)[0] ?? '';
  const [header, , ...rows] = section.split('\n')
    .filter((line) => line.startsWith('|'))
    .map((line) => line.split('|').slice(1, -1).map((cell) => cell.trim()));
  const medianColumn = header?.indexOf('Large sample median') ?? -1;

  return rows.map((row) => ({
    name: row[0],
    time: Number.parseFloat(row[medianColumn]?.replaceAll(',', '') ?? ''),
  })).filter(({ name, time }) => name && Number.isFinite(time) && time > 0);
}
