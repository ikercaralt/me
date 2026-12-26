const $ = (id) => document.getElementById(id);

const timeCanvas = $('sig-time');
const fftCanvas = $('sig-fft');
const tCtx = timeCanvas ? timeCanvas.getContext('2d') : null;
const fCtx = fftCanvas ? fftCanvas.getContext('2d') : null;

const N = 256;
const FS = 128;

function seededNoise(i) {
  const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return (s - Math.floor(s)) * 2 - 1;
}

function fftMagnitude(signal) {
  const re = new Float64Array(N);
  const im = new Float64Array(N);
  for (let i = 0; i < N; i++) re[i] = signal[i];

  let j = 0;
  for (let i = 1; i < N; i++) {
    let bit = N >> 1;
    while (j & bit) {
      j ^= bit;
      bit >>= 1;
    }
    j ^= bit;
    if (i < j) {
      const tr = re[i]; re[i] = re[j]; re[j] = tr;
      const ti = im[i]; im[i] = im[j]; im[j] = ti;
    }
  }

  for (let size = 2; size <= N; size <<= 1) {
    const half = size >> 1;
    const step = (-2 * Math.PI) / size;
    for (let i = 0; i < N; i += size) {
      for (let k = 0; k < half; k++) {
        const ang = step * k;
        const wr = Math.cos(ang);
        const wi = Math.sin(ang);
        const even = i + k;
        const odd = even + half;
        const tr = wr * re[odd] - wi * im[odd];
        const ti = wr * im[odd] + wi * re[odd];
        re[odd] = re[even] - tr;
        im[odd] = im[even] - ti;
        re[even] += tr;
        im[even] += ti;
      }
    }
  }

  const mags = new Float64Array(N / 2);
  for (let k = 0; k < N / 2; k++) {
    mags[k] = (2 * Math.hypot(re[k], im[k])) / N;
  }
  return mags;
}

function movingAverageZeroPhase(sig, windowSize) {
  const half = Math.floor(windowSize / 2);
  const out = new Float64Array(sig.length);
  for (let i = 0; i < sig.length; i++) {
    let sum = 0;
    let count = 0;
    for (let k = -half; k <= half; k++) {
      const idx = i + k;
      if (idx >= 0 && idx < sig.length) {
        sum += sig[idx];
        count++;
      }
    }
    out[i] = count > 0 ? sum / count : sig[i];
  }
  return out;
}

function computeSnrDb(clean, measured) {
  let sigPow = 0;
  let errPow = 0;
  for (let i = 0; i < clean.length; i++) {
    sigPow += clean[i] * clean[i];
    const diff = measured[i] - clean[i];
    errPow += diff * diff;
  }
  if (errPow < 1e-9) return 99.9;
  return 10 * Math.log10(sigPow / errPow);
}

function drawTime(raw, filtered) {
  if (!tCtx) return;
  const w = timeCanvas.width;
  const h = timeCanvas.height;
  tCtx.fillStyle = '#0a0d12';
  tCtx.fillRect(0, 0, w, h);

  tCtx.strokeStyle = '#1c2330';
  tCtx.lineWidth = 1;
  tCtx.beginPath();
  tCtx.moveTo(0, h / 2);
  tCtx.lineTo(w, h / 2);
  tCtx.stroke();

  let maxAbs = 1;
  for (let i = 0; i < raw.length; i++) {
    const v = Math.max(Math.abs(raw[i]), Math.abs(filtered[i]));
    if (v > maxAbs) maxAbs = v;
  }
  const scaleY = (h * 0.42) / maxAbs;

  const plot = (arr, color, width) => {
    tCtx.strokeStyle = color;
    tCtx.lineWidth = width;
    tCtx.beginPath();
    for (let i = 0; i < arr.length; i++) {
      const x = (i / (arr.length - 1)) * w;
      const y = h / 2 - arr[i] * scaleY;
      if (i === 0) tCtx.moveTo(x, y);
      else tCtx.lineTo(x, y);
    }
    tCtx.stroke();
  };

  plot(raw, '#5c6678', 1.3);
  plot(filtered, '#35b59a', 2.2);
}

