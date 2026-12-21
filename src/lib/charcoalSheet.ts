type Point = readonly [number, number];
type Curve = readonly [Point, Point, Point, Point];

const WIDTH = 900;
const HEIGHT = 1160;
let cached: HTMLCanvasElement | undefined;

function randomSource(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function pointOn(curve: Curve, t: number): Point {
  const u = 1 - t;
  const a = u * u * u;
  const b = 3 * u * u * t;
  const c = 3 * u * t * t;
  const d = t * t * t;
  return [
    curve[0][0] * a + curve[1][0] * b + curve[2][0] * c + curve[3][0] * d,
    curve[0][1] * a + curve[1][1] * b + curve[2][1] * c + curve[3][1] * d,
  ];
}

function drawDryStroke(
  ctx: CanvasRenderingContext2D,
  curve: Curve,
  width: number,
  opacity: number,
  random: () => number,
  lightShare = 0.19,
) {
  const count = Math.max(34, Math.round(width * 0.8));
  const phase = random() * Math.PI * 2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.save();
  ctx.globalAlpha = opacity * 0.34;
  ctx.strokeStyle = '#1a1917';
  ctx.lineWidth = width * 0.82;
  ctx.beginPath();
  ctx.moveTo(...curve[0]);
  ctx.bezierCurveTo(...curve[1], ...curve[2], ...curve[3]);
  ctx.stroke();
  ctx.restore();

  for (let i = 0; i < count; i++) {
    const across = (i / (count - 1) - 0.5) * width;
    const edge = Math.sin(Math.PI * i / (count - 1));
    const start = random() * (0.09 + (1 - edge) * 0.19);
    const end = 0.72 + random() * 0.28;
    const wobble = 1.5 + random() * 5.5;
    ctx.strokeStyle = random() > lightShare
      ? `rgba(22,21,19,${(opacity * edge * (0.28 + random() * 0.6)).toFixed(3)})`
      : `rgba(241,238,231,${(opacity * edge * 0.4).toFixed(3)})`;
    ctx.lineWidth = 0.45 + random() * 2.3;
    ctx.beginPath();
    let penDown = false;
    for (let step = 0; step <= 28; step++) {
      const t = start + (end - start) * step / 28;
      const p = pointOn(curve, t);
      const q = pointOn(curve, Math.min(1, t + 0.002));
      const dx = q[0] - p[0];
      const dy = q[1] - p[1];
      const length = Math.hypot(dx, dy) || 1;
      const drift = Math.sin(t * 17 + phase + i * 0.07) * wobble;
      const offset = across + drift;
      const x = p[0] - dy / length * offset;
      const y = p[1] + dx / length * offset;
      if (!penDown) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
      penDown = random() > 0.08;
    }
    ctx.stroke();
  }
}

function drawInkCurve(
  ctx: CanvasRenderingContext2D,
  curve: Curve,
  color: string,
  width: number,
  alpha: number,
) {
  ctx.beginPath();
  ctx.moveTo(...curve[0]);
  ctx.bezierCurveTo(...curve[1], ...curve[2], ...curve[3]);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.globalAlpha = alpha;
  ctx.stroke();
  ctx.globalAlpha = 1;
}

function drawReed(
  ctx: CanvasRenderingContext2D,
  start: Point,
  control: Point,
  end: Point,
  count: number,
  random: () => number,
) {
  ctx.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const bend = Math.sin(t * Math.PI) * (random() * 6 - 3);
    const x = start[0] + (end[0] - start[0]) * t + bend;
    const y = start[1] + (end[1] - start[1]) * t;
    const curve = [
      [x, y],
      [x + (control[0] - start[0]) * 0.18, y + 8],
      [x + (end[0] - control[0]) * 0.16, y - 7],
      [x + random() * 10 - 5, y + random() * 13 - 6],
    ] as Curve;
    drawInkCurve(
      ctx,
      curve,
      '#171614',
      0.45 + random() * 1.1,
      0.12 + random() * 0.27,
    );
  }
}

