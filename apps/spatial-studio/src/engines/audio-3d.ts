import * as THREE from 'three';
import { FIXED_DT, OrbitRig, createRenderer, disposeTree, type EngineDisposable } from './orbit';
export type AudioMode = 'waterfall' | 'sphere';
export type AudioSourceKind = 'none' | 'synth' | 'mic' | 'file';
export interface AudioTelemetry { sub: number; bass: number; mid: number; high: number; centroidHz: number; beat: boolean; source: AudioSourceKind; }
export interface AudioController extends EngineDisposable { setMode: (m: AudioMode) => void; startSynth: () => Promise<void>; startMic: () => Promise<void>; loadFile: (f: File) => Promise<void>; stopAudio: () => void; }
const GRID = 96;
export function createAudioEngine(container: HTMLElement, onTel: (t: AudioTelemetry) => void): AudioController {
  const renderer = createRenderer(container);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0a0d12);
  const camera = new THREE.PerspectiveCamera(48, container.clientWidth / Math.max(1, container.clientHeight), 0.1, 100);
  const orbit = new OrbitRig(camera, renderer.domElement, { theta: 0.48, phi: 1.02, radius: 10.5, target: [0, 0.5, 0] });
  scene.add(new THREE.AmbientLight(0xeceae3, 0.7));
  const dir = new THREE.DirectionalLight(0xffffff, 1.2); dir.position.set(6, 10, 4); scene.add(dir);
  const wfGeo = new THREE.PlaneGeometry(10, 10, GRID - 1, GRID - 1); wfGeo.rotateX(-Math.PI / 2);
  const wfCols = new Float32Array(GRID * GRID * 3); wfGeo.setAttribute("color", new THREE.BufferAttribute(wfCols, 3));
  const wfMesh = new THREE.Mesh(wfGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, metalness: 0.25, wireframe: false, side: THREE.DoubleSide }));
  scene.add(wfMesh);
  const spGeo = new THREE.SphereGeometry(2.3, GRID - 1, Math.floor(GRID / 2));
  const spBase = new Float32Array((spGeo.attributes.position as THREE.BufferAttribute).array);
  const spMesh = new THREE.Mesh(spGeo, new THREE.MeshStandardMaterial({ color: 0x5d98e8, wireframe: true, roughness: 0.35, metalness: 0.4 }));
  spMesh.visible = false; spMesh.position.y = 1.6; scene.add(spMesh);
  let mode: AudioMode = "waterfall"; let sourceKind: AudioSourceKind = "none";
  let actx: AudioContext | null = null; let analyser: AnalyserNode | null = null;
  let freqBuf = new Uint8Array(1024); let micStream: MediaStream | null = null;
  let audioEl: HTMLAudioElement | null = null; let fileUrl: string | null = null; let synthTimer: number | null = null;
  const history = new Float32Array(GRID * GRID); let avgEnergy = 0.05; let beatFlash = 0;
  const ensureAudio = async () => {
    if (!actx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      actx = new AC(); analyser = actx.createAnalyser(); analyser.fftSize = 2048; analyser.smoothingTimeConstant = 0.78;
      freqBuf = new Uint8Array(analyser.frequencyBinCount);
    }
    if (actx.state === "suspended") await actx.resume();
  };
  const stopAudio = () => {
    if (synthTimer !== null) { window.clearInterval(synthTimer); synthTimer = null; }
    if (micStream) { micStream.getTracks().forEach((t) => t.stop()); micStream = null; }
    if (audioEl) { audioEl.pause(); audioEl.src = ""; audioEl = null; }
    if (fileUrl) { URL.revokeObjectURL(fileUrl); fileUrl = null; }
    sourceKind = "none";
  };
  const startSynth = async () => {
    stopAudio(); await ensureAudio(); if (!actx || !analyser) return;
    const master = actx.createGain(); master.gain.value = 0.25; master.connect(analyser); analyser.connect(actx.destination);
    const notes = [110, 110, 130.81, 146.83, 110, 164.81, 146.83, 130.81]; let step = 0;
    const tick = () => {
      if (!actx) return; const t = actx.currentTime;
      if (step % 4 === 0) {
        const ko = actx.createOscillator(); const kg = actx.createGain();
        ko.frequency.setValueAtTime(140, t); ko.frequency.exponentialRampToValueAtTime(38, t + 0.14);
        kg.gain.setValueAtTime(0.95, t); kg.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
        ko.connect(kg); kg.connect(master); ko.start(t); ko.stop(t + 0.23);
      }
      const bo = actx.createOscillator(); const bf = actx.createBiquadFilter(); const bg = actx.createGain();
      bo.type = "sawtooth"; bo.frequency.setValueAtTime(notes[step % notes.length], t);
      bf.type = "lowpass"; bf.frequency.setValueAtTime(step % 2 === 0 ? 1100 : 620, t);
      bg.gain.setValueAtTime(0.32, t); bg.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      bo.connect(bf); bf.connect(bg); bg.connect(master); bo.start(t); bo.stop(t + 0.19);
      const ao = actx.createOscillator(); const ag = actx.createGain();
      ao.type = "triangle"; ao.frequency.setValueAtTime(notes[(step * 2) % notes.length] * 4, t);
      ag.gain.setValueAtTime(0.14, t); ag.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
      ao.connect(ag); ag.connect(master); ao.start(t); ao.stop(t + 0.12);
      step++;
    };
    tick(); synthTimer = window.setInterval(tick, 185); sourceKind = "synth";
  };
  const startMic = async () => {
    stopAudio(); await ensureAudio(); if (!actx || !analyser) return;
    micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    actx.createMediaStreamSource(micStream).connect(analyser); sourceKind = "mic";
  };
  const loadFile = async (file: File) => {
    stopAudio(); await ensureAudio(); if (!actx || !analyser) return;
    fileUrl = URL.createObjectURL(file); audioEl = new Audio(fileUrl); audioEl.loop = true;
    const node = actx.createMediaElementSource(audioEl); node.connect(analyser); analyser.connect(actx.destination);
    await audioEl.play(); sourceKind = "file";
  };
  const colorRamp = (v: number): [number, number, number] => {
    if (v < 0.25) return [0.08 + v * 1.1, 0.12 + v * 1.8, 0.2 + v * 2.5];
    if (v < 0.55) { const t = (v - 0.25) / 0.3; return [0.36 - t * 0.15, 0.58 + t * 0.12, 0.85 - t * 0.25]; }
    if (v < 0.8) { const t = (v - 0.55) / 0.25; return [0.21 + t * 0.68, 0.7 - t * 0.01, 0.6 - t * 0.3]; }
    const t = (v - 0.8) / 0.2; return [0.89 + t * 0.05, 0.69 - t * 0.28, 0.3 - t * 0.1];
  };
  const onResize = () => { const w = Math.max(1, container.clientWidth); const h = Math.max(1, container.clientHeight); camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h); };
  window.addEventListener('resize', onResize);
  let raf = 0; let prev = performance.now(); let acc = 0; let telAcc = 0; let simT = 0;
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop); const dt = Math.min(0.05, (now - prev) / 1000); prev = now; acc += dt;
    while (acc >= FIXED_DT) { simT += FIXED_DT; acc -= FIXED_DT; }
    let sub = 0; let bass = 0; let mid = 0; let high = 0; let centroidHz = 0;
    if (analyser && sourceKind !== "none") {
      analyser.getByteFrequencyData(freqBuf);
      const sr = actx?.sampleRate ?? 48000; const binHz = sr / analyser.fftSize;
      const band = (lo: number, hi: number) => {
        const a = Math.max(1, Math.floor(lo / binHz)); const b = Math.min(freqBuf.length - 1, Math.ceil(hi / binHz));
        let sum = 0; for (let i = a; i <= b; i++) sum += freqBuf[i]; return sum / (Math.max(1, b - a + 1) * 255);
      };
      sub = band(20, 60); bass = band(60, 250); mid = band(250, 4000); high = band(4000, 20000);
      let num = 0; let den = 0; for (let i = 1; i < freqBuf.length; i++) { num += i * binHz * freqBuf[i]; den += freqBuf[i]; }
      centroidHz = den > 0 ? num / den : 0;
    } else {
      for (let i = 0; i < GRID; i++) freqBuf[i] = Math.round((0.18 + 0.16 * Math.sin(simT * 2.2 + i * 0.22)) * 255 * Math.exp(-i * 0.015));
      sub = 0.2; bass = 0.24; mid = 0.16; high = 0.08; centroidHz = 620;
    }
    const energy = sub * 0.4 + bass * 0.4 + mid * 0.2;
    avgEnergy = avgEnergy * 0.94 + energy * 0.06;
    const beat = energy > Math.max(0.18, avgEnergy * 1.32); if (beat) beatFlash = 1; beatFlash *= 0.9;
    history.copyWithin(GRID, 0, GRID * (GRID - 1));
    for (let x = 0; x < GRID; x++) history[x] = (freqBuf[Math.min(freqBuf.length - 1, Math.floor((x / GRID) * 260))] ?? 0) / 255;
    if (mode === "waterfall") {
      const pos = wfGeo.attributes.position as THREE.BufferAttribute; const colA = wfGeo.attributes.color as THREE.BufferAttribute;
      for (let i = 0; i < GRID * GRID; i++) { const v = history[i]; pos.setY(i, v * 2.9); const [r, g, b] = colorRamp(v); colA.setXYZ(i, r, g, b); }
      pos.needsUpdate = true; colA.needsUpdate = true; wfGeo.computeVertexNormals();
    } else {
      const pos = spGeo.attributes.position as THREE.BufferAttribute; const cnt = pos.count;
      for (let i = 0; i < cnt; i++) {
        const bx = spBase[i * 3]; const by = spBase[i * 3 + 1]; const bz = spBase[i * 3 + 2];
        const v = history[i % (GRID * 2)] * 0.85 + beatFlash * 0.2;
        const sc = 1 + v * 0.45; pos.setXYZ(i, bx * sc, by * sc, bz * sc);
      }
      pos.needsUpdate = true; spMesh.rotation.y += dt * 0.4;
    }
    orbit.update(dt); renderer.render(scene, camera);
    telAcc += dt; if (telAcc >= 0.06) { telAcc = 0; onTel({ sub, bass, mid, high, centroidHz, beat, source: sourceKind }); }
  };
  raf = requestAnimationFrame(loop);
  return {
    setMode: (m) => { mode = m; wfMesh.visible = m === "waterfall"; spMesh.visible = m === "sphere"; },
    startSynth, startMic, loadFile, stopAudio,
    dispose: () => { stopAudio(); if (actx) { void actx.close(); actx = null; } cancelAnimationFrame(raf); orbit.dispose(); window.removeEventListener("resize", onResize); disposeTree(scene); renderer.dispose(); },
  };
}
