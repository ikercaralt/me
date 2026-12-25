const $ = (id) => document.getElementById(id);

const canvas = $('vis-canvas');
const ctx = canvas ? canvas.getContext('2d', { willReadFrequently: true }) : null;
const video = $('vis-video');
const thrInput = $('vis-thr');
const thrVal = $('vis-thr-val');
const srcLabel = $('vis-source-label');

const PROC_W = 300;
const PROC_H = 140;
const offCanvas = document.createElement('canvas');
offCanvas.width = PROC_W;
offCanvas.height = PROC_H;
const offCtx = offCanvas.getContext('2d', { willReadFrequently: true });

let sourceMode = 'sim';
let filterMode = 'box';
let stream = null;

let okCount = 0;
let badCount = 0;
let bottles = [];
let beltOffset = 0;
let spawnTimer = 0;
let pistonPulse = 0;
let lastFrameTime = performance.now();
let fpsSmooth = 60;

function spawnBottle() {
  const r = Math.random();
  let defect = 'ok';
  if (r > 0.78) defect = 'sin_tapon';
  else if (r > 0.64) defect = 'torcido';
  else if (r > 0.54) defect = 'bajo_nivel';

  bottles.push({
    x: -55,
    y: 122,
    vy: 0,
    w: 44,
    h: 96,
    defect,
    conf: (93 + Math.random() * 6.4).toFixed(1),
    counted: false,
    ejected: false,
  });
}

function setFilter(next) {
  filterMode = next;
  $('vis-filter-raw').classList.toggle('active', next === 'raw');
  $('vis-filter-box').classList.toggle('active', next === 'box');
  $('vis-filter-edge').classList.toggle('active', next === 'edge');
}

function stopCamera() {
  if (stream) {
    stream.getTracks().forEach((tr) => tr.stop());
    stream = null;
  }
  if (video) video.srcObject = null;
}

async function startCamera() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    srcLabel.textContent = 'CÁMARA NO DISPONIBLE (USA #vision ↗)';
    return;
  }
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment', width: { ideal: 640 }, height: { ideal: 320 } },
      audio: false,
    });
    video.srcObject = stream;
    await video.play();
    sourceMode = 'cam';
    srcLabel.textContent = 'WEBCAM EN VIVO · PROCESAMIENTO LOCAL';
    $('vis-mode-cam').classList.add('active');
    $('vis-mode-sim').classList.remove('active');
  } catch (error) {
    console.error('Unable to start the webcam.', error);
    srcLabel.textContent = 'PERMISO BLOQUEADO · ABRE #vision ↗ EN PESTAÑA NUEVA';
    stopCamera();
    sourceMode = 'sim';
    $('vis-mode-sim').classList.add('active');
    $('vis-mode-cam').classList.remove('active');
  }
}

function applySobel(threshold, drawBoxesFromEdges) {
  const img = offCtx.getImageData(0, 0, PROC_W, PROC_H);
  const src = img.data;
  const out = offCtx.createImageData(PROC_W, PROC_H);
  const dst = out.data;

  const gray = new Uint8Array(PROC_W * PROC_H);
  for (let i = 0; i < PROC_W * PROC_H; i++) {
    const p = i * 4;
    gray[i] = (src[p] * 77 + src[p + 1] * 150 + src[p + 2] * 29) >> 8;
  }

  const gridCols = 10;
  const gridRows = 5;
  const cellW = PROC_W / gridCols;
  const cellH = PROC_H / gridRows;
  const cellHits = new Uint16Array(gridCols * gridRows);

  for (let y = 1; y < PROC_H - 1; y++) {
    for (let x = 1; x < PROC_W - 1; x++) {
      const idx = y * PROC_W + x;
      const gx =
        -gray[idx - PROC_W - 1] + gray[idx - PROC_W + 1]
        - 2 * gray[idx - 1]     + 2 * gray[idx + 1]
        - gray[idx + PROC_W - 1] + gray[idx + PROC_W + 1];
      const gy =
        -gray[idx - PROC_W - 1] - 2 * gray[idx - PROC_W] - gray[idx - PROC_W + 1]
        + gray[idx + PROC_W - 1] + 2 * gray[idx + PROC_W] + gray[idx + PROC_W + 1];

      const mag = Math.min(255, Math.abs(gx) + Math.abs(gy));
      const strong = mag > threshold * 2;
      const o = idx * 4;

      if (strong) {
        dst[o] = 236; dst[o + 1] = 234; dst[o + 2] = 227; dst[o + 3] = 255;
        const cx = Math.min(gridCols - 1, Math.floor(x / cellW));
        const cy = Math.min(gridRows - 1, Math.floor(y / cellH));
        cellHits[cy * gridCols + cx]++;
      } else {
        dst[o] = 10; dst[o + 1] = 13; dst[o + 2] = 18; dst[o + 3] = 255;
      }
    }
  }

  if (filterMode === 'edge') {
    offCtx.putImageData(out, 0, 0);
    ctx.drawImage(offCanvas, 0, 0, canvas.width, canvas.height);
    return;
  }

  if (drawBoxesFromEdges) {
    const sx = canvas.width / PROC_W;
    const sy = canvas.height / PROC_H;
    let detected = 0;
    for (let cy = 0; cy < gridRows; cy++) {
      for (let cx = 0; cx < gridCols; cx++) {
        const hits = cellHits[cy * gridCols + cx];
        if (hits > 85) {
          detected++;
          const rx = cx * cellW * sx;
          const ry = cy * cellH * sy;
          ctx.strokeStyle = hits > 180 ? '#e86a33' : '#35b59a';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(rx + 2, ry + 2, cellW * sx - 4, cellH * sy - 4);
        }
      }
    }
    ctx.fillStyle = '#eceae3';
    ctx.font = '11px monospace';
    ctx.fillText('ZONAS DE ALTO CONTRASTE: ' + detected, 14, 22);
  }
}

