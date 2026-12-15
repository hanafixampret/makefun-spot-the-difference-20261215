// Twin Reef game logic: two reef panels, seven differences per level,
// tide-clock timer, combo scoring, hints, magnifier, keyboard reticle,
// level map with stars, and win/lose overlays. Art lives in reef-art.js,
// level data in levels.js, chimes in audio.js.

import { LEVELS, SCENE_W, SCENE_H, DIFFS_PER_LEVEL, MAX_MISTAKES, HINTS_PER_LEVEL, levelByIndex, starsForResult } from './levels.js';
import { drawScene } from './reef-art.js';
import { playFind, playWrong, playHint, playWin, playLose, playClick, toggleMuted } from './audio.js';

const $ = (id) => document.getElementById(id);
const els = {
  levelName: $('level-name'), counter: $('counter'), score: $('score'),
  hearts: $('hearts'), timerBar: $('timer-bar'), timerText: $('timer-text'),
  dots: $('dots'), combo: $('combo'), message: $('message'), status: $('status'),
  overlay: $('overlay'), overlayCard: $('overlay-card'),
  btnHint: $('btn-hint'), btnZoom: $('btn-zoom'), btnPause: $('btn-pause'),
  btnMap: $('btn-map'), btnRestart: $('btn-restart'),
};
const panels = [$('panel-left'), $('panel-right')];
const panelCtx = panels.map((c) => c.getContext('2d'));
const offscreens = panels.map(() => {
  const c = document.createElement('canvas');
  c.width = SCENE_W;
  c.height = SCENE_H;
  return c;
});

const params = new URLSearchParams(location.search);
const pose = params.get('pose');

const progress = loadProgress();
const state = {
  levelIndex: 0,
  found: new Set(),
  mistakes: 0,
  hintsLeft: HINTS_PER_LEVEL,
  hintsUsed: 0,
  score: 0,
  levelStartScore: 0,
  combo: 0,
  lastFindAt: -99,
  timeLeft: 0,
  playing: false,
  paused: false,
  overlayOpen: false,
  zoom: false,
  mouse: [null, null],
  reticle: { panel: 0, x: SCENE_W / 2, y: SCENE_H / 2, active: false },
  hintKey: null,
  hintUntil: 0,
  wrongFlash: null,
  frozenT: pose ? 1.35 : null,
};

function loadProgress() {
  try {
    const raw = localStorage.getItem('twin-reef-progress');
    if (raw) {
      const p = JSON.parse(raw);
      if (Array.isArray(p.stars) && p.stars.length === LEVELS.length) return p;
    }
  } catch { /* storage unavailable: play without persistence */ }
  return { unlocked: 1, stars: LEVELS.map(() => 0) };
}

function saveProgress() {
  try { localStorage.setItem('twin-reef-progress', JSON.stringify(progress)); } catch { /* ignore */ }
}

function level() { return levelByIndex(state.levelIndex); }
function remaining() { return DIFFS_PER_LEVEL - state.found.size; }
function nowSeconds() { return performance.now() / 1000; }

function setMessage(text) {
  els.message.textContent = text;
  els.status.textContent = text;
}

function startLevel(index, keepScore) {
  state.levelIndex = index;
  if (!keepScore) state.score = 0;
  state.levelStartScore = state.score;
  state.found = new Set();
  state.mistakes = 0;
  state.hintsLeft = HINTS_PER_LEVEL;
  state.hintsUsed = 0;
  state.combo = 0;
  state.lastFindAt = -99;
  state.timeLeft = level().seconds;
  state.playing = true;
  state.paused = false;
  state.hintKey = null;
  state.wrongFlash = null;
  hideOverlay();
  setMessage(`Level ${level().id}: find 7 differences in ${level().name}!`);
  updateHud();
}