function drawRelic(ctx: CanvasRenderingContext2D, random: () => number) {
  const silhouette = () => {
    ctx.beginPath();
    ctx.moveTo(224, 686);
    ctx.bezierCurveTo(244, 598, 228, 505, 281, 421);
    ctx.bezierCurveTo(326, 347, 329, 274, 409, 205);
    ctx.bezierCurveTo(457, 162, 521, 177, 559, 220);
    ctx.bezierCurveTo(592, 258, 620, 276, 639, 315);
    ctx.bezierCurveTo(664, 365, 618, 423, 631, 486);
    ctx.bezierCurveTo(646, 564, 615, 647, 560, 702);
    ctx.bezierCurveTo(513, 750, 423, 764, 355, 742);
    ctx.bezierCurveTo(285, 720, 249, 717, 224, 686);
    ctx.closePath();
  };

  ctx.save();
  silhouette();
  ctx.shadowColor = 'rgba(20,18,16,.34)';
  ctx.shadowBlur = 20;
  ctx.shadowOffsetX = 12;
  ctx.shadowOffsetY = 20;
  const body = ctx.createLinearGradient(249, 319, 619, 580);
  body.addColorStop(0, '#767168');
  body.addColorStop(0.24, '#5b5851');
  body.addColorStop(0.57, '#34322f');
  body.addColorStop(1, '#191817');
  ctx.fillStyle = body;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.clip();

  const litPlane = ctx.createLinearGradient(277, 264, 512, 643);
  litPlane.addColorStop(0, 'rgba(232,226,215,.48)');
  litPlane.addColorStop(0.36, 'rgba(193,187,176,.16)');
  litPlane.addColorStop(1, 'rgba(23,22,20,0)');
  ctx.fillStyle = litPlane;
  ctx.fillRect(208, 150, 462, 640);

  // Two broad rubbed planes turn the stone: chalky on the upper left, dense on the right.
  const litFacet = ctx.createLinearGradient(250, 250, 420, 650);
  litFacet.addColorStop(0, 'rgba(240,234,222,.2)');
  litFacet.addColorStop(0.55, 'rgba(214,207,193,.07)');
  litFacet.addColorStop(1, 'rgba(18,17,16,0)');
  ctx.fillStyle = litFacet;
  ctx.beginPath();
  ctx.moveTo(281, 421);
  ctx.bezierCurveTo(326, 347, 329, 274, 409, 205);
  ctx.bezierCurveTo(452, 228, 420, 322, 392, 404);
  ctx.bezierCurveTo(366, 480, 340, 566, 306, 664);
  ctx.bezierCurveTo(274, 648, 250, 616, 232, 570);
  ctx.bezierCurveTo(252, 520, 262, 470, 281, 421);
  ctx.closePath();
  ctx.fill();

  const shadowFacet = ctx.createLinearGradient(430, 360, 640, 700);
  shadowFacet.addColorStop(0, 'rgba(11,10,9,0)');
  shadowFacet.addColorStop(0.45, 'rgba(11,10,9,.24)');
  shadowFacet.addColorStop(1, 'rgba(8,8,7,.46)');
  ctx.fillStyle = shadowFacet;
  ctx.beginPath();
  ctx.moveTo(531, 341);
  ctx.bezierCurveTo(600, 330, 642, 360, 631, 486);
  ctx.bezierCurveTo(646, 564, 615, 647, 560, 702);
  ctx.bezierCurveTo(513, 750, 423, 764, 355, 742);
  ctx.bezierCurveTo(412, 730, 470, 704, 508, 652);
  ctx.bezierCurveTo(548, 592, 548, 512, 512, 446);
  ctx.closePath();
  ctx.fill();

  // Facet grooves turn with the body and stop short of the central cut.
  const grooves: Curve[] = [
    [[259, 624], [281, 519], [282, 415], [344, 330]],
    [[294, 690], [331, 629], [326, 535], [372, 449]],
    [[340, 718], [361, 616], [368, 530], [411, 447]],
    [[372, 245], [420, 294], [429, 347], [417, 387]],
    [[404, 227], [458, 271], [475, 319], [461, 358]],
    [[526, 239], [568, 302], [545, 350], [548, 390]],
    [[603, 334], [573, 385], [589, 432], [602, 470]],
    [[616, 510], [609, 577], [581, 627], [548, 665]],
    [[510, 691], [475, 725], [421, 728], [387, 713]],
  ];
  grooves.forEach((curve, index) => {
    drawInkCurve(
      ctx,
      curve,
      index % 3 === 0 ? '#e0dbd0' : '#141311',
      index % 3 === 0 ? 2.1 : 1.15 + random() * 1.2,
      index % 3 === 0 ? 0.34 : 0.34 + random() * 0.24,
    );
  });

  const hatchCurves: Curve[] = [
    [[278, 506], [304, 493], [326, 476], [345, 447]],
    [[289, 548], [313, 536], [340, 512], [356, 482]],
    [[312, 583], [335, 569], [355, 548], [370, 521]],
    [[556, 454], [577, 471], [591, 500], [594, 530]],
    [[550, 493], [568, 510], [578, 536], [575, 560]],
    [[529, 574], [548, 594], [550, 616], [537, 641]],
  ];
  hatchCurves.forEach((curve) => drawDryStroke(ctx, curve, 3.8 + random() * 2.4, 0.42, random));

  // Rubbed charcoal drag follows the form from the lit shoulder into the base.
  const toothRandom = randomSource(4471);
  const toothBands: Array<[Curve, number, number]> = [
    [[[256, 640], [292, 545], [318, 452], [368, 368]], 18, 0.42],
    [[[284, 694], [318, 604], [336, 528], [384, 442]], 14, 0.36],
    [[[318, 724], [350, 630], [374, 548], [414, 468]], 16, 0.34],
    [[[392, 244], [438, 300], [446, 356], [428, 412]], 15, 0.4],
    [[[452, 214], [492, 268], [502, 320], [486, 368]], 12, 0.32],
    [[[532, 248], [572, 306], [560, 360], [556, 412]], 16, 0.36],
    [[[616, 356], [588, 412], [600, 462], [612, 506]], 14, 0.42],
    [[[622, 520], [612, 580], [588, 632], [552, 672]], 18, 0.46],
    [[[548, 704], [502, 736], [452, 748], [398, 738]], 16, 0.4],
    [[[480, 590], [520, 574], [562, 566], [596, 572]], 12, 0.34],
  ];
  toothBands.forEach(([curve, width, opacity], index) => {
    drawDryStroke(ctx, curve, width, opacity, index % 2 === 0 ? random : toothRandom, 0.07);
  });

  // The opening is a chipped vertical fissure, not a circular mark.
  ctx.beginPath();
  ctx.moveTo(451, 494);
  ctx.lineTo(462, 427);
  ctx.lineTo(506, 354);
  ctx.lineTo(531, 341);
  ctx.lineTo(523, 400);
  ctx.lineTo(493, 470);
  ctx.lineTo(486, 525);
  ctx.lineTo(466, 540);
  ctx.closePath();
  const fissure = ctx.createLinearGradient(463, 434, 524, 463);
  fissure.addColorStop(0, '#070706');
  fissure.addColorStop(0.68, '#0f0e0d');
  fissure.addColorStop(1, '#24221f');
  ctx.fillStyle = fissure;
  ctx.fill();
  drawInkCurve(ctx, [[456, 486], [468, 440], [494, 386], [516, 350]], '#d6cfc2', 1.4, 0.42);
  drawInkCurve(ctx, [[463, 532], [470, 504], [478, 482], [486, 464]], '#b9b1a2', 1.1, 0.34);

  // Chipped cracks leave the fissure and taper into the body.
  const branchCracks: Curve[] = [
    [[503, 356], [478, 328], [452, 312], [421, 300]],
    [[493, 470], [520, 480], [546, 470], [568, 452]],
    [[468, 537], [452, 574], [446, 610], [438, 648]],
  ];
  branchCracks.forEach((curve, index) => {
    drawInkCurve(ctx, curve, '#100f0e', 1.1 + index * 0.25, 0.56);
  });
  drawInkCurve(ctx, [[500, 359], [476, 332], [450, 316], [420, 304]], '#d8d2c6', 0.8, 0.24);
  drawInkCurve(ctx, [[470, 540], [455, 576], [449, 612], [442, 646]], '#c9c2b4', 0.75, 0.2);

  const cutEdges: Curve[] = [
    [[449, 499], [443, 452], [469, 407], [503, 356]],
    [[468, 537], [477, 507], [484, 486], [493, 466]],
    [[508, 351], [526, 333], [541, 334], [552, 352]],
  ];
  cutEdges.forEach((curve, index) => {
    drawDryStroke(ctx, curve, index === 0 ? 5.4 : 2.6, index === 0 ? 0.78 : 0.46, random);
  });

  const chalkCuts: Curve[] = [
    [[317, 381], [349, 335], [375, 308], [399, 286]],
    [[350, 391], [371, 354], [389, 327], [415, 306]],
    [[392, 653], [407, 668], [425, 673], [445, 668]],
    [[547, 629], [529, 659], [507, 677], [489, 686]],
  ];
  chalkCuts.forEach((curve) => drawInkCurve(ctx, curve, '#e7e1d5', 1.25, 0.48));

  // Fine parallel cuts keep the shadows local to each facet.
  for (let band = 0; band < 5; band++) {
    const y = 564 + band * 19;
    drawReed(ctx, [351 + band * 10, y], [410, y - 10], [469 - band * 4, y - 4], 12, random);
  }
  ctx.restore();

  silhouette();
  ctx.strokeStyle = 'rgba(23,22,20,.88)';
  ctx.lineWidth = 3.2;
  ctx.stroke();

  const edgeHighlights: Curve[] = [
    [[247, 654], [250, 560], [258, 484], [287, 434]],
    [[330, 707], [385, 749], [464, 753], [516, 721]],
    [[571, 267], [603, 298], [609, 331], [600, 359]],
    [[617, 523], [611, 581], [583, 628], [557, 652]],
  ];
  edgeHighlights.forEach((curve) => drawDryStroke(ctx, curve, 3.1, 0.52, random));
}

