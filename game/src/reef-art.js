// Twin Reef procedural art: one lagoon scene drawn twice. The right panel
// applies the level's difference keys, so every change a player hunts for is
// a deliberate variant of an element drawn here. No images, no fonts, no
// network: pure canvas paths in a 612x500 scene space.

import { SCENE_W, SCENE_H } from './levels.js';

function seededDots(count, seed, x0, x1, y0, y1) {
  const dots = [];
  let s = seed;
  for (let i = 0; i < count; i++) {
    s = (s * 1103515245 + 12345) % 2147483648;
    const rx = s / 2147483648;
    s = (s * 1103515245 + 12345) % 2147483648;
    const ry = s / 2147483648;
    dots.push({ x: x0 + rx * (x1 - x0), y: y0 + ry * (y1 - y0), r: 1.6 + rx * 2.6 });
  }
  return dots;
}

function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function circle(ctx, x, y, r, fill) {
  ellipse(ctx, x, y, r, r, fill);
}

function outline(ctx, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineJoin = 'round';
  ctx.stroke();
}

function drawSun(ctx, t) {
  ctx.save();
  ctx.translate(542, 46);
  ctx.rotate(Math.sin(t * 0.4) * 0.05);
  ctx.strokeStyle = 'rgba(255,190,40,.85)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 34, Math.sin(a) * 34);
    ctx.lineTo(Math.cos(a) * 45, Math.sin(a) * 45);
    ctx.stroke();
  }
  circle(ctx, 0, 0, 28, '#ffd94d');
  outline(ctx, '#f5a623', 3);
  circle(ctx, -9, -4, 3.4, '#8a5a00');
  circle(ctx, 10, -4, 3.4, '#8a5a00');
  ctx.beginPath();
  ctx.arc(0, 3, 11, 0.25, Math.PI - 0.25);
  ctx.strokeStyle = '#8a5a00';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
}

function drawCloud(ctx, x, y, s, extraPuff) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = 'rgba(255,255,255,.96)';
  for (const [cx, cy, r] of [[-34, 6, 20], [-8, -6, 27], [22, 2, 23], [44, 10, 16]]) {
    circle(ctx, cx, cy, r, 'rgba(255,255,255,.96)');
  }
  if (extraPuff) circle(ctx, 4, -26, 19, 'rgba(255,255,255,.98)');
  ctx.fillRect(-52, 4, 112, 18);
  ctx.restore();
}

function drawIslandAndPalm(ctx, pal, alt) {
  ellipse(ctx, 58, 128, 118, 30, pal.sand);
  ellipse(ctx, 52, 120, 104, 30, pal.island);
  ellipse(ctx, 20, 112, 46, 18, '#5cb878');
  // Palm trunk leaning over the water.
  ctx.beginPath();
  ctx.moveTo(70, 116);
  ctx.quadraticCurveTo(76, 84, 94, 58);
  ctx.strokeStyle = '#9a6a3b';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(70, 116);
  ctx.quadraticCurveTo(76, 84, 94, 58);
  ctx.strokeStyle = '#7c5227';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Fronds.
  ctx.strokeStyle = '#2e9e57';
  ctx.lineWidth = 7;
  for (const [dx, dy] of [[-52, -16], [-34, -30], [-6, -36], [26, -30], [48, -12], [52, 10]]) {
    ctx.beginPath();
    ctx.moveTo(94, 56);
    ctx.quadraticCurveTo(94 + dx * 0.6, 56 + dy, 94 + dx, 56 + dy + 20);
    ctx.stroke();
  }
  // Coconuts: three, or one when the difference is active.
  const nuts = alt('coconuts') ? [[88, 70]] : [[80, 68], [92, 74], [86, 60]];
  for (const [nx, ny] of nuts) {
    circle(ctx, nx, ny, 8, '#6b4a2a');
    circle(ctx, nx - 2, ny - 2, 2.6, '#a87c4f');
  }
}