function updateHud() {
  const lv = level();
  els.levelName.textContent = `Level ${lv.id} · ${lv.name} — ${lv.sub}`;
  els.counter.textContent = `${state.found.size} of ${DIFFS_PER_LEVEL} found · ${remaining()} remaining`;
  els.score.textContent = String(state.score);
  els.hearts.innerHTML = Array.from({ length: MAX_MISTAKES }, (_, i) =>
    `<span class="${i < MAX_MISTAKES - state.mistakes ? '' : 'lost'}">♥</span>`).join('');
  els.dots.innerHTML = lv.diffs.map((d) =>
    `<span class="dot${state.found.has(d.key) ? ' found' : ''}"></span>`).join('');
  els.combo.textContent = state.combo >= 2 ? `COMBO x${state.combo} 🔥` : '';
  els.btnHint.textContent = `Hint (${state.hintsLeft})`;
  els.btnHint.disabled = state.hintsLeft <= 0 || !state.playing;
  els.btnZoom.textContent = `Magnifier: ${state.zoom ? 'On' : 'Off'}`;
  els.btnZoom.classList.toggle('on', state.zoom);
  updateTimerHud();
}

function updateTimerHud() {
  const total = level().seconds;
  const left = Math.max(0, state.timeLeft);
  const mins = Math.floor(left / 60);
  const secs = Math.floor(left % 60);
  els.timerText.textContent = `${mins}:${String(secs).padStart(2, '0')}`;
  els.timerBar.style.width = `${(left / total) * 100}%`;
  const low = left <= 30 && state.playing;
  els.timerBar.classList.toggle('low', low);
  els.timerText.classList.toggle('low', low);
}

function markSpot(panel, x, y) {
  if (!state.playing || state.paused || state.overlayOpen) return;
  const lv = level();
  let best = null;
  let bestDist = Infinity;
  for (const d of lv.diffs) {
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r && dist < bestDist) { best = d; bestDist = dist; }
  }
  if (best && state.found.has(best.key)) {
    setMessage('Already ringed — that one is found. Keep hunting!');
    return;
  }
  if (best) {
    state.found.add(best.key);
    const t = nowSeconds();
    state.combo = (t - state.lastFindAt <= 8) ? state.combo + 1 : 1;
    state.lastFindAt = t;
    const points = 100 * state.combo;
    state.score += points;
    if (state.hintKey === best.key) state.hintKey = null;
    playFind(state.combo);
    if (remaining() === 0) {
      updateHud();
      winLevel();
      return;
    }
    setMessage(`Found it — ${best.label}! +${points} · ${remaining()} remaining`);
    updateHud();
    return;
  }
  // Wrong spot: lose a heart, five seconds and the combo.
  state.mistakes += 1;
  state.combo = 0;
  state.timeLeft -= 5;
  state.score = Math.max(0, state.score - 50);
  state.wrongFlash = { panel, x, y, until: nowSeconds() + 0.7 };
  panels[panel].classList.remove('shake');
  void panels[panel].offsetWidth;
  panels[panel].classList.add('shake');
  playWrong();
  if (state.mistakes >= MAX_MISTAKES) {
    updateHud();
    loseLevel('Out of hearts! The reef keeps its last secrets… this time.');
  } else if (state.timeLeft <= 0) {
    updateHud();
    loseLevel('The tide clock ran out!');
  } else {
    setMessage(`Not there — minus 5 seconds. ${MAX_MISTAKES - state.mistakes} hearts left.`);
    updateHud();
  }
}

function useHint() {
  if (!state.playing || state.paused || state.overlayOpen) return;
  if (state.hintsLeft <= 0) { setMessage('No hints left on this reef.'); return; }
  const target = level().diffs.find((d) => !state.found.has(d.key));
  if (!target) return;
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - 75);
  state.hintKey = target.key;
  state.hintUntil = nowSeconds() + 2.8;
  playHint();
  setMessage('The amber ring circles a hiding place…');
  updateHud();
}

