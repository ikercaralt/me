const $ = (id) => document.getElementById(id);

const statusEl = $('scada-status');
const chartCanvas = $('scada-chart');
const ctx = chartCanvas ? chartCanvas.getContext('2d') : null;
const logEl = $('scada-log');

const ARC_LEN = 170;
const MAX_PLOT = 100;
const MAX_CSV_ROWS = 600;
const TICK_MS = 500;

let pumpOn = true;
let fanOn = true;
let overloadOn = false;

let temp = 44;
let curr = 4.2;
let press = 2.6;

let alarmTemp = false;
let alarmCurr = false;
let alarmPress = false;

let serialPort = null;
let serialReader = null;
let serialActive = false;

const plotBuffer = [];
const csvBuffer = [];
const eventLogs = [];

function nowTime() {
  return new Date().toLocaleTimeString('es-ES', { hour12: false });
}

function addEvent(level, message) {
  eventLogs.unshift('[' + nowTime() + '] [' + level + '] ' + message);
  if (eventLogs.length > 24) eventLogs.pop();
  if (logEl) logEl.textContent = eventLogs.join('\n');
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function setGauge(arcId, valId, value, maxVal, unit, digits) {
  const arc = $(arcId);
  const txt = $(valId);
  const ratio = clamp(value / maxVal, 0, 1);
  if (arc) arc.setAttribute('stroke-dashoffset', String((ARC_LEN * (1 - ratio)).toFixed(1)));
  if (txt) txt.textContent = value.toFixed(digits) + unit;
}

function setLamp(id, level, label) {
  const el = $(id);
  if (!el) return;
  el.className = 'lamp ' + level;
  el.textContent = label;
}

function updateAlarms(t, c, p) {
  if (!alarmTemp && t >= 82) { alarmTemp = true; addEvent('CRIT', 'Alarma sobretemperatura: ' + t.toFixed(1) + ' C'); }
  else if (alarmTemp && t <= 76) { alarmTemp = false; addEvent('INFO', 'Temperatura recuperada: ' + t.toFixed(1) + ' C'); }

  if (!alarmCurr && c >= 12.5) { alarmCurr = true; addEvent('CRIT', 'Sobrecorriente motor: ' + c.toFixed(2) + ' A'); }
  else if (alarmCurr && c <= 11.2) { alarmCurr = false; addEvent('INFO', 'Corriente normalizada: ' + c.toFixed(2) + ' A'); }

  if (!alarmPress && p >= 5.2) { alarmPress = true; addEvent('CRIT', 'Sobrepresión en línea: ' + p.toFixed(2) + ' bar'); }
  else if (alarmPress && p <= 4.7) { alarmPress = false; addEvent('INFO', 'Presión estabilizada: ' + p.toFixed(2) + ' bar'); }

  const tArc = $('g-temp-arc');
  if (tArc) tArc.setAttribute('stroke', alarmTemp ? '#e06c75' : t >= 70 ? '#e4b04a' : '#e86a33');
  setLamp('lamp-temp', alarmTemp ? 'crit' : t >= 70 ? 'warn' : 'ok', alarmTemp ? 'ALARMA' : t >= 70 ? 'ALTA' : 'NORMAL');

  const cArc = $('g-curr-arc');
  if (cArc) cArc.setAttribute('stroke', alarmCurr ? '#e06c75' : c >= 10 ? '#e4b04a' : '#35b59a');
  setLamp('lamp-curr', alarmCurr ? 'crit' : c >= 10 ? 'warn' : 'ok', alarmCurr ? 'SOBRECARGA' : c >= 10 ? 'ELEVADO' : 'NORMAL');

  const pArc = $('g-press-arc');
  if (pArc) pArc.setAttribute('stroke', alarmPress ? '#e06c75' : p >= 4.4 ? '#e4b04a' : '#5d98e8');
  setLamp('lamp-press', alarmPress ? 'crit' : p >= 4.4 ? 'warn' : 'ok', alarmPress ? 'CRÍTICA' : p >= 4.4 ? 'ALTA' : 'ESTABLE');
}

function recordSample(t, c, p, source) {
  temp = t;
  curr = c;
  press = p;

  setGauge('g-temp-arc', 'g-temp-val', t, 120, '°C', 1);
  setGauge('g-curr-arc', 'g-curr-val', c, 18, 'A', 1);
  setGauge('g-press-arc', 'g-press-val', p, 7, ' bar', 2);
  updateAlarms(t, c, p);

  plotBuffer.push({ t, c, p });
  if (plotBuffer.length > MAX_PLOT) plotBuffer.shift();

  csvBuffer.push({
    ts: new Date().toISOString(),
    temp: t.toFixed(2),
    curr: c.toFixed(2),
    press: p.toFixed(2),
    pump: pumpOn ? 1 : 0,
    fan: fanOn ? 1 : 0,
    overload: overloadOn ? 1 : 0,
    alarm: alarmTemp || alarmCurr || alarmPress ? 1 : 0,
    source,
  });
  if (csvBuffer.length > MAX_CSV_ROWS) csvBuffer.shift();

  drawChart();
}

function stepPlant() {
  if (serialActive) return;
  const ambient = 24;
  const targetTemp = ambient
    + (pumpOn ? 18 : 34)
    + (fanOn ? 0 : 28)
    + (overloadOn ? 36 : 0);
  const targetCurr = (pumpOn ? 4.4 : 0.6) + (fanOn ? 1.8 : 0.1) + (overloadOn ? 8.1 : 0);
  const targetPress = (pumpOn ? 2.9 : 0.7) + (overloadOn ? 2.6 : 0) + (temp - ambient) * 0.012;

  const jitter = () => (Math.random() - 0.5) * 0.9;
  const nextTemp = clamp(temp + (targetTemp - temp) * 0.08 + jitter() * 0.6, 18, 118);
  const nextCurr = clamp(curr + (targetCurr - curr) * 0.22 + jitter() * 0.25, 0, 17.8);
  const nextPress = clamp(press + (targetPress - press) * 0.15 + jitter() * 0.08, 0.2, 6.9);

  recordSample(nextTemp, nextCurr, nextPress, 'SIM');
}

function drawSeries(key, maxVal, color) {
  const w = chartCanvas.width;
  const h = chartCanvas.height;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  plotBuffer.forEach((pt, idx) => {
    const x = plotBuffer.length > 1 ? (idx / (MAX_PLOT - 1)) * w : 0;
    const y = h - 18 - clamp(pt[key] / maxVal, 0, 1) * (h - 36);
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
}

function drawChart() {
  if (!ctx) return;
  const w = chartCanvas.width;
  const h = chartCanvas.height;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#0a0d12';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#1b222e';
  ctx.lineWidth = 1;
  for (let i = 1; i <= 4; i++) {
    const y = (h / 5) * i;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  const alarmY = h - 18 - (82 / 120) * (h - 36);
  ctx.strokeStyle = 'rgba(224, 108, 117, 0.35)';
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(0, alarmY);
  ctx.lineTo(w, alarmY);
  ctx.stroke();
  ctx.setLineDash([]);

  drawSeries('t', 120, '#e86a33');
  drawSeries('c', 18, '#35b59a');
  drawSeries('p', 7, '#5d98e8');

  ctx.font = '10.5px monospace';
  ctx.fillStyle = '#e86a33'; ctx.fillText('TEMP (0-120°C)', 12, 15);
  ctx.fillStyle = '#35b59a'; ctx.fillText('CORR (0-18A)', 132, 15);
  ctx.fillStyle = '#5d98e8'; ctx.fillText('PRES (0-7 bar)', 240, 15);
  ctx.fillStyle = '#7d8798'; ctx.fillText('REGISTROS: ' + csvBuffer.length + '/' + MAX_CSV_ROWS, w - 155, 15);
}

async function disconnectSerial() {
  serialActive = false;
  if (serialReader) {
    try {
      await serialReader.cancel();
      serialReader.releaseLock();
    } catch (error) {
      console.error('Failed to stop the USB serial reader.', error);
    } finally {
      serialReader = null;
    }
  }
  if (serialPort) {
    try {
      await serialPort.close();
    } catch (error) {
      console.error('Failed to close the USB serial port.', error);
    } finally {
      serialPort = null;
    }
  }
  statusEl.textContent = 'SIMULADOR EN VIVO · 2 Hz';
  $('scada-serial').classList.remove('active');
  $('scada-serial').textContent = 'Conectar USB';
}

async function toggleSerial() {
  if (serialActive) {
    await disconnectSerial();
    addEvent('INFO', 'Puerto USB desconectado. Volviendo a simulación.');
    return;
  }
  if (!('serial' in navigator)) {
    addEvent('WARN', 'Web Serial solo está disponible en Chrome/Edge de PC.');
    statusEl.textContent = 'SIMULADOR (USB SOLO CHROME/EDGE PC)';
    return;
  }
  try {
    serialPort = await navigator.serial.requestPort();
    await serialPort.open({ baudRate: 115200 });
    serialActive = true;
    statusEl.textContent = 'USB CONECTADO · 115200 baud (temp,curr,press)';
    $('scada-serial').classList.add('active');
    $('scada-serial').textContent = 'Desconectar USB';
    addEvent('INFO', 'Enlace USB iniciado. Esperando trama CSV: temp,curr,press');

    const decoder = new TextDecoderStream();
    serialPort.readable.pipeTo(decoder.writable).catch((error) => {
      console.error('USB serial stream failed.', error);
    });
    serialReader = decoder.readable.getReader();
    let lineBuf = '';

    while (serialActive) {
      const { value, done } = await serialReader.read();
      if (done) break;
      lineBuf += value;
      const lines = lineBuf.split(/\r?\n/);
      lineBuf = lines.pop() || '';
      for (const raw of lines) {
        const parts = raw.trim().split(',').map(Number);
        if (parts.length >= 3 && parts.slice(0, 3).every((n) => Number.isFinite(n))) {
          recordSample(clamp(parts[0], -20, 200), clamp(parts[1], 0, 50), clamp(parts[2], 0, 20), 'USB');
        }
      }
    }
  } catch (e) {
    addEvent('WARN', 'No se pudo abrir USB: ' + (e && e.message ? e.message : 'cancelado'));
    await disconnectSerial();
  }
}

function exportCsv() {
  if (csvBuffer.length === 0) return;
  const header = 'timestamp,temp_C,curr_A,press_bar,pump,fan,overload,alarm,source';
  const rows = csvBuffer.map((r) => [r.ts, r.temp, r.curr, r.press, r.pump, r.fan, r.overload, r.alarm, r.source].join(','));
  const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'scada-telemetria.csv';
  a.click();
  URL.revokeObjectURL(url);
  addEvent('INFO', 'Exportado CSV con ' + csvBuffer.length + ' muestras.');
}

if (chartCanvas) {
  $('scada-toggle-pump').addEventListener('click', (e) => {
    pumpOn = !pumpOn;
    e.currentTarget.classList.toggle('active', pumpOn);
    e.currentTarget.textContent = pumpOn ? 'Bomba ON' : 'Bomba OFF';
    addEvent('CMD', 'Bomba cambiada a ' + (pumpOn ? 'ON' : 'OFF'));
  });
  $('scada-toggle-fan').addEventListener('click', (e) => {
    fanOn = !fanOn;
    e.currentTarget.classList.toggle('active', fanOn);
    e.currentTarget.textContent = fanOn ? 'Ventilador ON' : 'Ventilador OFF';
    addEvent('CMD', 'Ventilador cambiado a ' + (fanOn ? 'ON' : 'OFF'));
  });
  $('scada-toggle-load').addEventListener('click', (e) => {
    overloadOn = !overloadOn;
    e.currentTarget.classList.toggle('active', overloadOn);
    addEvent(overloadOn ? 'WARN' : 'INFO', overloadOn ? 'Sobrecarga industrial activada' : 'Sobrecarga desactivada');
  });
  $('scada-serial').addEventListener('click', () => { void toggleSerial(); });
  $('scada-csv').addEventListener('click', exportCsv);

  addEvent('INFO', 'Sistema SCADA inicializado en modo simulación.');
  for (let i = 0; i < 16; i++) stepPlant();
  window.setInterval(stepPlant, TICK_MS);
}
