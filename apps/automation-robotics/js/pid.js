const $ = (id) => document.getElementById(id);

const sceneCanvas = $('pid-scene');
const chartCanvas = $('pid-chart');
const sCtx = sceneCanvas ? sceneCanvas.getContext('2d') : null;
const cCtx = chartCanvas ? chartCanvas.getContext('2d') : null;

const spInput = $('pid-sp');
const kpInput = $('pid-kp');
const kiInput = $('pid-ki');
const kdInput = $('pid-kd');

let mode = 'drone';
let pv = 20;
let vel = 0;
let integral = 0;
let prevErr = 0;
let lastOut = 0;
let gustForce = 0;
let peakOvershoot = 0;
let wheelAngle = 0;
let history = [];
const MAX_HIST = 220;

function readParams() {
  const sp = Number(spInput.value);
  const kp = Number(kpInput.value);
  const ki = Number(kiInput.value);
  const kd = Number(kdInput.value);
  $('pid-sp-val').textContent = String(sp);
  $('pid-kp-val').textContent = kp.toFixed(1);
  $('pid-ki-val').textContent = ki.toFixed(2);
  $('pid-kd-val').textContent = kd.toFixed(2);
  return { sp, kp, ki, kd };
}

function resetSim() {
  pv = 18;
  vel = 0;
  integral = 0;
  prevErr = Number(spInput.value) - pv;
  lastOut = 0;
  gustForce = 0;
  peakOvershoot = 0;
  history = [];
}

function setMode(next) {
  mode = next;
  $('pid-mode-drone').classList.toggle('active', next === 'drone');
  $('pid-mode-car').classList.toggle('active', next === 'car');
  resetSim();
}

function applyPreset(kp, ki, kd) {
  kpInput.value = String(kp);
  kiInput.value = String(ki);
  kdInput.value = String(kd);
  resetSim();
}

function stepPhysics() {
  const { sp, kp, ki, kd } = readParams();
  const dt = 1 / 60;
  const err = sp - pv;

  integral = Math.max(-60, Math.min(60, integral + err * dt));
  const deriv = (err - prevErr) / dt;
  prevErr = err;

  const rawOut = kp * err + ki * integral + kd * deriv;
  const control = Math.max(-180, Math.min(260, rawOut));
  lastOut = control;

  const drag = mode === 'drone' ? 1.55 : 2.1;
  const load = mode === 'drone' ? 22 : 34;
  const accel = (control - load - drag * vel + gustForce) * (mode === 'drone' ? 0.55 : 0.42);
  gustForce *= 0.94;

  vel += accel * dt;
  pv += vel * dt;

  if (pv < 0) { pv = 0; vel = Math.max(0, vel * -0.25); }
  if (pv > 100) { pv = 100; vel = Math.min(0, vel * -0.25); }

  if (pv > sp) {
    const pct = sp > 0 ? ((pv - sp) / sp) * 100 : 0;
    if (pct > peakOvershoot) peakOvershoot = pct;
  }

  wheelAngle += Math.max(1.5, pv * 0.14) * dt;
  history.push({ sp, pv });
  if (history.length > MAX_HIST) history.shift();

  $('pid-err').textContent = err.toFixed(2);
  $('pid-out').textContent = control.toFixed(1);
  $('pid-over').textContent = peakOvershoot.toFixed(0) + '%';
  const stable = Math.abs(err) < 1.8 && Math.abs(vel) < 3.0;
  const oscillating = history.length > 40 && Math.abs(vel) > 14;
  const stEl = $('pid-state');
  stEl.textContent = stable ? 'ESTABLE' : oscillating ? 'OSCILA' : 'AJUSTA';
  stEl.style.color = stable ? '#35b59a' : oscillating ? '#e06c75' : '#e4b04a';
}