function winLevel() {
  state.playing = false;
  const lv = level();
  const timeBonus = Math.ceil(Math.max(0, state.timeLeft)) * 5;
  state.score += timeBonus;
  const stars = starsForResult(state.mistakes, state.hintsUsed, state.timeLeft, lv.seconds);
  progress.stars[state.levelIndex] = Math.max(progress.stars[state.levelIndex], stars);
  progress.unlocked = Math.max(progress.unlocked, Math.min(LEVELS.length, state.levelIndex + 2));
  saveProgress();
  playWin();
  updateHud();
  const last = state.levelIndex === LEVELS.length - 1;
  showOverlay(`
    <h2>${last ? '🏆 Every Reef Cleared!' : '🎉 Reef Cleared!'}</h2>
    <div id="overlay-stars">${starRow(stars)}</div>
    <p>All 7 differences found in <b>${lv.name}</b>.</p>
    <p>Time bonus +${timeBonus} · Score <b>${state.score}</b></p>
    <div id="overlay-buttons">
      ${last ? '' : '<button class="btn" id="ov-next" type="button">Next Reef →</button>'}
      <button class="btn" id="ov-replay" type="button">Replay</button>
      <button class="btn" id="ov-map" type="button">Reef Map</button>
    </div>`);
  wireOverlayButtons({
    'ov-next': () => startLevel(state.levelIndex + 1, true),
    'ov-replay': () => { state.score = state.levelStartScore; startLevel(state.levelIndex, true); },
    'ov-map': showMap,
  });
  setMessage(`${lv.name} cleared with ${stars} star${stars > 1 ? 's' : ''}!`);
}

function loseLevel(reason) {
  state.playing = false;
  playLose();
  showOverlay(`
    <h2>🌊 Dive Over</h2>
    <p>${reason}</p>
    <p>You found <b>${state.found.size} of ${DIFFS_PER_LEVEL}</b> in ${level().name} · Score <b>${state.score}</b></p>
    <div id="overlay-buttons">
      <button class="btn" id="ov-retry" type="button">Try Again</button>
      <button class="btn" id="ov-map" type="button">Reef Map</button>
    </div>`);
  wireOverlayButtons({
    'ov-retry': () => { state.score = state.levelStartScore; startLevel(state.levelIndex, true); },
    'ov-map': showMap,
  });
  setMessage(reason);
}

function starRow(stars) {
  return [1, 2, 3].map((i) => `<span class="${i <= stars ? '' : 'off'}">★</span>`).join('');
}

function showMap() {
  state.overlayOpen = true;
  const cards = LEVELS.map((lv, i) => {
    const locked = i >= progress.unlocked;
    return `<button class="level-card${locked ? ' locked' : ''}" data-level="${i}" type="button" ${locked ? 'disabled' : ''}>
      <canvas width="252" height="150"></canvas>
      <div class="card-name">${lv.id}. ${lv.name}</div>
      <div class="card-sub">${locked ? '🔒 Clear the reef before to unlock' : lv.sub}</div>
      <div class="card-stars">${starRow(progress.stars[i])}</div>
    </button>`;
  }).join('');
  els.overlayCard.innerHTML = `
    <h2>🗺️ Reef Map</h2>
    <p>Four reefs, seven differences each. Total score <b>${state.score}</b></p>
    <div id="level-cards">${cards}</div>
    <div id="overlay-buttons"><button class="btn" id="ov-close" type="button">Back to the Reef</button></div>`;
  els.overlay.classList.add('show');
  // Paint each card with a live miniature of its reef.
  const temp = document.createElement('canvas');
  temp.width = SCENE_W;
  temp.height = SCENE_H;
  els.overlayCard.querySelectorAll('.level-card').forEach((card, i) => {
    drawScene(temp.getContext('2d'), LEVELS[i], 'left', 1.35);
    const c = card.querySelector('canvas').getContext('2d');
    c.drawImage(temp, 0, 60, SCENE_W, 364, 0, 0, 252, 150);
    card.addEventListener('click', () => {
      playClick();
      startLevel(i, false);
    });
  });
  $('ov-close').addEventListener('click', () => { playClick(); hideOverlay(); });
}