function drawBoat(ctx, level, alt, t) {
  const x = level.boatX;
  const bob = Math.sin(t * 1.3) * 2.5;
  ctx.save();
  ctx.translate(0, bob);
  // Mast and flag.
  ctx.strokeStyle = '#7c5227';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, 108);
  ctx.lineTo(x, 34);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x, 35);
  ctx.lineTo(x + 36, 44);
  ctx.lineTo(x, 54);
  ctx.closePath();
  ctx.fillStyle = alt('flag') ? '#8b5cf6' : '#ef476f';
  ctx.fill();
  outline(ctx, 'rgba(90,30,60,.55)', 2);
  // Sail with a patch.
  ctx.beginPath();
  ctx.moveTo(x + 5, 46);
  ctx.lineTo(x + 46, 100);
  ctx.lineTo(x + 5, 100);
  ctx.closePath();
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  outline(ctx, '#c9d8e2', 2.5);
  circle(ctx, x + 16, 80, 9.5, alt('sailPatch') ? '#06d6a0' : '#ffd166');
  outline(ctx, 'rgba(120,90,20,.5)', 2);
  // Jib on the other side.
  ctx.beginPath();
  ctx.moveTo(x - 5, 52);
  ctx.lineTo(x - 34, 100);
  ctx.lineTo(x - 5, 100);
  ctx.closePath();
  ctx.fillStyle = '#ffe9a8';
  ctx.fill();
  outline(ctx, '#e0c078', 2);
  // Hull.
  ctx.beginPath();
  ctx.moveTo(x - 52, 104);
  ctx.lineTo(x + 56, 104);
  ctx.lineTo(x + 40, 128);
  ctx.lineTo(x - 36, 128);
  ctx.closePath();
  ctx.fillStyle = '#c75146';
  ctx.fill();
  outline(ctx, '#8c322b', 3);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x - 52, 104, 108, 7);
  for (const px of [-28, 0, 28]) {
    circle(ctx, x + px, 119, 5.5, '#ffe9a8');
    outline(ctx, '#8c322b', 2);
  }
  ctx.restore();
}

