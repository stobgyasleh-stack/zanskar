// Neutral stand-in shown until a photograph is supplied: quiet ridgelines in the
// brand colours. The shape depends on `seed`, so neighbours do not look identical.
function random(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/** Midpoint displacement: irregular peaks and slopes, like a real skyline. */
function ridge(rand: () => number, base: number, height: number) {
  let line = [base + rand() * 8, base - height * (0.4 + rand() * 0.6), base - height * rand() * 0.5, base + rand() * 8];
  let spread = height * 0.42;
  for (let step = 0; step < 4; step++) {
    line = line.flatMap((y, i) => (i === line.length - 1 ? [y] : [y, (y + line[i + 1]) / 2 + (rand() - 0.5) * spread]));
    spread *= 0.5;
  }
  const points = line.map((y, i) => `${((i / (line.length - 1)) * 160).toFixed(1)} ${y.toFixed(1)}`);
  return `M0 100L${points.join("L")}L160 100Z`;
}

export function Placeholder({ seed, dark = false }: { seed: string; dark?: boolean }) {
  const rand = random([...seed].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 99991, 7) + 1);
  for (let i = 0; i < 5; i++) rand();
  const [sky, ...layers] = dark ? ["#4a7290", "#3a5f7b", "#294863", "#1b3350"] : ["#e6ecf1", "#d3dee6", "#bccbd6", "#a3b7c5"];
  return (
    <svg aria-hidden="true" viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
      <rect width="160" height="100" fill={sky} />
      {layers.map((fill, i) => <path key={fill} d={ridge(rand, 52 + i * 18, 34 - i * 7)} fill={fill} />)}
    </svg>
  );
}