function showPause() {
  if (!state.playing) return;
  state.paused = true;
  showOverlay(`
    <h2>⏸️ Paused</h2>
    <p>${level().name} · ${state.found.size} of ${DIFFS_PER_LEVEL} found · ${remaining()} remaining</p>
    <p>Keys: arrows aim · Enter marks · Tab switches reef · H hint · Z magnifier · M map</p>
    <div id="overlay-buttons">
      <button class="btn" id="ov-resume" type="button">Resume</button>
      <button class="btn" id="ov-restart" type="button">Restart Reef</button>
      <button class="btn" id="ov-map" type="button">Reef Map</button>
    </div>`);
  wireOverlayButtons({
    'ov-resume': () => { state.paused = false; hideOverlay(); },
    'ov-restart': () => { state.score = state.levelStartScore; startLevel(state.levelIndex, true); },
    'ov-map': () => { state.paused = false; showMap(); },
  });
}

function showOverlay(html) {
  state.overlayOpen = true;
  els.overlayCard.innerHTML = html;
  els.overlay.classList.add('show');
}

function hideOverlay() {
  state.overlayOpen = false;
  els.overlay.classList.remove('show');
}

function wireOverlayButtons(map) {
  for (const [id, fn] of Object.entries(map)) {
    const btn = $(id);
    if (btn) btn.addEventListener('click', () => { playClick(); fn(); });
  }
}

function drawFoundRing(ctx, d, t) {
  const r = Math.max(27, d.r * 0.84);
  ctx.beginPath();
  ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,.95)';
  ctx.lineWidth = 10;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
  ctx.strokeStyle = '#22c55e';
  ctx.lineWidth = 6;
  ctx.stroke();
  const bx = d.x + r * 0.72;
  const by = d.y - r * 0.72;
  ctx.beginPath();
  ctx.arc(bx, by, 13, 0, Math.PI * 2);
  ctx.fillStyle = '#22c55e';
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx - 6, by);
  ctx.lineTo(bx - 1.5, by + 5);
  ctx.lineTo(bx + 6.5, by - 5.5);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
  void t;
}

function drawHintRing(ctx, d, t) {
  const r = d.r + 24 + Math.sin(t * 6) * 5;
  ctx.save();
  ctx.setLineDash([12, 9]);
  ctx.lineDashOffset = -t * 40;
  ctx.beginPath();
  ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffb52e';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.restore();
}

function drawMagnifier(ctx, source, x, y, mirrored) {
  const R = 94;
  const zoom = 1.9;
  ctx.save();
  ctx.globalAlpha = mirrored ? 0.88 : 1;
  ctx.beginPath();
  ctx.arc(x, y, R, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(source,
    x - R / zoom, y - R / zoom, (2 * R) / zoom, (2 * R) / zoom,
    x - R, y - R, 2 * R, 2 * R);
  ctx.restore();
  ctx.beginPath();
  ctx.arc(x, y, R, 0, Math.PI * 2);
  ctx.strokeStyle = mirrored ? 'rgba(255,217,77,.95)' : '#ffffff';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, R + 5, 0, Math.PI * 2);
  ctx.strokeStyle = mirrored ? 'rgba(255,181,46,.7)' : '#0e7fb8';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,70,70,.9)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x - 13, y); ctx.lineTo(x + 13, y);
  ctx.moveTo(x, y - 13); ctx.lineTo(x, y + 13);
  ctx.stroke();
}