function drawFft(rawMag, filtMag) {
  if (!fCtx) return;
  const w = fftCanvas.width;
  const h = fftCanvas.height;
  fCtx.fillStyle = '#0a0d12';
  fCtx.fillRect(0, 0, w, h);

  let maxMag = 0.2;
  let peakBin = 1;
  for (let k = 1; k < rawMag.length; k++) {
    if (rawMag[k] > maxMag) {
      maxMag = rawMag[k];
      peakBin = k;
    }
  }

  const bins = rawMag.length;
  const barW = Math.max(2, w / bins - 1);
  const padBottom = 22;
  const chartH = h - padBottom - 18;

  for (let k = 1; k < bins; k++) {
    const x = (k / bins) * w;
    const hRaw = (rawMag[k] / maxMag) * chartH;
    const hFilt = (filtMag[k] / maxMag) * chartH;
    fCtx.fillStyle = 'rgba(228, 176, 74, 0.35)';
    fCtx.fillRect(x, h - padBottom - hRaw, barW, hRaw);
    fCtx.fillStyle = '#5d98e8';
    fCtx.fillRect(x, h - padBottom - hFilt, barW, hFilt);
  }

  fCtx.fillStyle = '#7d8798';
  fCtx.font = '10px monospace';
  for (const hz of [0, 16, 32, 48, 64]) {
    const x = Math.min(w - 30, (hz / (FS / 2)) * w);
    fCtx.fillText(hz + 'Hz', x, h - 6);
  }
  const peakHz = ((peakBin * FS) / N).toFixed(1);
  fCtx.fillStyle = '#eceae3';
  fCtx.fillText('PICO DOMINANTE: ' + peakHz + ' Hz  |  CRUDA: OCRE  FILTRADA: COBALTO', 10, 14);
}

function runCell() {
  const f1 = Math.max(1, Math.min(30, Number($('sig-f1').value) || 3));
  const f2 = Math.max(1, Math.min(40, Number($('sig-f2').value) || 14));
  const noiseAmp = Math.max(0, Math.min(2, Number($('sig-noise').value) || 0));
  const winRaw = Math.max(1, Math.min(15, Math.round(Number($('sig-win').value) || 5)));
  const win = winRaw % 2 === 0 ? winRaw + 1 : winRaw;

  const clean = new Float64Array(N);
  const raw = new Float64Array(N);
  for (let i = 0; i < N; i++) {
    const t = i / FS;
    const base = Math.sin(2 * Math.PI * f1 * t);
    clean[i] = base;
    raw[i] = base + 0.45 * Math.sin(2 * Math.PI * f2 * t) + noiseAmp * seededNoise(i);
  }

  const filtered = movingAverageZeroPhase(raw, win);
  const rawMag = fftMagnitude(raw);
  const filtMag = fftMagnitude(filtered);
  const snrRaw = computeSnrDb(clean, raw);
  const snrFilt = computeSnrDb(clean, filtered);

  drawTime(raw, filtered);
  drawFft(rawMag, filtMag);

  $('sig-code').textContent = [
    '# N = ' + N + ' muestras · fs = ' + FS + ' Hz · FFT Radix-2 O(N log N)',
    'x(t) = sin(2π·' + f1 + '·t) + 0.45·sin(2π·' + f2 + '·t) + ' + noiseAmp.toFixed(1) + '·ruido(t)',
    'y(t) = media_movil_centrada(x, ventana=' + win + ')   // fase cero',
    'SNR bruta: ' + snrRaw.toFixed(1) + ' dB  →  SNR filtrada: ' + snrFilt.toFixed(1) + ' dB  (Δ ' + (snrFilt - snrRaw >= 0 ? '+' : '') + (snrFilt - snrRaw).toFixed(1) + ' dB)',
  ].join('\n');
}

if (timeCanvas && fftCanvas) {
  $('sig-run').addEventListener('click', runCell);
  for (const id of ['sig-f1', 'sig-f2', 'sig-noise', 'sig-win']) {
    $(id).addEventListener('keydown', (e) => {
      if (e.key === 'Enter') runCell();
    });
  }
  runCell();
}
