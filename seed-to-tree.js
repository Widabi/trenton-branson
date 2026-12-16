let seedPlateElapsed = 0;

function initializeSeedPlate(plate) {
  const canvas = plate.querySelector("canvas");
  const ink = canvas.getContext("2d");
  if (!ink) return;

  const width = 760;
  const height = 520;
  const ground = 304;
  const origin = 392;
  const introDuration = 11500;
  const seasonDuration = 24000;
  const playbackRate = 1.6;
  const springEntry = 3500;
  const stillTime = introDuration + 12000 - springEntry;
  const farRidge = "M0 221C88 182 147 167 213 185S305 229 391 218 526 155 606 181 716 213 760 193";
  const ridges = [
    [farRidge, "#a8a181", "#524e372c", 198],
    ["M0 244C110 204 156 212 222 236S338 265 409 237 542 196 624 218 723 233 760 216", "#929372", "#4c523947", 236],
    ["M0 253C88 255 124 230 207 243S320 290 406 271 497 246 566 249 676 285 760 248", "#797d56", "#404c3373", 260],
    ["M0 283C88 260 147 255 216 274S322 298 414 275 522 265 611 278 716 272 760 264", "#a6a16b", "#44503767", 280],
  ];
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = width * pixelRatio;
  canvas.height = height * pixelRatio;
  ink.scale(pixelRatio, pixelRatio);

  // A fixed seed keeps the printed marks in register from frame to frame.
  let randomSeed = 97241;
  function random() {
    randomSeed = (Math.imul(randomSeed, 1664525) + 1013904223) >>> 0;
    return randomSeed / 4294967296;
  }

  function progress(time, start, end) {
    return Math.min(1, Math.max(0, (time - start) / (end - start)));
  }

  function ease(value) {
    return value * value * (3 - 2 * value);
  }

  function stroke(context, path, color, weight = 1) {
    context.strokeStyle = color;
    context.lineWidth = weight;
    context.stroke(path);
  }

  function fill(context, path, color) {
    context.fillStyle = color;
    context.fill(path);
  }

  function line(context, x, y, endX, endY, color, weight) {
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(endX, endY);
    context.strokeStyle = color;
    context.lineWidth = weight;
    context.stroke();
  }

  const earth = 'M0 297C125 282 216 308 324 306s211-16 278-14 105 9 158-4V520H0Z';
  const soil = new Path2D(earth);
  const fieldEdge = new Path2D(earth.split('V520')[0]);
  const skyShape = new Path2D(farRidge + "V0H0Z");
  const rim = document.createElement("canvas");
  const landscape = document.createElement("canvas");
  const nightSky = document.createElement("canvas");
  const frost = document.createElement("canvas");
  for (const layer of [landscape, rim, nightSky, frost]) {
    layer.width = canvas.width;
    layer.height = canvas.height;
    layer.getContext("2d").scale(pixelRatio, pixelRatio);
  }

  function engraveLandscape() {
    const paper = landscape.getContext("2d");
    const sky = paper.createLinearGradient(0, 0, 0, ground);
    sky.addColorStop(0, "#b79c73");
    sky.addColorStop(.68, "#d5bd8c");
    sky.addColorStop(1, "#ebd3a1");
    paper.fillStyle = sky;
    paper.fillRect(0, 0, width, height);

    const sunX = 566;
    const sunY = 106;
    const sunlight = paper.createRadialGradient(sunX, sunY, 4, sunX, sunY, 111);
    sunlight.addColorStop(0, "#f5dfaa");
    sunlight.addColorStop(.29, "#e6c894");
    sunlight.addColorStop(1, "#e6c89400");
    paper.fillStyle = sunlight;
    paper.fillRect(sunX - 111, 0, 222, 220);
    const sun = new Path2D();
    sun.arc(sunX, sunY, 25, 0, Math.PI * 2);
    fill(paper, sun, "#e9cf98");
    stroke(paper, sun, "#8b603967", .75);
    for (let index = 0; index < 150; index++) {
      const angle = index * Math.PI / 75;
      const start = 28 + random() * 7;
      const end = start + random() * 32;
      line(paper, sunX + Math.cos(angle) * start, sunY + Math.sin(angle) * start,
        sunX + Math.cos(angle) * end, sunY + Math.sin(angle) * end, "#986d403e", .65);
    }

    // Horizontal burin marks suggest clouds without flattening the open sky.
    for (const [x, y, span] of [[96, 93, 145], [204, 131, 105], [661, 70, 112], [647, 161, 108], [67, 177, 84]]) {
      for (let row = 0; row < 13; row++) {
        const spread = span * Math.sin((row + 1) / 14 * Math.PI) / 2;
        for (let dash = 0; dash < 6; dash++) {
          const left = x - spread + random() * spread * 1.6;
          line(paper, left, y + row * 1.8, left + random() * spread * .65, y + row * 1.8, "#6b53352f", .55);
        }
      }
    }

    for (const [outline, color, hatchColor, center] of ridges) {
      const hill = new Path2D(outline + 'V330H0Z');
      fill(paper, hill, color);
      paper.save();
      paper.clip(hill);
      for (let row = -47; row < 73; row += 3) {
        const contour = new Path2D();
        for (let x = 0; x <= width; x += 4) {
          contour.lineTo(x, center + row + Math.sin(x / 69 + center) * 9 + Math.sin(x / 26) * 1.4);
        }
        stroke(paper, contour, hatchColor, .58 + random() * .52);
      }
      for (let index = 0; index < 480; index++) {
        const x = random() * width;
        const y = center - 38 + random() * 86;
        line(paper, x, y, x + random() * 4 - 2, y - random() * 4, hatchColor, .55);
      }
      paper.restore();
      stroke(paper, new Path2D(outline), hatchColor, 1.25);
    }

    for (const [start, base, count] of [[35, 256, 27], [175, 251, 20], [510, 257, 23], [658, 270, 26]]) {
      for (let index = 0; index < count; index++) {
        const x = start + index * 2.4;
        const y = base + index * .19 + Math.sin(index / 6) * 1.8;
        const size = 1.3 + Math.sin(index / count * Math.PI) * random() * 4.4;
        const scrub = new Path2D();
        scrub.ellipse(x, y - size * .5, size * .84, size, -.2, 0, Math.PI * 2);
        fill(paper, scrub, index % 3 ? "#4f5b40a8" : "#68704caa");
        line(paper, x, y - size * .5, x + .4, y + 1, "#454c36a8", .65);
      }
    }

    const turf = new Path2D('M0 285C122 267 203 284 318 290s214-15 300-9 100 5 142-6V320H0Z');
    fill(paper, turf, "#9e975e");
    paper.save();
    paper.clip(turf);
    for (let index = 0; index < 980; index++) {
      const x = random() * width;
      const y = 271 + random() * 39;
      line(paper, x, y, x + random() * 8 - 4, y - random() * 3, index % 3 ? "#353c285a" : "#e4cd8f90", .62);
    }
    paper.restore();

    const loam = paper.createLinearGradient(0, 290, 0, height);
    loam.addColorStop(0, "#67503a");
    loam.addColorStop(.25, "#754c33");
    loam.addColorStop(.66, "#503725");
    loam.addColorStop(1, "#342b20");
    fill(paper, soil, loam);
    paper.save();
    paper.clip(soil);
    for (let row = 317; row < height + 26; row += 3) {
      const strata = new Path2D();
      for (let x = 0; x <= width; x += 4) {
        const y = row + Math.sin(x / 100 + row * .013) * 14 + Math.sin(x / 28 - row * .038) * 3.5;
        strata.lineTo(x, y);
      }
      stroke(paper, strata, row % 4 === 0 ? "#dcad7645" : "#2a211b59", .55 + random());
    }
    for (let index = 0; index < 3100; index++) {
      const x = random() * width;
      const y = 287 + random() * 233;
      const size = .3 + random() * (index % 6 ? 2 : 6);
      const mark = new Path2D();
      mark.ellipse(x, y, size, size * .29, random() - .5, 0, Math.PI * 2);
      fill(paper, mark, index % 3 ? "#261e1965" : "#d5a67470");
    }
    // Tiny forked fungal threads are etched into the darker pockets of loam.
    for (let index = 0; index < 85; index++) {
      const x = random() * width;
      const y = 313 + random() * 187;
      const drift = random() * 19 - 9;
      const threads = new Path2D();
      threads.moveTo(x, y);
      threads.quadraticCurveTo(x + drift, y - 2, x + drift * 1.3, y - 9);
      threads.moveTo(x + drift * .6, y - 3);
      threads.quadraticCurveTo(x + drift * .54, y - 7, x + drift * .4, y - 10);
      stroke(paper, threads, "#d7bb8548", .63);
    }
    paper.restore();
    stroke(paper, fieldEdge, "#382d20", 3.8);
    stroke(paper, fieldEdge, "#b7a171", 1.1);
    for (let index = 0; index < 295; index++) {
      const x = random() * width;
      const y = 296 + Math.sin((x - 104) / 110) * 7 + random() * 4;
      const slant = random() * 8 - 4;
      const blade = new Path2D();
      blade.moveTo(x, y);
      blade.quadraticCurveTo(x + slant * .2, y - 5, x + slant, y - 2 - random() * 12);
      stroke(paper, blade, index % 4 ? "#38402b9c" : "#e2c589b2", .7);
    }

    const finish = rim.getContext("2d");
    const vignette = finish.createRadialGradient(380, 232, 160, 380, 228, 480);
    vignette.addColorStop(0, "#2c201700");
    vignette.addColorStop(.65, "#2c201719");
    vignette.addColorStop(1, "#2c20177a");
    finish.fillStyle = vignette;
    finish.fillRect(0, 0, width, height);
    for (let index = 0; index < 31000; index++) {
      const x = random() * width;
      const y = random() * height;
      finish.fillStyle = index % 3 ? "#30261d22" : "#f7deaa38";
      finish.fillRect(x, y, .4 + random() * 1.7, .35 + random() * 1.1);
    }
    for (const [inset, color] of [[10, "#372c20a6"], [13, "#f0d39b96"]]) {
      finish.strokeStyle = color;
      finish.lineWidth = .8;
      finish.strokeRect(inset, inset, width - inset * 2, height - inset * 2);
    }
    for (const [x, y, flipX, flipY] of [[17, 17, 1, 1], [743, 17, -1, 1], [17, 503, 1, -1], [743, 503, -1, -1]]) {
      finish.save();
      finish.translate(x, y);
      finish.scale(flipX, flipY);
      stroke(finish, new Path2D("M0 18V0H18M0 12Q10 10 12 0M3 3Q10 3 7 7Q3 10 3 3Z"), "#d9b982ad", .8);
      finish.restore();
    }
  }

  function point(curve, fraction) {
    const remaining = 1 - fraction;
    const factors = [remaining ** 3, 3 * remaining ** 2 * fraction, 3 * remaining * fraction ** 2, fraction ** 3];
    return [
      curve[0] * factors[0] + curve[2] * factors[1] + curve[4] * factors[2] + curve[6] * factors[3],
      curve[1] * factors[0] + curve[3] * factors[1] + curve[5] * factors[2] + curve[7] * factors[3],
    ];
  }

  // Draw only the emerged part of each stem or root, tapering toward its tip.
  function grow(curve, amount, weight, color, steps = 26) {
    if (amount <= 0) return;
    let previous = point(curve, 0);
    for (let index = 1; index <= Math.ceil(steps * amount); index++) {
      const fraction = Math.min(index / steps, amount);
      const current = point(curve, fraction);
      const taper = Math.min(1 - fraction * .92, .16 + (amount - fraction) * 5);
      line(ink, ...previous, ...current, color, .35 + weight * taper);
      previous = current;
    }
  }

  const roots = [
    [[392, 318, 387, 352, 421, 408, 395, 489], 650, 9000, 8.1],
    [[392, 322, 361, 340, 326, 346, 276, 393], 2050, 8000, 6.5],
    [[397, 329, 432, 337, 476, 350, 534, 392], 2470, 8900, 6.1],
    [[380, 334, 343, 332, 294, 327, 232, 349], 2600, 8700, 3.6],
    [[396, 328, 420, 322, 494, 317, 574, 343], 3050, 9400, 3.4],
    [[381, 337, 351, 359, 361, 415, 311, 466], 3370, 10400, 4],
    [[410, 340, 447, 370, 429, 419, 468, 479], 3690, 10800, 4.6],
    [[320, 360, 287, 369, 218, 385, 180, 419], 5100, 11200, 2.4],
    [[468, 354, 512, 353, 566, 372, 619, 397], 4800, 11000, 2.5],
    [[406, 410, 419, 422, 431, 455, 418, 487], 6220, 11100, 2.9],
    [[350, 395, 321, 398, 297, 420, 263, 448], 6000, 11000, 2.3],
  ];
  const rootlets = roots.flatMap(([curve, start, end], rootIndex) => Array.from({ length: 10 }, (_, index) => {
    const fraction = .17 + index * .079;
    const [x, y] = point(curve, fraction);
    const spread = (index % 2 ? -1 : 1) * (13 + random() * 35);
    const drop = 10 + random() * (rootIndex < 7 ? 35 : 18);
    const emerge = start + (end - start) * fraction;
    return [[x, y, x + spread * .43, y + 5, x + spread * .46, y + drop * .81,
      x + spread, Math.min(y + drop, 499)], emerge, emerge + 1600, 1.3 - fraction * .65];
  }));
  const rootNetwork = roots.concat(rootlets);

  const leader = [0, 14, -16, -27, 14, -137, 1, -208];

  // Attach each bough to the leader or an earlier bough at a fixed growth node.
  const boughs = [];
  for (const [parent, node, shape, start, end, weight, spread, rise] of [
    [-1, .23, [-22, -69, -73, -111, -123, -126], 4100, 8310, 11, 45, 24],
    [0, .48, [-64, -120, -87, -150, -106, -164], 5860, 9180, 6, 40, 21],
    [0, .76, [-100, -116, -126, -108, -145, -124], 6840, 9790, 4, 31, 17],
    [0, .54, [-72, -88, -93, -97, -113, -101], 6400, 9260, 4, 39, 22],
    [-1, .36, [34, -95, 76, -101, 115, -121], 4990, 8840, 10, 42, 23],
    [4, .47, [76, -115, 89, -135, 111, -150], 6650, 9710, 6, 30, 24],
    [4, .65, [102, -102, 128, -98, 147, -108], 7210, 10100, 4, 28, 16],
    [-1, .49, [-22, -121, -35, -163, -56, -188], 5590, 9160, 8, 41, 24],
    [7, .57, [-48, -156, -65, -162, -77, -175], 7330, 10100, 4, 33, 17],
    [-1, .55, [16, -125, 22, -157, 41, -182], 6050, 9340, 7, 37, 21],
    [9, .56, [42, -148, 63, -158, 81, -168], 7720, 10200, 4, 46, 22],
    [-1, .69, [8, -155, 11, -182, 18, -202], 7150, 10250, 5, 47, 24],
    [-1, .79, [-12, -173, -27, -182, -28, -200], 7750, 10300, 3, 34, 19],
    [9, .32, [34, -128, 49, -129, 65, -139], 7080, 9830, 4, 35, 19],
    [0, .36, [-40, -87, -56, -114, -62, -138], 6080, 9250, 5, 36, 24],
  ]) {
    const attachment = parent < 0 ? leader : boughs[parent].curve;
    boughs.push({ curve: [...point(attachment, node), ...shape], parent, node, start, end, weight, spread, rise });
  }

  const twigs = boughs.flatMap(({ curve }, branch) => [.69, .86].map((node, fork) => {
    const [x, y] = point(curve, node);
    const reach = (branch % 2 === fork ? 1 : -1) * (11 + branch % 4 * 3);
    const rise = 13 + branch % 6 * 2;
    return { curve: [x, y, x + reach * .43, y - 3, x + reach * .78, y - rise * .61, x + reach, y - rise], branch, node };
  }));

  const youngLeaves = [
    [.16, -1, 2900, 3970, 19, true], [.16, 1, 3070, 4230, 22, true],
    [.25, 1, 3850, 5100, 19, false], [.32, -1, 4360, 5750, 22, false],
    [.41, 1, 4990, 6200, 22, false], [.51, -1, 5640, 6830, 21, false],
  ];

  const foliage = boughs.flatMap(({ curve, spread, rise }, branch) => {
    const [x, y] = point(curve, .95);
    return Array.from({ length: 5 }, (_, index) => {
      const offset = (index - 2) / 2;
      const clusterX = x + offset * spread * .76;
      const clusterY = y - Math.cos(offset * 1.5) * rise * .37 + (random() - .5) * rise;
      const radiusX = spread * (.26 + random() * .22);
      const radiusY = rise * (.37 + random() * .32);
      const opening = .47 + Math.abs(offset) * .095 + random() * .09;
      const node = .78 + (1 - Math.abs(offset)) * .14;
      const marks = Array.from({ length: 57 }, () => {
        const angle = random() * Math.PI * 2;
        const radius = Math.sqrt(random());
        const vertical = Math.sin(angle) * radius;
        return {
          x: Math.cos(angle) * radius,
          y: vertical,
          angle: random() * Math.PI * 2,
          size: 3 + random() * 7.2,
          delay: radius * .11 + random() * .12,
          shade: random() * .72 + .25 - vertical * .29,
        };
      }).sort((a, b) => b.y - a.y);
      return { x: clusterX, y: clusterY, node, radiusX, radiusY, branch, opening, marks };
    });
  }).sort((a, b) => b.y - a.y);
  const spores = Array.from({ length: 62 }, () => ({
    x: 148 + random() * 480,
    y: 312 + random() * 174,
    phase: random() * Math.PI * 2,
    size: .45 + random() * 1.25,
  }));

  const meridian = new Path2D();
  meridian.ellipse(566, 98, 131, 44, -.36, 0, Math.PI * 2);
  const starMap = [[79, 119], [113, 87], [145, 97], [179, 69], [209, 56], [250, 77], [210, 106]];
  const skyDust = Array.from({ length: 490 }, () => {
    const x = 19 + random() * 722;
    const band = 149 - x * .174 + Math.sin(x / 155) * 25;
    return {
      x,
      y: random() < .66 ? band + (random() + random() - 1) * 65 : 18 + random() * 197,
      radius: .25 + random() ** 3 * 1.1,
      alpha: .14 + random() * .55,
    };
  });

  function star(context, x, y, radius, color) {
    const center = new Path2D();
    center.arc(x, y, radius, 0, Math.PI * 2);
    fill(context, center, color);
    if (radius > 1.3) {
      line(context, x, y - radius * 2.8, x, y + radius * 2.8, color, .67);
      line(context, x - radius * 2.25, y, x + radius * 2.25, y, color, .6);
    }
  }

  function engraveNightSky() {
    const plate = nightSky.getContext("2d");
    plate.save();
    plate.clip(skyShape);
    const dusk = plate.createLinearGradient(0, 8, 0, 235);
    dusk.addColorStop(0, "#1a3039");
    dusk.addColorStop(.52, "#344650");
    dusk.addColorStop(.82, "#776569");
    dusk.addColorStop(1, "#c29a73");
    plate.fillStyle = dusk;
    plate.fillRect(0, 0, width, 250);

    plate.save();
    plate.translate(-30, 146);
    plate.rotate(-.164);
    const milkyWay = plate.createLinearGradient(0, -73, 0, 73);
    milkyWay.addColorStop(0, "#c8c7b100");
    milkyWay.addColorStop(.4, "#d0d9bd35");
    milkyWay.addColorStop(.6, "#d9ccb721");
    milkyWay.addColorStop(1, "#c8c7b100");
    plate.fillStyle = milkyWay;
    plate.fillRect(-40, -73, 900, 146);
    plate.restore();
    for (const mark of skyDust) {
      plate.globalAlpha = mark.alpha;
      star(plate, mark.x, mark.y, mark.radius, "#f5e5bd");
    }
    plate.globalAlpha = 1;

    plate.setLineDash([1, 3]);
    stroke(plate, meridian, "#ead8ac85", .7);
    plate.setLineDash([]);
    for (let mark = 0; mark < 60; mark++) {
      const angle = mark / 60 * Math.PI * 2;
      const radius = mark % 5 ? 49 : 47;
      line(plate, 566 + Math.cos(angle) * radius, 98 + Math.sin(angle) * radius,
        566 + Math.cos(angle) * 52, 98 + Math.sin(angle) * 52, "#ead8ac72", .68);
    }

    const links = new Path2D();
    for (const [x, y] of starMap) links.lineTo(x, y);
    links.lineTo(...starMap[3]);
    stroke(plate, links, "#e8d5ad66", .62);
    for (const [x, y] of [...starMap, [63, 60], [270, 49], [715, 75], [647, 62], [685, 151]]) {
      star(plate, x, y, 1.5, "#f8e7bb");
    }
    for (let index = 0; index < 175; index++) {
      const x = random() * width;
      const y = 12 + random() * 214;
      line(plate, x, y, x + 2 + random() * 8, y, "#e9d5af21", .55);
    }
    plate.restore();
  }

  function engraveFrost() {
    const paper = frost.getContext("2d");
    paper.clip(new Path2D(farRidge + "V520H0Z"));
    const glaze = paper.createLinearGradient(0, 185, 0, 310);
    glaze.addColorStop(0, "#d0dce1a2");
    glaze.addColorStop(.55, "#b2c2bf75");
    glaze.addColorStop(1, "#e2e7d6b7");
    paper.fillStyle = glaze;
    paper.fillRect(0, 175, width, 150);
    for (const [outline] of ridges.slice(1)) {
      fill(paper, new Path2D(outline + "V330H0Z"), "#dae3db26");
      stroke(paper, new Path2D(outline), "#eef0df87", 1);
    }
    for (let index = 0; index < 1700; index++) {
      const x = random() * width;
      const y = 170 + random() * 138;
      line(paper, x, y, x + 1 + random() * 11, y + Math.sin(x / 72) * 1.1,
        index % 4 ? "#f2efdb6c" : "#435a504d", .52);
    }
    paper.globalCompositeOperation = "destination-out";
    fill(paper, soil, "#000");
  }

  function drawMoon(phase) {
    const x = 566;
    const y = 98;
    const radius = 25;
    const angle = phase * Math.PI * 2;
    const terminator = Math.cos(angle);
    const waxing = Math.sin(angle) >= 0;
    const brightness = (1 - terminator) / 2;
    const halo = ink.createRadialGradient(x, y, 10, x, y, 93);
    halo.addColorStop(0, "#ecdaadc4");
    halo.addColorStop(.34, "#d8d3ac5c");
    halo.addColorStop(1, "#bec9a800");
    ink.save();
    ink.globalAlpha *= .16 + brightness * .68;
    ink.fillStyle = halo;
    ink.fillRect(x - 93, y - 93, 186, 186);
    ink.restore();
    const disc = new Path2D();
    disc.arc(x, y, radius, 0, Math.PI * 2);
    fill(ink, disc, "#32454f");
    stroke(ink, disc, "#e3d8b665", .65);
    const lit = new Path2D();
    lit.arc(x, y, radius, -Math.PI / 2, Math.PI / 2, !waxing);
    lit.ellipse(x, y, Math.abs(terminator) * radius, radius, 0, Math.PI / 2, -Math.PI / 2, waxing === (terminator >= 0));
    lit.closePath();
    fill(ink, lit, "#f1deb1");
    ink.save();
    ink.clip(lit);
    for (const [dx, dy, size] of [[-11, 5, 7], [9, -11, 6], [-6, -10, 3], [6, 12, 4]]) {
      const mare = new Path2D();
      mare.ellipse(x + dx, y + dy, size, size * .68, -.25, 0, Math.PI * 2);
      fill(ink, mare, "#a68b5b3b");
    }
    ink.restore();
  }

  function drawTwilight(phase, night) {
    if (!night) return;
    ink.save();
    ink.globalAlpha = night * .32;
    ink.fillStyle = "#263f48";
    ink.fillRect(0, 0, width, height);
    ink.globalAlpha = night;
    ink.drawImage(nightSky, 0, 0, width, height);
    drawMoon(phase);
    const angle = -.7 + Math.PI * 2 * phase;
    const x = 566 + 131 * Math.cos(angle) * .936 + 44 * Math.sin(angle) * .352;
    const y = 98 - 131 * Math.cos(angle) * .352 + 44 * Math.sin(angle) * .936;
    star(ink, x, y, 1.85, "#f8e9ba");
    ink.restore();
  }

  function drawSoilLife(time) {
    ink.save();
    ink.clip(soil);
    for (const spore of spores) {
      const x = spore.x + Math.sin(time / 1700 + spore.phase) * 4;
      const y = spore.y + Math.cos(time / 1250 + spore.phase) * 2;
      ink.globalAlpha = .19 + .21 * (1 + Math.sin(time / 900 + spore.phase));
      const fleck = new Path2D();
      fleck.ellipse(x, y, spore.size, spore.size * .6, -.4, 0, Math.PI * 2);
      fill(ink, fleck, "#e5ba79");
    }
    ink.globalAlpha = 1;
    for (const [x, y, phase, direction] of [[226, 442, 0, 1], [554, 419, 2, -1]]) {
      let previous;
      for (let segment = 0; segment < 19; segment++) {
        const crawl = segment / 18;
        const current = [x + direction * (crawl * 31 + time / 650), y + Math.sin(crawl * 6 + time / 980 + phase) * 4 + crawl * 9];
        const weight = 1.2 + Math.sin(crawl * Math.PI) * 2.6;
        if (previous) line(ink, ...previous, ...current, "#291f18", weight + 1.4);
        const ring = new Path2D();
        ring.arc(...current, weight / 2, 0, Math.PI * 2);
        fill(ink, ring, segment % 2 ? "#ad7a56" : "#805239");
        previous = current;
      }
    }
    ink.restore();
  }

  function drawSeed(time) {
    ink.save();
    ink.translate(origin, ground + 14);
    ink.rotate(-.57);
    ink.scale(1.25, 1.25);
    ink.globalAlpha = 1 - ease(progress(time, 2550, 4950));
    const split = ease(progress(time, 650, 2320));
    for (const side of [-1, 1]) {
      ink.save();
      ink.translate(side * split * 4.5, 0);
      ink.rotate(split * side * -.28);
      ink.scale(side, 1);
      const husk = new Path2D("M0-11C11-12 15-5 11 3Q7 10 0 12Z");
      fill(ink, husk, side === -1 ? "#90623c" : "#b38753");
      stroke(ink, husk, "#432e20", 1.35);
      for (let index = 0; index < 6; index++) {
        const y = -8 + index * 3.1;
        const groove = new Path2D();
        groove.moveTo(.5, y);
        groove.quadraticCurveTo(5, y - 3, 10 - Math.abs(index - 2.5), y + .7);
        stroke(ink, groove, index % 2 ? "#e3bf836e" : "#5336239e", .8);
      }
      ink.restore();
    }
    ink.restore();
  }

  function leaf(x, y, length, angle, color, vein, breadth = 1) {
    if (length < .18) return;
    const alongX = Math.cos(angle) * length;
    const alongY = Math.sin(angle) * length;
    const silhouette = new Path2D();
    silhouette.moveTo(x, y);
    silhouette.quadraticCurveTo(x + alongX * .5 - alongY * .48 * breadth, y + alongY * .5 + alongX * .48 * breadth, x + alongX, y + alongY);
    silhouette.quadraticCurveTo(x + alongX * .58 + alongY * .27 * breadth, y + alongY * .58 - alongX * .27 * breadth, x, y);
    fill(ink, silhouette, color);
    line(ink, x, y, x + alongX * .89, y + alongY * .89, vein, .53);
  }

  function leafFallTime(mark) {
    return 14700 + ease(progress(mark.shade + mark.delay, .07, 1.35)) * 4300;
  }

  function drawLeader(length, wood) {
    const left = [];
    const right = [];
    for (let index = 0; index <= 44; index++) {
      const fraction = length * index / 44;
      const [x, y] = point(leader, fraction);
      const base = ease(progress(y, 14, 0));
      const flare = Math.exp(-((y + 1) ** 2) / 165);
      const taper = Math.max(.18, (1 - fraction) ** 1.42);
      const width = (.9 + wood * (6.8 + flare * 11) * base) * taper;
      const tip = .13 + ease(progress(length - fraction, 0, .076)) * .87;
      left.push([x - width * tip * .95, y]);
      right.push([x + width * tip * (1.06 + Math.sin(fraction * 43) * .07), y]);
    }
    const stem = new Path2D();
    for (const [x, y] of left.concat(right.reverse())) stem.lineTo(x, y);
    stem.closePath();
    const bark = ink.createLinearGradient(-14, 0, 14, 0);
    bark.addColorStop(0, "#917e56");
    bark.addColorStop(.45, "#655236");
    bark.addColorStop(1, "#3c3427");
    fill(ink, stem, "#71834c");
    ink.save();
    ink.globalAlpha = wood;
    fill(ink, stem, bark);
    stroke(ink, stem, "#4a3c2e", .68);
    ink.clip(stem);
    for (let index = 0; index < 12; index++) {
      const x = index * 2.25 - 13;
      const groove = new Path2D();
      groove.moveTo(x, 7 - index % 4);
      groove.bezierCurveTo(x * .24 - 2, -21, x * .24 - 3, -55, x * .13 + 2, -83 - index * 5.2);
      stroke(ink, groove, index % 3 ? "#362b207d" : "#e0bb788f", .62);
    }
    ink.restore();
  }

  function drawYoungLeaves(time, length) {
    for (const [node, side, start, end, size, cotyledon] of youngLeaves) {
      const age = ease(progress(time, start, end)) * ease(progress(length, node, node + .07));
      const remaining = 1 - ease(progress(time, cotyledon ? 4850 : 7700, cotyledon ? 6500 : 10100));
      if (!age || !remaining) continue;
      const [x, y] = point(leader, node);
      const stem = [x, y, x + side * 4, y - 1, x + side * 8, y - 5, x + side * 13, y - 8];
      const [tipX, tipY] = point(stem, age);
      const angle = side > 0 ? -1.24 + .88 * age : -1.94 - .88 * age;
      ink.save();
      ink.globalAlpha = remaining;
      grow(stem, age, 1.3, "#677742", 10);
      leaf(tipX, tipY, size * age, angle, cotyledon ? "#819252" : "#667c46", "#e4dc9a", .24 + age * .76);
      ink.restore();
    }

    const bud = ease(progress(length, .08, .27)) * (1 - ease(progress(time, 7860, 9570)));
    if (bud) {
      const [tipX, tipY] = point(leader, length);
      leaf(tipX, tipY, 8 * bud, -1.37, "#758b4c", "#d7d298", .46);
    }
  }

  function drawBranchLeaves(branchLengths, time) {
    const remaining = 1 - ease(progress(time, 8300, 10350));
    if (!remaining) return;
    ink.save();
    ink.globalAlpha = remaining;
    for (const [index, branch] of boughs.entries()) {
      const length = branchLengths[index];
      const bud = ease(progress(length, .27, .62));
      if (!bud) continue;
      const [tipX, tipY] = point(branch.curve, length);
      const [x, y] = point(branch.curve, Math.max(0, length - .075));
      const angle = Math.atan2(tipY - y, tipX - x);
      leaf(tipX, tipY, 14 * bud, angle + .27, "#7c8e52", "#d9d19a", .32 + bud * .68);
      leaf(x, y, 10 * bud, angle - .83, "#647d44", "#c4c284", .35 + bud * .65);
    }
    ink.restore();
  }

  function drawCanopy(branchLengths, atmosphere, spring, autumn, seasonTime) {
    if (!spring || seasonTime >= 20700) return;
    const greens = ["#35492f", "#4a5b39", "#65774a", "#7e8a50", "#9b9d5d", "#b7ae74"];
    const newLeaves = ["#486344", "#62774b", "#7e9257", "#9aa66a", "#b7b879", "#ced293"];
    const golds = ["#624237", "#835136", "#a36637", "#b98142", "#c79450", "#deb56a"];
    for (const [index, cluster] of foliage.entries()) {
      const branch = branchLengths[cluster.branch];
      const crown = ease(progress(branch, cluster.opening, 1));
      if (!crown) continue;
      const [anchorX, anchorY] = point(boughs[cluster.branch].curve, Math.min(branch, cluster.node));
      const reach = ease(progress(branch, cluster.node, 1));
      const stemX = anchorX + (cluster.x - anchorX) * reach;
      const stemY = anchorY + (cluster.y - anchorY) * reach;
      const breeze = Math.sin(atmosphere / 1450 + cluster.x / 42) * (1.2 + Math.abs(cluster.y) / 100);
      for (const mark of cluster.marks) {
        const opening = ease(progress(crown, mark.delay, .69 + mark.delay));
        if (!opening) continue;
        const bud = ease(progress(spring, mark.delay * 1.15, .63 + mark.delay));
        const fallAt = leafFallTime(mark);
        const fall = progress(seasonTime, fallAt, fallAt + 1450);
        const shade = Math.max(0, Math.min(greens.length - 1, Math.floor(mark.shade * greens.length)));
        const palette = autumn > progress(mark.shade, .21, .98) ? golds : spring < .94 ? newLeaves : greens;
        const spread = reach * (.36 + crown * .64);
        const x = stemX + (mark.x * cluster.radiusX + breeze) * spread;
        const y = stemY + (mark.y * cluster.radiusY + breeze * .32) * spread;
        const size = mark.size * opening * bud;
        if (fall === 0) {
          leaf(x, y, size, mark.angle + (1 - opening) * .63, palette[shade], "#c0ac7275", .33 + .67 * opening);
        } else if (fall < 1 && mark === cluster.marks[index % cluster.marks.length]) {
          const drop = Math.min(-y + 1, 130 + index % 5 * 18) * fall;
          ink.save();
          ink.globalAlpha *= 1 - ease(progress(fall, .65, 1));
          leaf(x + Math.sin(fall * 8 + index) * fall * 22 + fall * 33, y + drop,
            mark.size * 1.26, mark.angle + fall * 5, golds[shade], "#e7c78380");
          ink.restore();
        } else if (fall < .24) {
          leaf(x, y, size * (1 - fall / .24), mark.angle, palette[shade], "#c0ac7275");
        }
      }
    }
  }

  function drawTree(time, atmosphere, spring, autumn, winter, seasonTime) {
    const growth = progress(time, 1450, 9290);
    if (!growth) return;
    const length = growth * (.72 + .28 * Math.sin(growth * Math.PI / 2));
    const wood = ease(progress(time, 3910, 10900));
    ink.save();
    ink.translate(origin, ground);
    drawLeader(length, wood);

    const branchLengths = [];
    for (const { curve, parent, node, start, end, weight } of boughs) {
      const parentLength = parent < 0 ? length : branchLengths[parent];
      const branch = ease(progress(time, start, end)) * ease(progress(parentLength, node, node + .115));
      branchLengths.push(branch);
      if (!branch) continue;
      const thickness = weight * (.25 + wood * .75);
      if (wood < 1) {
        grow(curve, branch, thickness, "#657747");
        ink.globalAlpha = wood;
      }
      grow(curve, branch, thickness, "#453b27");
      const upperBark = curve.map((coordinate, index) => index % 2 ? coordinate - thickness * .17 : coordinate);
      grow(upperBark, branch, thickness * .13, "#a28955");
      ink.globalAlpha = 1;
      if (winter > 0) {
        ink.save();
        ink.globalAlpha = winter * .86;
        grow(upperBark, branch, weight * .15, "#d5dcca");
        ink.restore();
      }
    }
    for (const { curve, branch, node } of twigs) {
      grow(curve, ease(progress(branchLengths[branch], node, node + .13)), 1.25, "#665842", 11);
    }
    drawYoungLeaves(time, length);
    drawBranchLeaves(branchLengths, time);
    drawCanopy(branchLengths, atmosphere, spring, autumn, seasonTime);
    ink.restore();
  }

  function drawAir(phase, night, winter) {
    ink.save();
    for (const [index, mote] of spores.entries()) {
      const travel = (index / spores.length + phase) % 1;
      const x = mote.x + Math.sin(travel * 6 + mote.phase) * 23;
      const y = ground - 8 - travel * (48 + mote.size * 63);
      ink.globalAlpha = Math.sin(travel * Math.PI) * (.14 + night * .56) * (1 - winter);
      star(ink, x, y, mote.size * .9, "#f8e5b1");
      if (winter) {
        const snow = (index / spores.length + phase * 2) % 1;
        ink.globalAlpha = winter * Math.sin(snow * Math.PI) * (.39 + mote.size * .23);
        const snowX = (mote.x * 1.5 + 51 * snow) % width;
        star(ink, snowX + Math.sin(snow * 6 + mote.phase) * 12, 10 + (ground - 10) * snow,
          mote.size * .85, "#f1ecda");
      }
    }
    ink.restore();
  }

  function draw(time) {
    const germinating = time < introDuration;
    const growthTime = Math.min(time, introDuration);
    const seasonTime = germinating ? springEntry : (time - introDuration + springEntry) % seasonDuration;
    const phase = seasonTime / seasonDuration;
    const opening = germinating ? ease(progress(time, 4700, introDuration)) : 1;
    const winter = Math.max(1 - ease(progress(seasonTime, 250, 3150)), ease(progress(seasonTime, 17900, 21000)));
    const spring = ease(progress(seasonTime, 800, 6100)) * opening;
    const autumn = ease(progress(seasonTime, 11600, 15500));
    const twilight = (.57 + winter * .36 + autumn * (1 - winter) * .2) * (.14 + .86 * opening);
    const atmosphere = Math.sin((phase - springEntry / seasonDuration) * Math.PI * 2) * 3800;
    ink.drawImage(landscape, 0, 0, width, height);
    ink.lineCap = "round";
    drawTwilight(phase - (1 - opening) * .14, twilight);
    if (winter) {
      ink.save();
      ink.globalAlpha = winter;
      ink.drawImage(frost, 0, 0, width, height);
      ink.restore();
    }
    drawSoilLife(atmosphere);
    ink.save();
    ink.clip(soil);
    for (const [curve, start, end, weight] of rootNetwork) {
      const growth = progress(growthTime, start, end);
      const steps = weight > 2 ? 26 : 12;
      const thickness = weight * (.28 + .72 * ease(progress(growthTime, start, Math.min(introDuration, end + 450))));
      grow(curve, growth, thickness + 1.15, "#3d2a20", steps);
      grow(curve, growth, thickness * .74, weight > 3 ? "#c79c64" : "#b18758", steps);
    }
    for (let index = 0; index < rootlets.length; index += 3) {
      const [curve, start, end] = rootlets[index];
      const growth = progress(growthTime, start, end);
      const fraction = (index / rootlets.length + phase * 3) % 1;
      if (fraction > growth) continue;
      const [x, y] = point(curve, fraction);
      ink.globalAlpha = twilight * Math.sin(fraction * Math.PI) * .7;
      star(ink, x, y, .6 + index % 4 * .15, "#f6d89b");
    }
    if (germinating && growthTime < 4950) drawSeed(growthTime);
    ink.restore();
    drawTree(growthTime, atmosphere, spring, autumn, winter, seasonTime);
    drawAir(phase, twilight, winter);

    ink.save();
    ink.globalAlpha = (1 - twilight) * (1 - winter);
    for (let index = 0; index < 3; index++) {
      const x = 112 + index * 21 + atmosphere / 180;
      const y = 145 - index * 6 + Math.sin(atmosphere / 2200 + index) * 4;
      const wings = 3 + Math.sin(atmosphere / 210 + index) * 1.55;
      const bird = new Path2D();
      bird.moveTo(x - 5, y - wings);
      bird.quadraticCurveTo(x - 2, y - wings, x, y);
      bird.quadraticCurveTo(x + 2, y - wings, x + 6, y - wings - 1);
      stroke(ink, bird, "#514332b3", .9);
    }
    ink.restore();
    ink.drawImage(rim, 0, 0, width, height);
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let frame;
  let previous;
  let elapsed = seedPlateElapsed;
  let inView = false;

  function sceneTime() {
    const opening = 1 - (1 - progress(elapsed, 0, 1000)) ** 2;
    return elapsed * playbackRate + 1050 * opening;
  }

  function tick(now) {
    elapsed += previous === undefined ? 0 : now - previous;
    previous = now;
    draw(sceneTime());
    frame = requestAnimationFrame(tick);
  }

  function syncPlayback() {
    cancelAnimationFrame(frame);
    frame = undefined;
    previous = undefined;
    if (!reducedMotion.matches && inView && !document.hidden) frame = requestAnimationFrame(tick);
  }

  function updateMotionPreference() {
    draw(reducedMotion.matches ? stillTime : sceneTime());
    syncPlayback();
  }

  engraveLandscape();
  engraveNightSky();
  engraveFrost();
  updateMotionPreference();
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.intersectionRatio >= .2;
    syncPlayback();
  }, { threshold: .2 });
  observer.observe(plate);
  reducedMotion.addEventListener("change", updateMotionPreference);
  document.addEventListener("visibilitychange", syncPlayback);
  return () => {
    seedPlateElapsed = elapsed;
    cancelAnimationFrame(frame);
    observer.disconnect();
    reducedMotion.removeEventListener("change", updateMotionPreference);
    document.removeEventListener("visibilitychange", syncPlayback);
  };
}
