import { WasmGenomeKernel, type SpeciesId } from './wasm-genome';
export type StudioMode = 'nca' | 'chimera' | 'mpm' | 'evolve';
export type ViscosityKind = 'air' | 'water' | 'gel';
export interface StudioTelemetry { backend: string; wasm: boolean; cells: number; stressMax: number; disp: number; gen: number; filledElites: number; }
interface MpmParticle { x: number; y: number; z: number; vx: number; vy: number; vz: number; restX: number; restY: number; restZ: number; tissue: number; stress: number; active: boolean; }
interface Proj { x: number; y: number; z: number; vx: number; vy: number; vz: number; alive: boolean; }
const VS = ["#version 300 es","in vec3 aPos;","in vec3 aCol;","in float aSize;","uniform mat4 uVp;","out vec3 vCol;","void main(){gl_Position=uVp*vec4(aPos,1.0);gl_PointSize=clamp(aSize/max(0.8,gl_Position.w),3.0,26.0);vCol=aCol;}"].join("\n");
const FS = ["#version 300 es","precision mediump float;","in vec3 vCol;","out vec4 outC;","void main(){vec2 c=gl_PointCoord-0.5;float r2=dot(c,c);if(r2>0.25)discard;float z=sqrt(0.25-r2);vec3 n=normalize(vec3(c,z));float d=max(0.2,dot(n,normalize(vec3(0.5,0.8,0.6))));float sss=pow(max(0.0,1.0-z*2.0),2.0)*0.35;outC=vec4(vCol*(d+sss),1.0);}"].join("\n");
const VISC: Record<ViscosityKind, number> = { air: 0.992, water: 0.94, gel: 0.84 };
function makeShader(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader {
  const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s;
}
function makePerspective(fov: number, aspect: number, near: number, far: number): Float32Array {
  const f = 1 / Math.tan(fov / 2); const nf = 1 / (near - far);
  return new Float32Array([f / aspect,0,0,0, 0,f,0,0, 0,0,(far+near)*nf,-1, 0,0,2*far*near*nf,0]);
}
function makeLookAt(ex: number, ey: number, ez: number): Float32Array {
  const fLen = Math.hypot(ex, ey, ez) || 1; const fx = -ex/fLen; const fy = -ey/fLen; const fz = -ez/fLen;
  let rx = -fz; let ry = 0; let rz = fx; const rLen = Math.hypot(rx, rz) || 1; rx /= rLen; rz /= rLen;
  const ux = ry * fz - rz * fy; const uy = rz * fx - rx * fz; const uz = rx * fy - ry * fx;
  return new Float32Array([rx,ux,-fx,0, ry,uy,-fy,0, rz,uz,-fz,0, -(rx*ex+ry*ey+rz*ez),-(ux*ex+uy*ey+uz*ez),fx*ex+fy*ey+fz*ez,1]);
}
function mul4(a: Float32Array, b: Float32Array): Float32Array {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c*4+r] += a[k*4+r]*b[c*4+k];
  return o;
}
export class MorphoSimulation {
  private readonly gl: WebGL2RenderingContext;
  private readonly prog: WebGLProgram;
  private readonly posBuf: WebGLBuffer; private readonly colBuf: WebGLBuffer; private readonly sizBuf: WebGLBuffer;
  private readonly vpLoc: WebGLUniformLocation | null;
  private readonly N = 10;
  private vol: Float32Array; private nextVol: Float32Array;
  private particles: MpmParticle[] = []; private projs: Proj[] = [];
  private readonly maxPts = 2200;
  private readonly posArr = new Float32Array(2200 * 3);
  private readonly colArr = new Float32Array(2200 * 3);
  private readonly sizArr = new Float32Array(2200);
  private yaw = 0.65; private pitch = 0.42; private dragging = false; private lx = 0; private ly = 0;
  private simT = 0; private gen = 0; private raf = 0; private lastMs = performance.now(); private telAcc = 0;
  private mode: StudioMode = "nca"; private scalpel = false; private stressHeat = false; private viscosity: ViscosityKind = "water"; private obstacleOn = true; private evolving = false;
  private readonly kernel: WasmGenomeKernel; private readonly canvas: HTMLCanvasElement; private readonly onTel: (t: StudioTelemetry) => void;
  private readonly onArchive: () => void;
  constructor(canvas: HTMLCanvasElement, kernel: WasmGenomeKernel, onTel: (t: StudioTelemetry) => void, onArchive: () => void) {
    this.canvas = canvas; this.kernel = kernel; this.onTel = onTel; this.onArchive = onArchive;
    const gl = canvas.getContext('webgl2', { antialias: true });
    if (!gl) throw new Error('WebGL2 no disponible en este navegador.');
    this.gl = gl;
    const p = gl.createProgram()!;
    gl.attachShader(p, makeShader(gl, gl.VERTEX_SHADER, VS));
    gl.attachShader(p, makeShader(gl, gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(p); this.prog = p;
    this.vpLoc = gl.getUniformLocation(p, "uVp");
    this.posBuf = gl.createBuffer()!; this.colBuf = gl.createBuffer()!; this.sizBuf = gl.createBuffer()!;
    this.vol = new Float32Array(this.N ** 3 * 4); this.nextVol = new Float32Array(this.N ** 3 * 4);
    this.seedNca(); this.rebuildMpm();
    canvas.addEventListener('pointerdown', this.onDown); window.addEventListener('pointermove', this.onMove); window.addEventListener('pointerup', this.onUp);
    this.raf = requestAnimationFrame(this.frame);
  }
  private idx(x: number, y: number, z: number): number {
    const cx = Math.max(0, Math.min(this.N - 1, x)); const cy = Math.max(0, Math.min(this.N - 1, y)); const cz = Math.max(0, Math.min(this.N - 1, z));
    return ((cz * this.N + cy) * this.N + cx) * 4;
  }
  seedNca(): void {
    this.vol.fill(0);
    for (let z = 3; z < 7; z++) for (let y = 3; y < 7; y++) for (let x = 3; x < 7; x++) {
      const b = this.idx(x, y, z); this.vol[b] = 1; this.vol[b + 1] = 0.6; this.vol[b + 2] = 0.5; this.vol[b + 3] = 0.35;
    }
  }
  setMode(m: StudioMode): void { this.mode = m; if (m === "mpm") this.rebuildMpm(); }
  setScalpel(v: boolean): void { this.scalpel = v; }
  setStressHeat(v: boolean): void { this.stressHeat = v; }
  setViscosity(v: ViscosityKind): void { this.viscosity = v; }
  setObstacle(v: boolean): void { this.obstacleOn = v; }
  setEvolving(v: boolean): void { this.evolving = v; }
  injectChimera(a: SpeciesId, b: SpeciesId): void {
    this.kernel.loadSpecies(a, this.kernel.speciesAOff);
    this.kernel.loadSpecies(b, this.kernel.speciesBOff);
    this.kernel.crossover(this.kernel.speciesAOff, this.kernel.speciesBOff, this.kernel.activeOff, 0.5);
    this.seedNca();
    for (let z = 2; z < 8; z++) for (let y = 3; y < 7; y++) for (let x = 1; x < 9; x++) {
      const i = this.idx(x, y, z); this.vol[i] = 0.92;
      this.vol[i + 1] = x < 5 ? 0.85 : 0.25; this.vol[i + 2] = x < 5 ? 0.25 : 0.85; this.vol[i + 3] = x === 4 || x === 5 ? 0.9 : 0.2;
    }
    this.rebuildMpm();
  }
  cutAt(clientX: number): void {
    const rect = this.canvas.getBoundingClientRect();
    const nx = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    const slice = Math.round(((nx + 1) * 0.5) * (this.N - 1));
    for (let z = 0; z < this.N; z++) for (let y = 0; y < this.N; y++) for (let dx = -1; dx <= 1; dx++) {
      const i = this.idx(slice + dx, y, z); this.vol[i] = 0; this.vol[i + 1] = 0; this.vol[i + 2] = 0; this.vol[i + 3] = 0;
    }
  }
  fireProjectile(): void {
    this.projs.push({ x: -2.4, y: 0.45, z: (Math.random() - 0.5) * 0.5, vx: 6.2, vy: 1.4, vz: 0, alive: true });
    if (this.projs.length > 8) this.projs.shift();
  }
  rebuildMpm(): void {
    this.particles = []; const w = this.kernel.getView(this.kernel.activeOff);
    for (let z = 0; z < this.N; z++) for (let y = 0; y < this.N; y++) for (let x = 0; x < this.N; x++) {
      const b = this.idx(x, y, z); if (this.vol[b] < 0.28) continue;
      const px = (x - 4.5) * 0.19; const py = (y - 2.0) * 0.19 + 0.55; const pz = (z - 4.5) * 0.19;
      const t = this.vol[b + 1] >= this.vol[b + 2] ? 1 : (this.vol[b + 2] >= this.vol[b + 3] ? 2 : 3);
      this.particles.push({ x: px, y: py, z: pz, vx: 0, vy: 0, vz: 0, restX: px, restY: py, restZ: pz, tissue: t, stress: Math.abs(w[x % 16]) * 0.15, active: true });
    }
  }
  private stepNca(): void {
    const g = this.kernel.getView(this.kernel.activeOff); const N = this.N;
    for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const b = this.idx(x, y, z); const a0 = this.vol[b];
      const lap = this.vol[this.idx(x+1,y,z)] + this.vol[this.idx(x-1,y,z)] + this.vol[this.idx(x,y+1,z)] + this.vol[this.idx(x,y-1,z)] + this.vol[this.idx(x,y,z+1)] + this.vol[this.idx(x,y,z-1)] - 6 * a0;
      if ((a0 < 0.08 && Math.abs(lap) < 0.1) || ((x * 31 + y * 17 + z * 13 + Math.floor(this.simT * 20)) & 1) === 0) {
        for (let c = 0; c < 4; c++) this.nextVol[b + c] = this.vol[b + c]; continue;
      }
      const r = Math.hypot(x - 4.5, y - 4.5, z - 4.5) / 6.0;
      const h = Math.tanh(a0 * g[0] + lap * g[1] + (0.6 - r) * 1.9 + g[4] * 0.3);
      this.nextVol[b] = Math.max(0, Math.min(1, a0 + 0.14 * h));
      this.nextVol[b + 1] = Math.max(0, Math.min(1, this.vol[b + 1] * 0.92 + 0.12 * (h * g[6] + 0.4)));
      this.nextVol[b + 2] = Math.max(0, Math.min(1, this.vol[b + 2] * 0.9 + 0.14 * (0.5 + 0.45 * Math.sin(this.simT * 3.5 + x * 0.6) * g[7])));
      this.nextVol[b + 3] = Math.max(0, Math.min(1, this.vol[b + 3] * 0.9 + 0.1 * (r * g[8] + 0.3)));
    }
    const tmp = this.vol; this.vol = this.nextVol; this.nextVol = tmp;
  }
  private stepMpm(dt: number): { maxStress: number; comX: number } {
    const damp = VISC[this.viscosity]; const grav = this.viscosity === "gel" ? -1.8 : this.viscosity === "water" ? -3.4 : -6.2;
    const g = this.kernel.getView(this.kernel.activeOff); let comX = 0; let maxS = 0;
    const waveX = Math.sin(this.simT * (2.6 + Math.abs(g[7]) * 2.2));
    for (const p of this.particles) {
      const targetX = p.restX + (p.tissue === 2 ? 0.14 * Math.sin(this.simT * 4.5 + p.restY * 3.0) : 0) + (this.mode === "evolve" ? Math.abs(g[0]) * 0.45 * Math.sin(this.simT * 2.0) : 0);
      const targetY = p.restY + (p.tissue === 2 ? 0.05 * waveX : 0);
      const k = p.tissue === 1 ? 65 : 22;
      const fx = (targetX - p.x) * k; const fy = (targetY - p.y) * k + grav; const fz = (p.restZ - p.z) * k;
      p.vx = (p.vx + fx * dt) * damp; p.vy = (p.vy + fy * dt) * damp; p.vz = (p.vz + fz * dt) * damp;
      for (const pr of this.projs) {
        const dx = p.x - pr.x; const dy = p.y - pr.y; const dz = p.z - pr.z; const d = Math.hypot(dx, dy, dz);
        if (d < 0.34 && d > 1e-4) { p.vx += (dx / d) * 3.8; p.vy += (dy / d) * 3.2; p.vz += (dz / d) * 2.2; p.stress = 1.0; }
      }
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      if (p.y < -0.55) { p.y = -0.55; p.vy *= -0.2; p.vx *= 0.72; }
      if (this.obstacleOn && p.x > 0.75 && p.x < 1.25 && p.y < 0.35 && Math.abs(p.z) < 0.9) { p.x = 0.75; p.vx *= -0.4; }
      const stretch = Math.hypot(p.x - targetX, p.y - targetY, p.z - p.restZ);
      p.stress = Math.min(1, p.stress * 0.92 + stretch * 2.4);
      if (p.stress > maxS) maxS = p.stress; comX += p.x;
    }
    for (const pr of this.projs) { pr.vy -= 4.5 * dt; pr.x += pr.vx * dt; pr.y += pr.vy * dt; pr.z += pr.vz * dt; if (pr.x > 4.2 || pr.y < -0.9) pr.alive = false; }
    this.projs = this.projs.filter((p) => p.alive);
    return { maxStress: maxS, comX: this.particles.length ? comX / this.particles.length : 0 };
  }
  private onDown = (e: PointerEvent) => { if (this.scalpel) { this.cutAt(e.clientX); this.dragging = true; } else { this.dragging = true; this.lx = e.clientX; this.ly = e.clientY; } };
  private onMove = (e: PointerEvent) => { if (!this.dragging) return; if (this.scalpel) { this.cutAt(e.clientX); return; } this.yaw -= (e.clientX - this.lx) * 0.008; this.pitch = Math.max(-0.5, Math.min(1.2, this.pitch + (e.clientY - this.ly) * 0.008)); this.lx = e.clientX; this.ly = e.clientY; };
  private onUp = () => { this.dragging = false; };
  private frame = (now: number) => {
    this.raf = requestAnimationFrame(this.frame);
    const dt = Math.min(0.033, (now - this.lastMs) / 1000); this.lastMs = now; this.simT += dt;
    if (this.mode === "nca" || this.mode === "chimera") { if (Math.floor(now / 70) % 2 === 0) this.stepNca(); }
    const mpmStats = this.stepMpm(dt);
    if (this.evolving && Math.floor(now) % 3 === 0) {
      this.gen++; this.kernel.mutate(this.kernel.activeOff, 0.22);
      const w = this.kernel.getView(this.kernel.activeOff);
      const dispN = Math.min(0.99, Math.abs(w[0] * 0.4 + w[7] * 0.6));
      const compN = Math.min(0.99, Math.abs(w[1] * 0.5 + w[6] * 0.5));
      const fit = dispN * 0.65 + compN * 0.35;
      if (this.kernel.recordElite(dispN, compN, fit, this.kernel.activeOff)) this.onArchive();
    }
    const gl = this.gl; const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = Math.max(1, Math.floor(this.canvas.clientWidth * dpr)); const ch = Math.max(1, Math.floor(this.canvas.clientHeight * dpr));
    if (this.canvas.width !== cw || this.canvas.height !== ch) { this.canvas.width = cw; this.canvas.height = ch; }
    gl.viewport(0, 0, cw, ch); gl.enable(gl.DEPTH_TEST); gl.clearColor(0.04, 0.055, 0.08, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    let n = 0;
    if (this.mode === "nca" || this.mode === "chimera") {
      for (let z = 0; z < this.N; z++) for (let y = 0; y < this.N; y++) for (let x = 0; x < this.N; x++) {
        const b = this.idx(x, y, z); const a = this.vol[b]; if (a < 0.22 || n >= this.maxPts) continue;
        const pulse = this.vol[b + 2] * 0.045 * Math.sin(this.simT * 4 + x * 0.6);
        this.posArr[n * 3] = (x - 4.5) * 0.22 + pulse; this.posArr[n * 3 + 1] = (y - 4.5) * 0.22; this.posArr[n * 3 + 2] = (z - 4.5) * 0.22;
        if (this.stressHeat) { const s = this.vol[b + 2]; this.colArr[n*3]=s; this.colArr[n*3+1]=1-Math.abs(s-0.5)*2; this.colArr[n*3+2]=1-s; }
        else { this.colArr[n*3] = 0.28 + this.vol[b+2]*0.66 + this.vol[b+1]*0.25; this.colArr[n*3+1] = 0.26 + this.vol[b+1]*0.62 + this.vol[b+3]*0.32; this.colArr[n*3+2] = 0.30 + this.vol[b+3]*0.62; }
        this.sizArr[n] = (28 + a * 26) * dpr; n++;
      }
    } else {
      for (const p of this.particles) { if (n >= this.maxPts) break; this.posArr[n*3]=p.x; this.posArr[n*3+1]=p.y; this.posArr[n*3+2]=p.z; if (this.stressHeat) { const s=p.stress; this.colArr[n*3]=Math.min(1,s*1.5); this.colArr[n*3+1]=Math.max(0,1-Math.abs(s-0.5)*2); this.colArr[n*3+2]=Math.max(0,1-s); } else if (p.tissue===1){this.colArr[n*3]=0.92;this.colArr[n*3+1]=0.90;this.colArr[n*3+2]=0.86;} else if(p.tissue===2){this.colArr[n*3]=0.91;this.colArr[n*3+1]=0.42;this.colArr[n*3+2]=0.20;} else{this.colArr[n*3]=0.36;this.colArr[n*3+1]=0.60;this.colArr[n*3+2]=0.91;} this.sizArr[n]=34*dpr; n++; }
      for (const pr of this.projs) { if (n >= this.maxPts) break; this.posArr[n*3]=pr.x; this.posArr[n*3+1]=pr.y; this.posArr[n*3+2]=pr.z; this.colArr[n*3]=0.96; this.colArr[n*3+1]=0.72; this.colArr[n*3+2]=0.28; this.sizArr[n]=56*dpr; n++; }
      if (this.obstacleOn) { for (let oy = -4; oy <= 3; oy++) for (let oz = -5; oz <= 5; oz++) { if (n >= this.maxPts) break; this.posArr[n*3]=1.0; this.posArr[n*3+1]=oy*0.11; this.posArr[n*3+2]=oz*0.15; this.colArr[n*3]=0.38; this.colArr[n*3+1]=0.43; this.colArr[n*3+2]=0.50; this.sizArr[n]=22*dpr; n++; } }
    }
    const dist = 3.8; const ex = Math.sin(this.yaw) * Math.cos(this.pitch) * dist; const ey = Math.sin(this.pitch) * dist; const ez = Math.cos(this.yaw) * Math.cos(this.pitch) * dist;
    const vp = mul4(makePerspective(0.85, cw / ch, 0.1, 40), makeLookAt(ex, ey, ez));
    gl.useProgram(this.prog); gl.uniformMatrix4fv(this.vpLoc, false, vp);
    const bindAttr = (name: string, buf: WebGLBuffer, data: Float32Array, size: number) => {
      const loc = gl.getAttribLocation(this.prog, name); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, data.subarray(0, n * size), gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    };
    bindAttr("aPos", this.posBuf, this.posArr, 3); bindAttr("aCol", this.colBuf, this.colArr, 3); bindAttr("aSize", this.sizBuf, this.sizArr, 1);
    gl.drawArrays(gl.POINTS, 0, n);
    this.telAcc += dt;
    if (this.telAcc >= 0.08) {
      this.telAcc = 0;
      this.onTel({ backend: "WEBGL2 FALLBACK (60 FPS)", wasm: this.kernel.isWasmNative, cells: n, stressMax: mpmStats.maxStress, disp: mpmStats.comX, gen: this.gen, filledElites: this.kernel.meta.filter((c) => c.filled).length });
    }
  };
  dispose(): void {
    cancelAnimationFrame(this.raf);
    this.canvas.removeEventListener('pointerdown', this.onDown); window.removeEventListener('pointermove', this.onMove); window.removeEventListener('pointerup', this.onUp);
    this.gl.deleteBuffer(this.posBuf); this.gl.deleteBuffer(this.colBuf); this.gl.deleteBuffer(this.sizBuf); this.gl.deleteProgram(this.prog);
  }
}
