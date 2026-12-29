// 1 = ink, 2 = accent.
const GLYPHS = {
  plan: ['1111111100', '1000000110', '1022000011', '1000000001', '1011111101', '1000000001', '1011111101', '1000000001', '1011110001', '1111111111'],
  design: ['0000000110', '0000001111', '0000011111', '0000111110', '0001111100', '0011111000', '0111110000', '2211100000', '2221000000', '2220000000'],
  build: ['0111111100', '1111111110', '1111111111', '1111111011', '0001100001', '0001100000', '0001100000', '0001100000', '0002200000', '0002200000'],
  ship: ['0000110000', '0001111000', '0011111100', '0011001100', '0011001100', '0011111100', '0111111110', '1111111111', '1102222011', '0000220000'],
  ui: ['1111111111', '1000000001', '1111111111', '1000100001', '1000102201', '1000102201', '1000100001', '1000101101', '1000100001', '1111111111'],
  mobile: ['0111111110', '0100000010', '0101111010', '0101111010', '0101111010', '0101111010', '0101111010', '0100000010', '0100220010', '0111111110'],
  security: ['0001111000', '0011001100', '0110000110', '0110000110', '1111111111', '1111221111', '1111221111', '1111221111', '1111111111', '0111111110'],
  terminal: ['0000000000', '1100000000', '0110000000', '0011000000', '0001100000', '0011000000', '0110000000', '1100022222', '0000022222', '0000000000'],
  type: ['1111111111', '1111111111', '1100110011', '0000110000', '0000110000', '0000110000', '0000110000', '0000110000', '0001111000', '2222222222'],
};

const PACK_GLYPHS = {
  shipkit: 'ship',
  'ui-design-craft': 'ui',
  'mobile-expo': 'mobile',
  'security-audits': 'security',
  'engineering-workflow': 'terminal',
  'writing-copy': 'type',
};

// One path per color keeps the exported HTML small.
function glyphPath(rows, color, ox = 0, oy = 0) {
  let d = '';
  rows.forEach((row, y) => [...row].forEach((cell, x) => {
    if (cell === color) d += `M${ox + x * 10} ${oy + y * 10}h9.4v9.4h-9.4z`;
  }));
  return d;
}

const dot = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`;

// Seeded so every build draws the same dots.
function random(seed) {
  let n = seed * 9301 + 7;
  return () => {
    n = (n * 48271) % 2147483647;
    return n / 2147483647;
  };
}

function dots({ cols, rows, seed, density, skip = () => false }) {
  const next = random(seed);
  let ink = '';
  let accent = '';
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      if (skip(x, y)) continue;
      const d = density(x, y);
      const roll = next();
      if (roll >= d * 0.85) continue;
      const shape = dot(x * 10 + 5, y * 10 + 5, Number((1 + d * 2.6).toFixed(1)));
      if (roll < 0.04) accent += shape;
      else ink += shape;
    }
  }
  return { ink, accent };
}

export function PixelIcon({ name, className = '' }) {
  const glyph = GLYPHS[name];
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={className}>
      <path d={glyphPath(glyph, '1')} fill="currentColor" />
      <path d={glyphPath(glyph, '2')} className="fill-accent" />
    </svg>
  );
}

const COVER_DENSITY = [
  (x, y) => (x + y) / 40,
  (x, y) => (23 - x + y) / 40,
  (x, y) => (x + 17 - y) / 40,
  (x) => Math.abs(x - 11.5) / 12,
  (x, y) => y / 18,
  (x, y) => (40 - x - y) / 40,
];

export function PackCover({ slug, className = '' }) {
  const names = Object.keys(PACK_GLYPHS);
  const index = Math.max(names.indexOf(slug), 0);
  const glyph = GLYPHS[PACK_GLYPHS[slug] || 'terminal'];
  const field = dots({
    cols: 24,
    rows: 18,
    seed: index + 1,
    density: COVER_DENSITY[index],
    skip: (x, y) => x > 5 && x < 18 && y > 2 && y < 15,
  });
  return (
    <svg viewBox="0 0 240 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className={className}>
      <path d={field.ink} fill="currentColor" opacity="0.5" />
      <path d={field.accent} className="fill-accent" />
      <path d={glyphPath(glyph, '1', 70, 40)} fill="currentColor" />
      <path d={glyphPath(glyph, '2', 70, 40)} className="fill-accent" />
    </svg>
  );
}

const repeat = (row, times) => Array(times).fill(row);

// Handles run past the rim so nothing shows underneath when a tool lifts.
const TOOLS = [
  { // hammer
    x: 2,
    y: 3,
    rows: ['0111111100', '1111111110', '1111111111', '1111111011', '0001100001', ...repeat('0001100000', 5), ...repeat('0002200000', 5)],
  },
  { // pencil
    x: 14,
    y: 0,
    rows: ['0220', '0220', '2222', '1111', ...repeat('1011', 14)],
  },
  { // wrench
    x: 20,
    y: 4,
    rows: ['1100011', '1100011', '1110111', '1111111', '0111110', ...repeat('0011100', 9)],
  },
];

const BOX = [
  ...repeat('1'.repeat(30), 2),
  '0'.repeat(30),
  ...repeat(`0${'1'.repeat(28)}0`, 1),
  ...repeat(`0${'1'.repeat(12)}2222${'1'.repeat(12)}0`, 3),
  ...repeat(`0${'1'.repeat(28)}0`, 4),
];

export function Toolbox({ className = '' }) {
  const boxTop = 15;
  const clipId = 'toolbox-opening';
  return (
    <svg viewBox={`0 0 300 ${(boxTop + BOX.length) * 10}`} aria-hidden="true" className={`overflow-visible ${className}`}>
      <clipPath id={clipId}>
        <rect x="0" y="-20" width="300" height={boxTop * 10 + 20} />
      </clipPath>
      <g clipPath={`url(#${clipId})`}>
        {TOOLS.map((tool, i) => (
          <g key={tool.x} className="tool-rise" style={{ '--enter-delay': `${150 + i * 80}ms` }}>
            {/* Fills the gaps between pixels so hover does not flicker. */}
            <rect x={tool.x * 10} y={tool.y * 10} width={tool.rows[0].length * 10} height={(boxTop - tool.y) * 10} fill="transparent" />
            <g className="tool">
              <path d={glyphPath(tool.rows, '1', tool.x * 10, tool.y * 10)} fill="currentColor" />
              <path d={glyphPath(tool.rows, '2', tool.x * 10, tool.y * 10)} className="fill-accent" />
            </g>
          </g>
        ))}
      </g>
      <path d={glyphPath(BOX, '1', 0, boxTop * 10)} fill="currentColor" />
      <path d={glyphPath(BOX, '2', 0, boxTop * 10)} className="fill-accent" />
    </svg>
  );
}