function drawReticle(ctx) {
  const { x, y } = state.reticle;
  ctx.save();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(x, y, 24, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#ef476f';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y, 24, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 34, y); ctx.lineTo(x - 12, y);
  ctx.moveTo(x + 12, y); ctx.lineTo(x + 34, y);
  ctx.moveTo(x, y - 34); ctx.lineTo(x, y - 12);
  ctx.moveTo(x, y + 12); ctx.lineTo(x, y + 34);
  ctx.stroke();
  ctx.restore();
}

function render(t) {
  const lv = level();
  const sides = ['left', 'right'];
  for (let p = 0; p < 2; p++) {
    drawScene(offscreens[p].getContext('2d'), lv, sides[p], t);
    const ctx = panelCtx[p];
    ctx.clearRect(0, 0, SCENE_W, SCENE_H);
    ctx.drawImage(offscreens[p], 0, 0);
    for (const d of lv.diffs) {
      if (state.found.has(d.key)) drawFoundRing(ctx, d, t);
    }
    if (state.hintKey && nowSeconds() < state.hintUntil) {
      const d = lv.diffs.find((x) => x.key === state.hintKey);
      if (d) drawHintRing(ctx, d, t);
    }
    if (state.wrongFlash && state.wrongFlash.panel === p && nowSeconds() < state.wrongFlash.until) {
      const { x, y } = state.wrongFlash;
      ctx.strokeStyle = '#ff2e4d';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - 17, y - 17); ctx.lineTo(x + 17, y + 17);
      ctx.moveTo(x + 17, y - 17); ctx.lineTo(x - 17, y + 17);
      ctx.stroke();
    }
  }
  // Magnifier on the hovered panel, mirrored on its twin for comparison.
  if (state.zoom) {
    for (let p = 0; p < 2; p++) {
      if (state.mouse[p]) {
        drawMagnifier(panelCtx[p], offscreens[p], state.mouse[p].x, state.mouse[p].y, false);
        drawMagnifier(panelCtx[1 - p], offscreens[1 - p], state.mouse[p].x, state.mouse[p].y, true);
      }
    }
  }
  if (state.reticle.active) drawReticle(panelCtx[state.reticle.panel]);
}

let lastFrame = performance.now();
function frame(nowMs) {
  const dt = Math.min(0.1, (nowMs - lastFrame) / 1000);
  lastFrame = nowMs;
  if (state.playing && !state.paused && !state.overlayOpen && !pose) {
    state.timeLeft -= dt;
    if (state.combo >= 2 && nowSeconds() - state.lastFindAt > 8) {
      state.combo = 0;
      updateHud();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      updateTimerHud();
      loseLevel('The tide clock ran out!');
    } else {
      updateTimerHud();
    }
  }
  render(state.frozenT ?? nowMs / 1000);
  requestAnimationFrame(frame);
}

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * SCENE_W,
    y: ((event.clientY - rect.top) / rect.height) * SCENE_H,
  };
}

panels.forEach((canvas, p) => {
  canvas.addEventListener('click', (event) => {
    const pt = canvasPoint(canvas, event);
    state.reticle = { panel: p, x: pt.x, y: pt.y, active: false };
    markSpot(p, pt.x, pt.y);
  });
  canvas.addEventListener('mousemove', (event) => {
    state.mouse[p] = canvasPoint(canvas, event);
  });
  canvas.addEventListener('mouseleave', () => { state.mouse[p] = null; });
});

els.btnHint.addEventListener('click', useHint);
els.btnZoom.addEventListener('click', () => {
  state.zoom = !state.zoom;
  playClick();
  setMessage(state.zoom
    ? 'Magnifier on — it mirrors on the twin reef too. Press Z to hide.'
    : 'Magnifier off.');
  updateHud();
});
els.btnPause.addEventListener('click', () => { playClick(); showPause(); });
els.btnMap.addEventListener('click', () => { playClick(); showMap(); });
els.btnRestart.addEventListener('click', () => {
  playClick();
  state.score = state.levelStartScore;
  startLevel(state.levelIndex, true);
});

