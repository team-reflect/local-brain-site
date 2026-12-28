type Point = [number, number];

// Keep the same peaks and tree line on every build.
function randomSource(seed: number): () => number {
  return () => {
    seed = Math.imul(1664525, seed) + 1013904223;
    return (seed >>> 0) / 4294967296;
  };
}

function subdivide([x, y]: Point, [u, v]: Point, random: () => number): Point[] {
  const width = u - x;
  if (width < 4) return [[x, y]];
  const offset = Math.min(21, width ** 0.68) * (random() - 0.5);
  const mid: Point = [(x + u) / 2, (y + v) / 2 + offset];
  return [...subdivide([x, y], mid, random), ...subdivide(mid, [u, v], random)];
}

/** Draw a craggy ridgeline with a scattering of firs up the slopes. */
function ridge(knots: Point[], seed: number, firHeight = 0): string {
  const random = randomSource(seed);
  const line = knots.slice(1).flatMap((knot, i) => subdivide(knots[i], knot, random));
  line.push(knots[knots.length - 1]);
  const path = line.map(([x, y]) => Math.round(x) + ' ' + Math.round(y)).join(' ');
  const trees = firHeight
    ? line
        .map(([x, y]) => {
          const size =
            firHeight * (0.18 + random() ** 2) * Math.max(0, 1 - Math.min(x, 1440 - x) / 390);
          if (size < 3 || random() > 0.72) return '';
          const h = Math.round(size);
          const w = Math.ceil(h * (0.17 + 0.17 * random()));
          return `<use href="#pine" x="${Math.round(x - w / 2)}" y="${Math.round(y - h * 0.86)}" width="${w}" height="${h}"/>`;
        })
        .join('')
    : '';
  return `<path d="M${path} V820 H0Z"/>${trees}`;
}

/** Decorative SVG landscape, rendered once at build time. */
export function ranges(): string {
  const far = ridge(
    [
      [0, 315],
      [53, 339],
      [117, 354],
      [155, 378],
      [221, 370],
      [270, 390],
      [311, 383],
      [398, 430],
      [442, 422],
      [496, 436],
      [580, 479],
      [748, 507],
      [850, 480],
      [950, 444],
      [996, 421],
      [1044, 436],
      [1112, 393],
      [1160, 412],
      [1193, 401],
      [1240, 412],
      [1330, 377],
      [1390, 348],
      [1440, 355],
    ],
    134,
  );
  const lilac = ridge(
    [
      [0, 343],
      [44, 351],
      [88, 380],
      [162, 414],
      [204, 401],
      [232, 410],
      [297, 427],
      [342, 439],
      [388, 454],
      [450, 447],
      [495, 465],
      [640, 520],
      [831, 523],
      [965, 482],
      [1003, 474],
      [1020, 482],
      [1167, 432],
      [1215, 428],
      [1264, 402],
      [1310, 412],
      [1382, 370],
      [1440, 339],
    ],
    513,
  );
  const violet = ridge(
    [
      [0, 352],
      [70, 395],
      [108, 400],
      [171, 442],
      [219, 450],
      [247, 444],
      [307, 468],
      [347, 470],
      [386, 489],
      [536, 501],
      [759, 560],
      [925, 512],
      [1024, 498],
      [1064, 484],
      [1115, 490],
      [1193, 465],
      [1224, 449],
      [1250, 458],
      [1277, 436],
      [1324, 428],
      [1388, 389],
      [1412, 385],
      [1440, 377],
    ],
    1374,
    9,
  );
  const high = ridge(
    [
      [0, 418],
      [62, 441],
      [98, 445],
      [131, 470],
      [177, 480],
      [216, 477],
      [320, 512],
      [520, 549],
      [860, 579],
      [1100, 533],
      [1181, 502],
      [1226, 505],
      [1302, 461],
      [1334, 465],
      [1405, 435],
      [1440, 418],
    ],
    136,
    15,
  );
  const low = ridge(
    [
      [0, 477],
      [51, 482],
      [90, 500],
      [136, 517],
      [161, 515],
      [223, 549],
      [306, 568],
      [687, 680],
      [1210, 558],
      [1268, 540],
      [1371, 493],
      [1440, 474],
    ],
    46,
    45,
  );
  const near = ridge(
    [
      [0, 546],
      [52, 565],
      [115, 580],
      [140, 603],
      [204, 628],
      [384, 684],
      [656, 760],
      [1023, 704],
      [1242, 627],
      [1334, 592],
      [1396, 547],
      [1440, 522],
    ],
    764,
    92,
  );
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="820" viewBox="0 0 1440 820" preserveAspectRatio="none">
    <defs>
      <symbol id="pine" viewBox="0 0 30 100" preserveAspectRatio="none">
        <path d="M15 0 10 25l3-2-5 14 2-1-4 9 5-3-5 12 2 1-5 9 6-3-2 7-6 11 6-2-2 5L0 93l13-5v12h4V88l13 5-5-12 3 1-7-18 6 3-5-12 2 1-6-15 6 3-7-19 4 2Z"/>
      </symbol>
      <linearGradient id="far" x2="0" y2="1"><stop stop-color="#c8b2fb"/><stop offset=".57" stop-color="#ffd1d8"/></linearGradient>
      <linearGradient id="lilac" x2="0" y2="1"><stop stop-color="#b199f3"/><stop offset=".38" stop-color="#d2bdfc"/></linearGradient>
      <linearGradient id="violet" x2="0" y2="1"><stop stop-color="#8976e1"/><stop offset=".45" stop-color="#b9adff"/></linearGradient>
      <linearGradient id="high" x2="0" y2="1"><stop stop-color="#6452c6"/><stop offset=".52" stop-color="#9a94ec"/></linearGradient>
      <linearGradient id="low" x2="0" y2="1"><stop stop-color="#5947bb"/><stop offset=".56" stop-color="#8173e6"/></linearGradient>
      <linearGradient id="near" x2="0" y2="1"><stop stop-color="#332485"/><stop offset=".67" stop-color="#5950ce"/></linearGradient>
      <radialGradient id="glow"><stop stop-color="#fff0bd" stop-opacity=".60"/><stop offset="1" stop-color="#ffd5bd" stop-opacity="0"/></radialGradient>
      <mask id="violet-mask" fill="white">${violet}</mask>
      <mask id="high-mask" fill="white">${high}</mask>
      <mask id="low-mask" fill="white">${low}</mask>
      <mask id="near-mask" fill="white">${near}
        <use href="#pine" x="-39" y="339" width="68" height="249"/>
        <use href="#pine" x="29" y="414" width="46" height="162"/>
        <use href="#pine" x="1394" y="368" width="57" height="217"/>
        <use href="#pine" x="1356" y="467" width="41" height="118"/>
      </mask>
    </defs>
    <g fill="url(#far)">${far}</g>
    <g fill="url(#lilac)">${lilac}</g>
    <rect width="1440" y="340" height="480" mask="url(#violet-mask)" fill="url(#violet)"/>
    <rect width="1440" y="385" height="435" mask="url(#high-mask)" fill="url(#high)"/>
    <ellipse fill="url(#glow)" cx="1205" cy="360" rx="323" ry="165"/>
    <rect width="1440" y="411" height="409" mask="url(#low-mask)" fill="url(#low)"/>
    <rect width="1440" y="300" height="520" mask="url(#near-mask)" fill="url(#near)"/>
  </svg>`;
}