function drawFish(ctx, x, y, s, body, opts = {}) {
  const flip = opts.flip ? -1 : 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip * s, s);
  // Tail.
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.lineTo(-46, -17);
  ctx.lineTo(-46, 17);
  ctx.closePath();
  ctx.fillStyle = opts.tail || body;
  ctx.fill();
  outline(ctx, 'rgba(20,50,80,.35)', 2);
  // Body.
  ctx.beginPath();
  ctx.ellipse(0, 0, 34, 21, 0, 0, Math.PI * 2);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.save();
  ctx.clip();
  if (opts.stripes) {
    ctx.fillStyle = '#ffffff';
    const bands = opts.stripes === 3 ? [-16, 2, 19] : [-8, 13];
    for (const bx of bands) ctx.fillRect(bx - 5, -22, 10, 44);
    ctx.fillStyle = 'rgba(30,30,30,.75)';
    for (const bx of bands) {
      ctx.fillRect(bx - 7, -22, 2.4, 44);
      ctx.fillRect(bx + 4.6, -22, 2.4, 44);
    }
  }
  if (opts.spots) {
    ctx.fillStyle = 'rgba(255,255,255,.9)';
    const spots = [[-14, -8], [0, 6], [13, -7], [4, -13]].slice(0, opts.spots);
    for (const [sx, sy] of spots) circle(ctx, sx, sy, 4.6, 'rgba(255,255,255,.92)');
  }
  if (opts.marking) {
    ctx.beginPath();
    ctx.ellipse(-2, -3, 24, 11, -0.25, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(10,20,60,.8)';
    ctx.fill();
  }
  ctx.restore();
  ctx.beginPath();
  ctx.ellipse(0, 0, 34, 21, 0, 0, Math.PI * 2);
  outline(ctx, 'rgba(20,50,80,.4)', 2.2);
  // Fin, eye, smile.
  ctx.beginPath();
  ctx.ellipse(-2, 8, 11, 6, 0.6, 0, Math.PI * 2);
  ctx.fillStyle = opts.tail || body;
  ctx.fill();
  circle(ctx, 20, -6, 5.6, '#ffffff');
  circle(ctx, 21.5, -6, 3.1, '#14304a');
  circle(ctx, 22.6, -7.4, 1.2, '#ffffff');
  ctx.beginPath();
  ctx.arc(26, 4, 6, 0.3, 1.7);
  ctx.strokeStyle = 'rgba(20,50,80,.65)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function drawTurtle(ctx, level, alt, t) {
  const { x, y, s } = level.turtle;
  const bob = Math.sin(t * 0.9 + 1) * 4;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(s, s);
  // Flippers, sticking out past the shell rim so she reads as a turtle.
  ellipse(ctx, -58, 30, 26, 12, '#3d9970', 0.7);
  ellipse(ctx, 54, 34, 26, 12, '#3d9970', -0.6);
  ellipse(ctx, -60, -24, 22, 10, '#45ab7d', -0.7);
  ellipse(ctx, 58, -28, 20, 9, '#45ab7d', 0.5);
  // Head.
  circle(ctx, 74, -10, 19, '#57b98a');
  outline(ctx, 'rgba(20,80,55,.5)', 2.2);
  circle(ctx, 76, -13, 4.6, '#ffffff');
  circle(ctx, 77.4, -13, 2.6, '#14304a');
  ctx.beginPath();
  ctx.arc(76, -2, 7, 0.2, 1.8);
  ctx.strokeStyle = 'rgba(20,80,55,.7)';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  circle(ctx, 82, -4, 4, 'rgba(255,150,160,.75)');
  // Shell.
  ctx.beginPath();
  ctx.ellipse(0, 0, 64, 43, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#2e8b62';
  ctx.fill();
  outline(ctx, '#1d5c40', 3.5);
  ctx.beginPath();
  ctx.ellipse(0, -3, 50, 32, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#3aa876';
  ctx.fill();
  // Scute spots: five, or three when the difference is active.
  const spots = [[-30, -14, 11], [-4, -20, 13], [24, -12, 11], [-18, 8, 10], [14, 9, 10]];
  const shown = alt('spots') ? spots.slice(0, 3) : spots;
  for (const [sx, sy, sr] of shown) {
    circle(ctx, sx, sy, sr, '#57c98f');
    outline(ctx, 'rgba(29,92,64,.65)', 2.4);
    circle(ctx, sx, sy, sr * 0.42, '#8fe3b0');
  }
  ctx.restore();
}

function drawJellyfish(ctx, alt, t) {
  const x = 548;
  const y = 198 + Math.sin(t * 1.1) * 5;
  const body = alt('jelly') ? '#4cc9f0' : '#ff8fab';
  const deep = alt('jelly') ? '#4361ee' : '#e75480';
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = deep;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (const tx of [-22, -8, 7, 21]) {
    ctx.beginPath();
    ctx.moveTo(tx, 12);
    ctx.bezierCurveTo(tx - 9, 30, tx + 9, 44, tx - 4, 62);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 12, 31, Math.PI, 0);
  ctx.quadraticCurveTo(18, 22, 0, 15);
  ctx.quadraticCurveTo(-18, 22, -31, 12);
  ctx.closePath();
  ctx.fillStyle = body;
  ctx.globalAlpha = 0.92;
  ctx.fill();
  ctx.globalAlpha = 1;
  outline(ctx, deep, 2.6);
  circle(ctx, -12, -8, 5, 'rgba(255,255,255,.75)');
  circle(ctx, 9, -14, 4, 'rgba(255,255,255,.75)');
  circle(ctx, -7, 0, 3.2, '#40203a');
  circle(ctx, 8, 0, 3.2, '#40203a');
  ctx.beginPath();
  ctx.arc(0, 4, 6, 0.3, Math.PI - 0.3);
  ctx.strokeStyle = '#40203a';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.restore();
}

function drawSeahorse(ctx, t) {
  const x = 148;
  const y = 332 + Math.sin(t * 1.4) * 4;
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#f4a259';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(6, -34);
  ctx.bezierCurveTo(-16, -18, -14, 8, 2, 22);
  ctx.bezierCurveTo(16, 34, 6, 48, -8, 42);
  ctx.stroke();
  ctx.strokeStyle = '#e07f3e';
  ctx.lineWidth = 3;
  for (const ry of [-22, -8, 6, 18]) {
    ctx.beginPath();
    ctx.moveTo(-13, ry);
    ctx.quadraticCurveTo(0, ry + 5, 10, ry);
    ctx.stroke();
  }
  // Head, snout, coronet, fin.
  circle(ctx, 10, -38, 12, '#f4a259');
  ctx.fillStyle = '#f4a259';
  ctx.fillRect(18, -42, 17, 8);
  circle(ctx, 35, -38, 4.5, '#e07f3e');
  ctx.fillStyle = '#ffd166';
  for (const [cx, cy] of [[2, -52], [10, -55], [17, -50]]) {
    ctx.beginPath();
    ctx.moveTo(cx - 4, cy + 7);
    ctx.lineTo(cx, cy - 5);
    ctx.lineTo(cx + 5, cy + 7);
    ctx.closePath();
    ctx.fill();
  }
  ellipse(ctx, -16, -12, 12, 7, 'rgba(255,209,102,.9)', -0.7);
  circle(ctx, 13, -41, 3.6, '#ffffff');
  circle(ctx, 14, -41, 2, '#40260f');
  ctx.restore();
}

function drawCoral(ctx, x, baseY, color, tipColor, seedFlip) {
  const branches = [
    [0, 0, -6, -52, -20, -84], [0, 0, 8, -58, 4, -96], [0, 0, 20, -44, 34, -72],
    [-4, -40, -26, -62, -38, -88], [10, -48, 28, -66, 30, -92], [2, -66, -12, -86, -8, -108],
  ];
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(seedFlip, 1);
  ctx.lineCap = 'round';
  for (const [x0, y0, x1, y1, x2, y2] of branches) {
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(x1, y1, x2, y2);
    ctx.strokeStyle = color;
    ctx.lineWidth = 13;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(x1, y1, x2, y2);
    ctx.strokeStyle = 'rgba(255,255,255,.28)';
    ctx.lineWidth = 4;
    ctx.stroke();
    circle(ctx, x2, y2, 8.5, tipColor);
  }
  ellipse(ctx, 0, 2, 34, 10, color);
  ctx.restore();
}

function drawAnemone(ctx, level, alt, t) {
  // On Sunken Arch the treasure chest owns the middle of the sand.
  const x = level.features.chest ? 164 : 300;
  const y = 466;
  const color = alt('anemone') ? '#ffb52e' : level.palette.anemone;
  ctx.save();
  if (level.features.glow && !alt('anemone')) {
    ctx.shadowColor = '#80ffdb';
    ctx.shadowBlur = 22;
  }
  ellipse(ctx, x, y, 42, 17, color);
  ctx.shadowBlur = 0;
  ctx.strokeStyle = color;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  for (let i = 0; i < 11; i++) {
    const tx = x - 36 + i * 7.2;
    const sway = Math.sin(t * 1.8 + i) * 4;
    ctx.beginPath();
    ctx.moveTo(tx, y - 6);
    ctx.quadraticCurveTo(tx + sway, y - 26, tx + sway * 1.6, y - 38 - (i % 3) * 5);
    ctx.stroke();
    circle(ctx, tx + sway * 1.6, y - 40 - (i % 3) * 5, 4.6, '#ffffff');
  }
  ctx.restore();
}

function drawSeaweed(ctx, x, baseY, height, t, phase) {
  ctx.strokeStyle = '#1f9d63';
  ctx.lineCap = 'round';
  for (const [off, h, w] of [[-14, 0.78, 9], [0, 1, 11], [14, 0.66, 8]]) {
    const sway = Math.sin(t * 1.2 + phase + off) * 7;
    ctx.beginPath();
    ctx.moveTo(x + off, baseY);
    ctx.bezierCurveTo(x + off - 12, baseY - height * h * 0.4, x + off + 12 + sway, baseY - height * h * 0.7, x + off + sway, baseY - height * h);
    ctx.lineWidth = w;
    ctx.stroke();
    ctx.strokeStyle = '#27b873';
  }
}

function drawSeaweedFlower(ctx, t) {
  const x = 576 + Math.sin(t * 1.2 + 2) * 5;
  const y = 390;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    ellipse(ctx, x + Math.cos(a) * 11, y + Math.sin(a) * 11, 9, 6.5, '#ff8fab', a);
  }
  circle(ctx, x, y, 7, '#ffd94d');
  outline(ctx, '#e0a800', 2);
}

function drawStarfish(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.35);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 === 0 ? 27 : 12;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = '#ff9e2c';
  ctx.fill();
  outline(ctx, '#d97a16', 2.6);
  for (const [dx, dy] of [[0, 0], [-11, -6], [11, -5], [-7, 10], [8, 10]]) {
    circle(ctx, dx, dy, 3, '#ffe0b3');
  }
  ctx.restore();
}