function drawConveyor(dt) {
  const w = canvas.width;
  const h = canvas.height;
  beltOffset = (beltOffset + 90 * dt) % 40;
  spawnTimer += dt;
  if (spawnTimer > 1.55) {
    spawnTimer = 0;
    spawnBottle();
  }
  pistonPulse = Math.max(0, pistonPulse - dt * 2.8);

  ctx.fillStyle = '#0a0d12';
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#13171e';
  ctx.fillRect(0, 198, w, 46);
  ctx.strokeStyle = '#2d3543';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 198); ctx.lineTo(w, 198);
  ctx.moveTo(0, 244); ctx.lineTo(w, 244);
  ctx.stroke();

  ctx.strokeStyle = '#232a36';
  for (let x = -40 + beltOffset; x < w + 40; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 198);
    ctx.lineTo(x - 10, 244);
    ctx.stroke();
  }

  const gateX = 310;
  ctx.strokeStyle = 'rgba(228, 176, 74, 0.55)';
  ctx.setLineDash([5, 5]);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(gateX, 34);
  ctx.lineTo(gateX, 244);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#e4b04a';
  ctx.font = '10px monospace';
  ctx.fillText('LÍNEA ÓPTICA', gateX - 38, 26);

  ctx.fillStyle = pistonPulse > 0 ? '#e06c75' : '#2d3543';
  ctx.fillRect(gateX - 18, 244, 36, 10 + pistonPulse * 24);

  for (const b of bottles) {
    b.x += 92 * dt;
    if (!b.counted && b.x + b.w / 2 >= gateX) {
      b.counted = true;
      if (b.defect === 'ok') okCount++;
      else {
        badCount++;
        b.ejected = true;
        b.vy = 165;
        pistonPulse = 1;
      }
    }
    if (b.ejected) b.y += b.vy * dt;

    ctx.fillStyle = '#1f2633';
    ctx.strokeStyle = '#a7b0be';
    ctx.lineWidth = 1.5;
    ctx.fillRect(b.x, b.y, b.w, b.h - 20);
    ctx.strokeRect(b.x, b.y, b.w, b.h - 20);

    const fillH = b.defect === 'bajo_nivel' ? 28 : 54;
    ctx.fillStyle = 'rgba(93, 152, 232, 0.38)';
    ctx.fillRect(b.x + 2, b.y + (b.h - 22 - fillH), b.w - 4, fillH);

    ctx.fillStyle = b.defect === 'ok' ? '#eceae3' : '#e06c75';
    ctx.fillRect(b.x + 5, b.y + 34, b.w - 10, 14);

    if (b.defect !== 'sin_tapon') {
      ctx.save();
      ctx.translate(b.x + b.w / 2, b.y - 6);
      if (b.defect === 'torcido') ctx.rotate(0.28);
      ctx.fillStyle = b.defect === 'torcido' ? '#e4b04a' : '#35b59a';
      ctx.fillRect(-10, -7, 20, 12);
      ctx.restore();
    }

    if (filterMode === 'box') {
      const bad = b.defect !== 'ok';
      ctx.strokeStyle = bad ? '#e06c75' : '#35b59a';
      ctx.lineWidth = 1.8;
      ctx.strokeRect(b.x - 5, b.y - 16, b.w + 10, b.h - 2);
      ctx.fillStyle = bad ? '#e06c75' : '#35b59a';
      ctx.font = '9.5px monospace';
      const label = b.defect === 'ok' ? 'OK' : b.defect.replace('_', ' ').toUpperCase();
      ctx.fillText(label + ' ' + b.conf + '%', b.x - 6, b.y - 21);
    }
  }

  bottles = bottles.filter((b) => b.x < w + 80 && b.y < h + 120);
}

function updateStats(dt) {
  const total = okCount + badCount;
  const rate = total > 0 ? ((badCount / total) * 100).toFixed(1) : '0.0';
  fpsSmooth = fpsSmooth * 0.9 + (1 / Math.max(0.001, dt)) * 0.1;
  $('vis-ok').textContent = String(okCount);
  $('vis-bad').textContent = String(badCount);
  $('vis-rate').textContent = rate + '%';
  $('vis-fps').textContent = String(Math.round(fpsSmooth));
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
  lastFrameTime = now;
  const threshold = Number(thrInput.value);
  thrVal.textContent = String(threshold);

  if (sourceMode === 'cam' && video.readyState >= 2) {
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    if (filterMode !== 'raw') {
      offCtx.drawImage(video, 0, 0, PROC_W, PROC_H);
      applySobel(threshold, filterMode === 'box');
    }
  } else {
    drawConveyor(dt);
    if (filterMode === 'edge') {
      offCtx.drawImage(canvas, 0, 0, PROC_W, PROC_H);
      applySobel(threshold, false);
    }
  }

  updateStats(dt);
  requestAnimationFrame(frame);
}

if (canvas && ctx) {
  $('vis-mode-sim').addEventListener('click', () => {
    stopCamera();
    sourceMode = 'sim';
    srcLabel.textContent = 'CINTA SIMULADA';
    $('vis-mode-sim').classList.add('active');
    $('vis-mode-cam').classList.remove('active');
  });
  $('vis-mode-cam').addEventListener('click', () => { void startCamera(); });
  $('vis-filter-raw').addEventListener('click', () => setFilter('raw'));
  $('vis-filter-box').addEventListener('click', () => setFilter('box'));
  $('vis-filter-edge').addEventListener('click', () => setFilter('edge'));
  spawnBottle();
  requestAnimationFrame(frame);
}