function drawPedestal(ctx: CanvasRenderingContext2D, random: () => number) {
  const shadow = ctx.createLinearGradient(108, 880, 758, 1002);
  shadow.addColorStop(0, 'rgba(31,29,26,0)');
  shadow.addColorStop(0.23, 'rgba(31,29,26,.14)');
  shadow.addColorStop(0.74, 'rgba(31,29,26,.23)');
  shadow.addColorStop(1, 'rgba(31,29,26,0)');
  ctx.fillStyle = shadow;
  ctx.beginPath();
  ctx.moveTo(99, 933);
  ctx.bezierCurveTo(233, 854, 564, 853, 791, 932);
  ctx.bezierCurveTo(632, 1017, 280, 1038, 99, 933);
  ctx.fill();

  const contact = ctx.createRadialGradient(434, 858, 24, 434, 866, 286);
  contact.addColorStop(0, 'rgba(20,19,17,.44)');
  contact.addColorStop(0.55, 'rgba(20,19,17,.2)');
  contact.addColorStop(1, 'rgba(20,19,17,0)');
  ctx.save();
  ctx.translate(434, 866);
  ctx.scale(1, 0.26);
  ctx.translate(-434, -866);
  ctx.fillStyle = contact;
  ctx.beginPath();
  ctx.arc(434, 866, 286, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const slabPath = () => {
    ctx.beginPath();
    ctx.moveTo(222, 760);
    ctx.bezierCurveTo(313, 727, 526, 727, 646, 764);
    ctx.lineTo(625, 822);
    ctx.bezierCurveTo(510, 863, 344, 863, 244, 819);
    ctx.closePath();
  };

  slabPath();
  const stone = ctx.createLinearGradient(256, 748, 595, 843);
  stone.addColorStop(0, '#767168');
  stone.addColorStop(0.45, '#4c4943');
  stone.addColorStop(1, '#292825');
  ctx.fillStyle = stone;
  ctx.fill();

  // Occlusion under the relic and charcoal drag stay inside the slab face.
  ctx.save();
  slabPath();
  ctx.clip();
  const underRelic = ctx.createRadialGradient(436, 746, 12, 436, 756, 236);
  underRelic.addColorStop(0, 'rgba(8,8,7,.66)');
  underRelic.addColorStop(0.5, 'rgba(8,8,7,.32)');
  underRelic.addColorStop(1, 'rgba(8,8,7,0)');
  ctx.fillStyle = underRelic;
  ctx.fillRect(208, 720, 460, 104);
  const slabBands: Curve[] = [
    [[252, 786], [332, 766], [456, 762], [604, 784]],
    [[264, 806], [350, 790], [486, 790], [610, 808]],
    [[292, 828], [380, 820], [492, 822], [592, 826]],
  ];
  slabBands.forEach((curve) => drawDryStroke(ctx, curve, 7.5, 0.34, random, 0.05));
  ctx.restore();

  slabPath();
  ctx.strokeStyle = '#262522';
  ctx.lineWidth = 3;
  ctx.stroke();
  drawInkCurve(ctx, [[238, 765], [330, 738], [500, 738], [630, 766]], '#ded7ca', 1.4, 0.34);

  const faceMarks: Curve[] = [
    [[244, 783], [329, 755], [439, 754], [518, 771]],
    [[260, 798], [349, 775], [470, 777], [603, 791]],
    [[285, 815], [386, 797], [497, 801], [577, 815]],
    [[332, 840], [426, 848], [520, 837], [602, 819]],
  ];
  faceMarks.forEach((curve) => drawDryStroke(ctx, curve, 2.4, 0.43, random));

  for (let chip = 0; chip < 3; chip++) {
    const y = 774 + chip * 17;
    const x = 280 + chip * 69;
    drawInkCurve(ctx, [[x, y], [x + 22, y - 7], [x + 42, y - 5], [x + 58, y + 1]], '#e4ded2', 0.9, 0.31);
  }

  // Short floor strokes extend the scene downward without crossing the subject.
  for (let row = 0; row < 13; row++) {
    const y = 873 + row * 12;
    const left = 145 + random() * 92;
    const right = 465 + random() * 230;
    const curve: Curve = [
      [left, y],
      [left + 80, y + random() * 5],
      [right - 75, y - random() * 5],
      [right, y + random() * 2],
    ];
    drawInkCurve(ctx, curve, '#252320', 0.6 + random() * 1.1, 0.12 + random() * 0.16);
  }

  // Broken chips sit on the same plane and repeat the relic's chipped edge.
  const fragments: Point[][] = [
    [[187, 816], [210, 791], [236, 809], [227, 833], [201, 836]],
    [[650, 802], [671, 780], [694, 793], [691, 820], [664, 825]],
    [[716, 865], [733, 849], [751, 861], [745, 882], [722, 880]],
  ];
  fragments.forEach((points, index) => {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    points.slice(1).forEach((point) => ctx.lineTo(...point));
    ctx.closePath();
    ctx.fillStyle = index === 1 ? '#777269' : '#4b4842';
    ctx.fill();
    ctx.strokeStyle = 'rgba(24,23,21,.68)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    const centerX = points.reduce((sum, point) => sum + point[0], 0) / points.length;
    const centerY = points.reduce((sum, point) => sum + point[1], 0) / points.length;
    const facet = points.map(([x, y]) => [centerX + (x - centerX) * 0.56 - 2, centerY + (y - centerY) * 0.56 - 2]);
    ctx.beginPath();
    ctx.moveTo(facet[0][0], facet[0][1]);
    facet.slice(1).forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.closePath();
    ctx.fillStyle = index === 1 ? 'rgba(214,206,192,.26)' : 'rgba(198,190,176,.18)';
    ctx.fill();
    drawInkCurve(
      ctx,
      [[points[0][0] + 4, points[0][1] + 5], [points[1][0], points[1][1] + 7], [points[2][0] - 5, points[2][1] + 5], [points[3][0] - 3, points[3][1] + 2]],
      '#d4cec2',
      1,
      0.4,
    );
  });
}

export function createCharcoalSheetTexture(): HTMLCanvasElement {
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D is unavailable for the charcoal sheet.');

  const random = randomSource(189311);
  ctx.fillStyle = '#f1eee7';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  const wash = ctx.createRadialGradient(WIDTH * 0.42, HEIGHT * 0.31, 10, WIDTH * 0.42, HEIGHT * 0.31, HEIGHT * 0.86);
  wash.addColorStop(0, 'rgba(255,253,247,0.46)');
  wash.addColorStop(0.52, 'rgba(241,238,231,0.04)');
  wash.addColorStop(1, 'rgba(74,69,61,0.17)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Fine fibre grain keeps the sheet legible without using a flat fill.
  for (let i = 0; i < 6400; i++) {
    const x = random() * WIDTH;
    const y = random() * HEIGHT;
    const alpha = 0.018 + random() * 0.05;
    ctx.strokeStyle = `rgba(58,54,48,${alpha.toFixed(3)})`;
    ctx.lineWidth = 0.35 + random() * 0.8;
    const length = 2 + random() * 17;
    const angle = random() * Math.PI;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle) * length, y + Math.sin(angle) * length);
    ctx.stroke();
  }

  // Two faint pairs of contour studies sit beside the focal object without crossing it.
  const marginStudies: Curve[] = [
    [[67, 506], [118, 491], [168, 455], [214, 441]],
    [[76, 529], [128, 515], [175, 485], [218, 470]],
    [[108, 302], [154, 287], [197, 288], [229, 305]],
    [[111, 319], [155, 306], [192, 309], [221, 326]],
  ];
  marginStudies.forEach((curve, index) => {
    drawInkCurve(ctx, curve, index % 2 === 0 ? '#272522' : '#554f46', 1.1 + random() * 0.8, 0.32);
  });

  // Faint rubbed smudges sit outside the subject and below the note area.
  const smudges: Array<[number, number, number, number, number]> = [
    [176, 742, 104, 44, 0.06],
    [738, 648, 68, 92, 0.05],
    [318, 992, 180, 40, 0.055],
  ];
  smudges.forEach(([cx, cy, rx, ry, alpha]) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    g.addColorStop(0, `rgba(40,37,33,${alpha})`);
    g.addColorStop(1, 'rgba(40,37,33,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  drawRelic(ctx, random);
  drawPedestal(ctx, random);

  // The upper-right patch stays open for the handwritten line on the sheet.
  const noteClearance = ctx.createLinearGradient(WIDTH * 0.69, 0, WIDTH, HEIGHT * 0.25);
  noteClearance.addColorStop(0, 'rgba(241,238,231,0)');
  noteClearance.addColorStop(1, 'rgba(249,246,238,.13)');
  ctx.fillStyle = noteClearance;
  ctx.fillRect(WIDTH * 0.68, HEIGHT * 0.08, WIDTH * 0.32, HEIGHT * 0.19);

  // Two short graphite fragments carry the eye toward the object, away from the note.
  for (let i = 0; i < 46; i++) {
    const x = 187 + random() * 462;
    const y = 310 + random() * 380;
    if (x > WIDTH * 0.69 && y < HEIGHT * 0.28) continue;
    const length = 2 + random() * 9;
    ctx.strokeStyle = `rgba(23,22,20,${(0.07 + random() * 0.19).toFixed(3)})`;
    ctx.lineWidth = 0.45 + random() * 1.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + length, y - length * (0.28 + random() * 0.45));
    ctx.stroke();
  }

  cached = canvas;
  return canvas;
}