function drawShell(ctx, alt) {
  const x = 468;
  const y = 470;
  const open = alt('pearl');
  const body = alt('shell') ? '#12b5a5' : '#ffd9c0';
  const rib = alt('shell') ? '#0a7d71' : '#e8a87c';
  if (open) {
    ctx.save();
    ctx.translate(x - 4, y - 12);
    ctx.rotate(-0.75);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 27, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = '#ffd9c0';
    ctx.fill();
    outline(ctx, '#e8a87c', 2.6);
    ctx.restore();
    circle(ctx, x + 2, y - 14, 10, '#ffffff');
    outline(ctx, '#d8c9d8', 2);
    circle(ctx, x - 1, y - 18, 3.4, '#f3e8ff');
  }
  ctx.beginPath();
  ctx.moveTo(x - 29, y + 8);
  ctx.arc(x, y + 8, 29, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = body;
  ctx.fill();
  outline(ctx, rib, 2.8);
  ctx.strokeStyle = rib;
  ctx.lineWidth = 3;
  for (const a of [-1.15, -0.6, 0, 0.6, 1.15]) {
    ctx.beginPath();
    ctx.moveTo(x, y + 8);
    ctx.lineTo(x + Math.sin(a) * 27, y + 8 - Math.cos(a) * 27);
    ctx.stroke();
  }
}

function drawCrab(ctx, t) {
  const x = 398;
  const y = 472;
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#d64541';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(side * 18, 4 + i * 3);
      ctx.lineTo(side * (32 + i * 4), 12 + i * 4);
      ctx.stroke();
    }
    const lift = Math.sin(t * 2.4 + side) * 3;
    circle(ctx, side * 30, -14 + lift, 11, '#ef6351');
    outline(ctx, '#b23a30', 2.4);
    ctx.beginPath();
    ctx.moveTo(side * 30, -14 + lift);
    ctx.lineTo(side * 39, -22 + lift);
    ctx.lineTo(side * 31, -6 + lift);
    ctx.closePath();
    ctx.fillStyle = '#ffd9d2';
    ctx.fill();
  }
  ellipse(ctx, 0, 0, 24, 15, '#ef6351');
  outline(ctx, '#b23a30', 2.6);
  for (const ex of [-8, 8]) {
    ctx.beginPath();
    ctx.moveTo(ex, -12);
    ctx.lineTo(ex, -22);
    ctx.strokeStyle = '#d64541';
    ctx.lineWidth = 3.4;
    ctx.stroke();
    circle(ctx, ex, -25, 5, '#ffffff');
    circle(ctx, ex, -25, 2.6, '#402020');
  }
  ctx.restore();
}