function drawScene() {
  if (!sCtx) return;
  const w = sceneCanvas.width;
  const h = sceneCanvas.height;
  const { sp } = readParams();

  sCtx.clearRect(0, 0, w, h);
  sCtx.fillStyle = '#0a0d12';
  sCtx.fillRect(0, 0, w, h);

  sCtx.strokeStyle = '#1b222e';
  sCtx.lineWidth = 1;
  for (let y = 20; y < h; y += 28) {
    sCtx.beginPath();
    sCtx.moveTo(0, y);
    sCtx.lineTo(w, y);
    sCtx.stroke();
  }

  if (mode === 'drone') {
    const spY = h - 22 - (sp / 100) * (h - 52);
    const pvY = h - 22 - (pv / 100) * (h - 52);

    sCtx.setLineDash([6, 5]);
    sCtx.strokeStyle = '#35b59a';
    sCtx.lineWidth = 1.5;
    sCtx.beginPath();
    sCtx.moveTo(0, spY);
    sCtx.lineTo(w, spY);
    sCtx.stroke();
    sCtx.setLineDash([]);

    sCtx.fillStyle = '#35b59a';
    sCtx.font = '11px monospace';
    sCtx.fillText('SETPOINT ' + sp + '%', 14, spY - 7);

    const cx = w * 0.5;
    const tilt = Math.max(-0.22, Math.min(0.22, vel * 0.004));
    sCtx.save();
    sCtx.translate(cx, pvY);
    sCtx.rotate(tilt);

    const thrust = Math.max(0, Math.min(1, lastOut / 120));
    if (thrust > 0.05) {
      sCtx.fillStyle = 'rgba(232, 106, 51, ' + (0.25 + thrust * 0.55) + ')';
      sCtx.fillRect(-38, 6, 12, 8 + thrust * 24);
      sCtx.fillRect(26, 6, 12, 8 + thrust * 24);
    }

    sCtx.strokeStyle = '#eceae3';
    sCtx.lineWidth = 2.5;
    sCtx.beginPath();
    sCtx.moveTo(-44, 0);
    sCtx.lineTo(44, 0);
    sCtx.stroke();
    sCtx.fillStyle = '#e86a33';
    sCtx.fillRect(-16, -8, 32, 16);
    sCtx.strokeStyle = '#5d98e8';
    sCtx.lineWidth = 2;
    sCtx.beginPath();
    sCtx.moveTo(-56, -7);
    sCtx.lineTo(-22, -7);
    sCtx.moveTo(22, -7);
    sCtx.lineTo(56, -7);
    sCtx.stroke();
    sCtx.restore();

    if (Math.abs(gustForce) > 3) {
      sCtx.fillStyle = '#e4b04a';
      sCtx.font = '11px monospace';
      sCtx.fillText('RAFAGA ' + (gustForce > 0 ? '↑' : '↓'), w - 98, 22);
    }
  } else {
    const startX = 40;
    const endX = w - 40;
    const groundY = h - 34;
    sCtx.strokeStyle = '#434e63';
    sCtx.lineWidth = 2;
    sCtx.beginPath();
    sCtx.moveTo(startX, groundY);
    sCtx.lineTo(endX, groundY - 82);
    sCtx.stroke();

    const spT = sp / 100;
    const spX = startX + (endX - startX) * spT;
    const spY = groundY - 82 * spT;
    sCtx.strokeStyle = '#35b59a';
    sCtx.setLineDash([4, 4]);
    sCtx.beginPath();
    sCtx.moveTo(spX, spY - 38);
    sCtx.lineTo(spX, spY + 6);
    sCtx.stroke();
    sCtx.setLineDash([]);

    const t = pv / 100;
    const carX = startX + (endX - startX) * t;
    const carY = groundY - 82 * t;
    const slope = Math.atan2(-82, endX - startX);

    sCtx.save();
    sCtx.translate(carX, carY);
    sCtx.rotate(slope);
    sCtx.fillStyle = '#e86a33';
    sCtx.fillRect(-22, -24, 44, 16);
    sCtx.fillStyle = '#eceae3';
    sCtx.fillRect(-10, -32, 22, 10);
    sCtx.fillStyle = '#13171e';
    sCtx.strokeStyle = '#eceae3';
    sCtx.lineWidth = 2;
    for (const wx of [-14, 14]) {
      sCtx.beginPath();
      sCtx.arc(wx, -6, 6, 0, Math.PI * 2);
      sCtx.fill();
      sCtx.stroke();
      sCtx.beginPath();
      sCtx.moveTo(wx, -6);
      sCtx.lineTo(wx + Math.cos(wheelAngle * 8) * 5, -6 + Math.sin(wheelAngle * 8) * 5);
      sCtx.stroke();
    }
    sCtx.restore();
  }
}

function drawChart() {
  if (!cCtx) return;
  const w = chartCanvas.width;
  const h = chartCanvas.height;
  cCtx.clearRect(0, 0, w, h);
  cCtx.fillStyle = '#0a0d12';
  cCtx.fillRect(0, 0, w, h);

  cCtx.strokeStyle = '#1c2330';
  cCtx.lineWidth = 1;
  for (let i = 1; i < 4; i++) {
    const y = (h / 4) * i;
    cCtx.beginPath();
    cCtx.moveTo(0, y);
    cCtx.lineTo(w, y);
    cCtx.stroke();
  }

  if (history.length < 2) return;
  const mapY = (val) => h - 14 - (val / 100) * (h - 28);

  cCtx.strokeStyle = '#35b59a';
  cCtx.lineWidth = 1.6;
  cCtx.setLineDash([5, 4]);
  cCtx.beginPath();
  history.forEach((pt, idx) => {
    const x = (idx / (MAX_HIST - 1)) * w;
    if (idx === 0) cCtx.moveTo(x, mapY(pt.sp));
    else cCtx.lineTo(x, mapY(pt.sp));
  });
  cCtx.stroke();
  cCtx.setLineDash([]);

  cCtx.strokeStyle = '#e86a33';
  cCtx.lineWidth = 2.2;
  cCtx.beginPath();
  history.forEach((pt, idx) => {
    const x = (idx / (MAX_HIST - 1)) * w;
    if (idx === 0) cCtx.moveTo(x, mapY(pt.pv));
    else cCtx.lineTo(x, mapY(pt.pv));
  });
  cCtx.stroke();
}

function loop() {
  stepPhysics();
  drawScene();
  drawChart();
  requestAnimationFrame(loop);
}

if (sceneCanvas && chartCanvas) {
  $('pid-mode-drone').addEventListener('click', () => setMode('drone'));
  $('pid-mode-car').addEventListener('click', () => setMode('car'));
  $('pid-gust').addEventListener('click', () => { gustForce = mode === 'drone' ? -130 : -110; });
  $('pid-reset').addEventListener('click', resetSim);
  $('pid-preset-smooth').addEventListener('click', () => applyPreset(2.4, 0.45, 2.2));
  $('pid-preset-fast').addEventListener('click', () => applyPreset(5.5, 1.1, 1.9));
  $('pid-preset-osc').addEventListener('click', () => applyPreset(8.2, 2.2, 0.25));
  resetSim();
  loop();
}