window.addEventListener('keydown', (event) => {
  const step = event.shiftKey ? 36 : 15;
  const r = state.reticle;
  switch (event.key) {
    case 'ArrowLeft': r.x = Math.max(8, r.x - step); r.active = true; event.preventDefault(); break;
    case 'ArrowRight': r.x = Math.min(SCENE_W - 8, r.x + step); r.active = true; event.preventDefault(); break;
    case 'ArrowUp': r.y = Math.max(8, r.y - step); r.active = true; event.preventDefault(); break;
    case 'ArrowDown': r.y = Math.min(SCENE_H - 8, r.y + step); r.active = true; event.preventDefault(); break;
    case 'Tab': r.panel = 1 - r.panel; r.active = true; event.preventDefault(); break;
    case 'Enter':
    case ' ':
      if (r.active) { markSpot(r.panel, r.x, r.y); event.preventDefault(); }
      break;
    case 'h': case 'H': useHint(); break;
    case 'z': case 'Z': els.btnZoom.click(); break;
    case 'p': case 'P': case 'Escape':
      if (state.paused) { state.paused = false; hideOverlay(); } else showPause();
      break;
    case 'r': case 'R': els.btnRestart.click(); break;
    case 'm': case 'M': showMap(); break;
    case 's': case 'S': setMessage(toggleMuted() ? 'Sound off. Press S to unmute.' : 'Sound on.'); break;
    default: break;
  }
});

// Screenshot poses (?pose=cover|deep|map|win): real renders of the game in
// a mid-hunt state, the same trick the kit starter's shots.json uses.
function applyPose(name) {
  if (name === 'cover') {
    startLevel(0, false);
    for (const k of ['flag', 'stripes', 'shell', 'coralRight']) state.found.add(k);
    state.score = 1450;
    state.combo = 3;
    state.timeLeft = 96;
    setMessage('Nice eye! 3 differences still hide in the reef.');
  } else if (name === 'deep') {
    startLevel(3, false);
    for (const k of ['sailPatch', 'fishSpots']) state.found.add(k);
    state.score = 2680;
    state.combo = 2;
    state.timeLeft = 71;
    state.hintsLeft = 2;
    state.zoom = true;
    state.mouse[1] = { x: 470, y: 352 };
    setMessage('Magnifier mirrors on the twin reef — compare the spots!');
  } else if (name === 'map') {
    progress.unlocked = LEVELS.length;
    progress.stars = [3, 3, 2, 0];
    startLevel(0, false);
    state.score = 4200;
    showMap();
  } else if (name === 'win') {
    startLevel(1, false);
    for (const d of level().diffs) state.found.add(d.key);
    state.score = 2630;
    state.timeLeft = 64;
    state.playing = false;
    setMessage('Turtle Cove cleared with 3 stars!');
    showOverlay(`
      <h2>🎉 Reef Cleared!</h2>
      <div id="overlay-stars">${starRow(3)}</div>
      <p>All 7 differences found in <b>Turtle Cove</b>.</p>
      <p>Time bonus +320 · Score <b>2630</b></p>
      <div id="overlay-buttons">
        <button class="btn" type="button">Next Reef →</button>
        <button class="btn" type="button">Replay</button>
        <button class="btn" type="button">Reef Map</button>
      </div>`);
  }
  updateHud();
}

if (pose) applyPose(pose);
else startLevel(Math.min(progress.unlocked - 1, LEVELS.length - 1), false);
requestAnimationFrame(frame);

// Small handle for automated play-testing in a local browser.
window.__twinReef = {
  snapshot: () => ({
    level: level().name,
    found: state.found.size,
    remaining: remaining(),
    mistakes: state.mistakes,
    hintsLeft: state.hintsLeft,
    score: state.score,
    combo: state.combo,
    timeLeft: Math.round(state.timeLeft),
    playing: state.playing,
    zoom: state.zoom,
    overlayOpen: state.overlayOpen,
    counter: els.counter.textContent,
  }),
  diffs: () => level().diffs.map((d) => ({ key: d.key, x: d.x, y: d.y })),
  startLevel: (i) => startLevel(i, false),
};