function drawArchAndChest(ctx, level, alt, part) {
  const pal = level.palette;
  if (part === 'arch' && level.features.arch) {
    // Columns.
    for (const cx of [222, 356]) {
      ctx.fillStyle = pal.rock;
      ctx.fillRect(cx, 238, 34, 202);
      ctx.fillStyle = '#93a7ba';
      ctx.fillRect(cx - 5, 226, 44, 16);
      ctx.fillRect(cx - 5, 428, 44, 16);
      ctx.strokeStyle = 'rgba(40,60,80,.45)';
      ctx.lineWidth = 2.4;
      for (let y = 272; y < 430; y += 34) {
        ctx.beginPath();
        ctx.moveTo(cx, y);
        ctx.lineTo(cx + 34, y);
        ctx.stroke();
      }
      ellipse(ctx, cx + 8, 300, 9, 16, 'rgba(46,158,87,.8)');
      ellipse(ctx, cx + 26, 386, 8, 13, 'rgba(46,158,87,.7)');
    }
    // Arch band.
    ctx.beginPath();
    ctx.arc(306, 238, 92, Math.PI, 0);
    ctx.arc(306, 238, 62, 0, Math.PI, true);
    ctx.closePath();
    ctx.fillStyle = pal.rock;
    ctx.fill();
    outline(ctx, 'rgba(40,60,80,.55)', 3);
    ctx.strokeStyle = 'rgba(40,60,80,.4)';
    ctx.lineWidth = 2.4;
    for (let i = 1; i < 6; i++) {
      const a = Math.PI - (i / 6) * Math.PI;
      ctx.beginPath();
      ctx.moveTo(306 + Math.cos(a) * 62, 238 - Math.sin(a) * 62);
      ctx.lineTo(306 + Math.cos(a) * 92, 238 - Math.sin(a) * 92);
      ctx.stroke();
    }
    // Keystone gem, missing when the difference is active.
    if (!alt('gem')) {
      ctx.save();
      ctx.translate(306, 162);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = '#12e0c8';
      ctx.shadowColor = '#12e0c8';
      ctx.shadowBlur = 14;
      ctx.fillRect(-13, -13, 26, 26);
      ctx.restore();
      outline(ctx, '#0a8f7d', 2.6);
      circle(ctx, 300, 156, 4, 'rgba(255,255,255,.9)');
    } else {
      ctx.save();
      ctx.translate(306, 162);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = '#6d8299';
      ctx.fillRect(-13, -13, 26, 26);
      ctx.restore();
    }
  }
  if (part === 'chest' && level.features.chest) {
    const x = 306;
    const y = 452;
    const open = alt('chest');
    if (open) {
      ctx.save();
      ctx.translate(x - 40, y - 16);
      ctx.rotate(-1.15);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(40, 0, 40, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#8a5a2b';
      ctx.fill();
      outline(ctx, '#5f3c17', 3);
      ctx.restore();
      for (const [cx, cy, r] of [[-24, -22, 11], [0, -30, 13], [24, -22, 11], [-10, -16, 10], [14, -15, 10]]) {
        circle(ctx, x + cx, y + cy, r, '#ffd94d');
        outline(ctx, '#d9a400', 2.4);
      }
    } else {
      ctx.beginPath();
      ctx.moveTo(x - 42, y - 14);
      ctx.arc(x, y - 14, 42, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#8a5a2b';
      ctx.fill();
      outline(ctx, '#5f3c17', 3);
    }
    ctx.fillStyle = '#a06a33';
    ctx.fillRect(x - 42, y - 14, 84, 40);
    outline(ctx, '#5f3c17', 3);
    ctx.fillStyle = '#5f3c17';
    ctx.fillRect(x - 42, y + 2, 84, 6);
    ctx.fillRect(x - 5, y - 14, 10, 40);
    circle(ctx, x, y + 4, 9, '#ffd94d');
    outline(ctx, '#d9a400', 2.6);
    circle(ctx, x, y + 4, 3.4, '#5f3c17');
  }
}

function drawBubbles(ctx, x, baseY, count, t, phase) {
  for (let i = 0; i < count; i++) {
    const rise = ((t * 14 + i * 27 + phase) % 84);
    const y = baseY - rise;
    if (y < 132) continue;
    const r = 5 + (i % 3) * 2.4;
    ctx.beginPath();
    ctx.arc(x + Math.sin(t * 2 + i * 2) * 3, y, r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,.28)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.9)';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    circle(ctx, x - r * 0.35, y - r * 0.35, r * 0.28, 'rgba(255,255,255,.95)');
  }
}

function drawFixedBubbles(ctx, alt) {
  // The hunted column: five still bubbles, or three when the difference is on.
  const all = [[196, 202, 7], [188, 182, 9], [202, 164, 6.5], [192, 146, 8.5], [204, 132, 6]];
  const shown = alt('bubbles') ? [all[0], all[2], all[4]] : all;
  for (const [x, y, r] of shown) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,.3)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.95)';
    ctx.lineWidth = 2;
    ctx.stroke();
    circle(ctx, x - r * 0.35, y - r * 0.35, r * 0.3, '#ffffff');
  }
}

export function drawScene(ctx, level, side, t) {
  const pal = level.palette;
  const keys = new Set(level.diffs.map((d) => d.key));
  const alt = (key) => side === 'right' && keys.has(key);

  // Sky.
  const sky = ctx.createLinearGradient(0, 0, 0, 124);
  sky.addColorStop(0, pal.skyTop);
  sky.addColorStop(1, pal.skyBot);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, SCENE_W, 126);
  drawSun(ctx, t);
  drawCloud(ctx, 150, 40, 0.8, false);
  drawCloud(ctx, 330, 36, 0.95, alt('cloud'));
  drawIslandAndPalm(ctx, pal, alt);

  // Sea.
  const sea = ctx.createLinearGradient(0, 122, 0, SCENE_H);
  sea.addColorStop(0, pal.seaTop);
  sea.addColorStop(1, pal.seaBot);
  ctx.fillStyle = sea;
  ctx.fillRect(0, 122, SCENE_W, SCENE_H - 122);

  // Sun rays slanting through the water.
  ctx.fillStyle = 'rgba(255,255,220,.13)';
  for (const rx of [90, 230, 380, 510]) {
    ctx.beginPath();
    ctx.moveTo(rx, 124);
    ctx.lineTo(rx + 42, 124);
    ctx.lineTo(rx + 96, 440);
    ctx.lineTo(rx + 18, 440);
    ctx.closePath();
    ctx.fill();
  }

  // Distant fish silhouettes.
  ctx.globalAlpha = 0.35;
  drawFish(ctx, 96, 168, 0.55, '#0a5a7a', {});
  drawFish(ctx, 520, 158, 0.5, '#0a5a7a', { flip: true });
  drawFish(ctx, 300, 196, 0.45, '#0a5a7a', {});
  ctx.globalAlpha = 1;

  // Sand floor.
  ctx.beginPath();
  ctx.moveTo(0, 446);
  ctx.bezierCurveTo(140, 428, 300, 452, 430, 440);
  ctx.bezierCurveTo(520, 432, 580, 444, SCENE_W, 438);
  ctx.lineTo(SCENE_W, SCENE_H);
  ctx.lineTo(0, SCENE_H);
  ctx.closePath();
  ctx.fillStyle = pal.sand;
  ctx.fill();
  for (const d of seededDots(46, 1234567 + level.id * 999, 8, 604, 452, 494)) {
    circle(ctx, d.x, d.y, d.r, pal.sandDark);
  }
  ellipse(ctx, 128, 478, 34, 12, pal.rock);
  ellipse(ctx, 500, 486, 42, 13, pal.rock);
  ellipse(ctx, 36, 466, 26, 14, pal.rock);

  // Ruins behind the swimmers; the chest itself is drawn later, in front
  // of the anemone, so its lid and coins stay readable.
  drawArchAndChest(ctx, level, alt, 'arch');

  // Seaweed beds.
  drawSeaweed(ctx, 40, 472, 118, t, 0);
  drawSeaweed(ctx, 252, 476, 84, t, 2.2);
  drawSeaweed(ctx, 576, 474, 104, t, 4.1);
  if (!alt('flower')) drawSeaweedFlower(ctx, t);

  // School of yellow fish, plus the extra one when the difference is on.
  const school = [[262, 282], [300, 308], [258, 332]];
  if (alt('school')) school.push([338, 262]);
  school.forEach(([fx, fy], i) => {
    drawFish(ctx, fx, fy + Math.sin(t * 1.6 + i * 1.4) * 3, 0.62, pal.school, { tail: '#f5a623' });
  });

  // The cast.
  drawFish(ctx, 148, 214 + Math.sin(t * 1.5) * 3, 1.05, pal.clown, {
    stripes: alt('stripes') ? 2 : 3, tail: pal.clown,
  });
  drawFish(ctx, 432, 192 + Math.sin(t * 1.3 + 2) * 3, 1.0, pal.tang, {
    flip: true, tail: '#ffd94d', marking: true,
  });
  drawFish(ctx, 512, 368 + Math.sin(t * 1.4 + 4) * 3, 0.95, pal.purple, {
    flip: true, tail: '#c77dff', spots: alt('fishSpots') ? 2 : 4,
  });
  drawFish(ctx, 104, 368 + Math.sin(t * 1.7 + 1) * 3, 0.72, '#2ec4b6', { tail: '#ffd166' });
  if (alt('tinyFish')) {
    drawFish(ctx, 214, 152, 0.5, '#06d6a0', { tail: '#ffd166' });
  }
  if (!alt('seahorse')) drawSeahorse(ctx, t);
  drawTurtle(ctx, level, alt, t);
  drawJellyfish(ctx, alt, t);

  // Reef furniture on the sand.
  drawCoral(ctx, 72, 474, alt('coralLeft') ? '#8b5cf6' : pal.coralLeft, '#ffe3ee', 1);
  drawCoral(ctx, 542, 476, alt('coralRight') ? '#fb8500' : pal.coralRight,
    alt('coralTips') ? '#ffffff' : '#ffe3ee', -1);
  drawAnemone(ctx, level, alt, t);
  drawArchAndChest(ctx, level, alt, 'chest');
  if (!alt('starfish')) drawStarfish(ctx, 214, 464);
  drawShell(ctx, alt);
  if (!alt('crab')) drawCrab(ctx, t);

  // Bubbles: one hunted column, two ambient ones.
  drawFixedBubbles(ctx, alt);
  drawBubbles(ctx, 470, 446, 4, t, 10);
  drawBubbles(ctx, 96, 430, 3, t, 40);

  // Boat rides on the surface, drawn last so it sits above the waterline.
  drawBoat(ctx, level, alt, t);

  // Surface sparkle line.
  ctx.strokeStyle = 'rgba(255,255,255,.85)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let x = 6; x < SCENE_W; x += 34) {
    const y = 124 + Math.sin(t * 2 + x * 0.05) * 1.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 9, y - 4, x + 18, y);
    ctx.stroke();
  }
}
