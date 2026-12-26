import * as THREE from 'three';
export const FIXED_DT = 1 / 120;
export interface EngineDisposable { dispose: () => void; }
function disposeMaterial(m: THREE.Material): void {
  const s = m as THREE.MeshStandardMaterial;
  if (s.map) s.map.dispose();
  if (s.roughnessMap) s.roughnessMap.dispose();
  if (s.bumpMap) s.bumpMap.dispose();
  m.dispose();
}
export function disposeTree(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    const mat = mesh.material;
    if (Array.isArray(mat)) mat.forEach((m) => disposeMaterial(m));
    else if (mat) disposeMaterial(mat);
  });
}
export function createRenderer(container: HTMLElement): THREE.WebGLRenderer {
  const r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  r.setSize(Math.max(1, container.clientWidth), Math.max(1, container.clientHeight));
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.08;
  container.innerHTML = '';
  container.appendChild(r.domElement);
  return r;
}
export class OrbitRig {
  readonly camera: THREE.PerspectiveCamera;
  readonly target = new THREE.Vector3(0, 1.1, 0);
  private goalTarget = new THREE.Vector3(0, 1.1, 0);
  private theta = 0.72; private phi = 1.08; private radius = 7.2;
  private goalTheta = 0.72; private goalPhi = 1.08; private goalRadius = 7.2;
  private readonly initial: { t: number; p: number; r: number; tgt: THREE.Vector3 };
  private dragging = false; private panning = false; private lastX = 0; private lastY = 0;
  private readonly el: HTMLElement;
  private readonly ray = new THREE.Raycaster();
  private readonly ndc = new THREE.Vector2();
  private readonly plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  private readonly hit = new THREE.Vector3();
  constructor(camera: THREE.PerspectiveCamera, el: HTMLElement, opts?: { theta?: number; phi?: number; radius?: number; target?: [number, number, number] }) {
    this.camera = camera; this.el = el;
    if (opts?.theta !== undefined) { this.theta = opts.theta; this.goalTheta = opts.theta; }
    if (opts?.phi !== undefined) { this.phi = opts.phi; this.goalPhi = opts.phi; }
    if (opts?.radius !== undefined) { this.radius = opts.radius; this.goalRadius = opts.radius; }
    if (opts?.target) { this.target.set(...opts.target); this.goalTarget.set(...opts.target); }
    this.initial = { t: this.theta, p: this.phi, r: this.radius, tgt: this.target.clone() };
    this.el.style.touchAction = 'none';
    this.apply();
    this.el.addEventListener('pointerdown', this.onDown);
    window.addEventListener('pointermove', this.onMove);
    window.addEventListener('pointerup', this.onUp);
    this.el.addEventListener('wheel', this.onWheel, { passive: false });
    this.el.addEventListener('contextmenu', this.onCtx);
    window.addEventListener('keydown', this.onKey);
  }
  private onCtx = (e: MouseEvent) => e.preventDefault();
  private onDown = (e: PointerEvent) => {
    if (e.button === 0 && e.altKey) return;
    this.dragging = true; this.panning = e.button === 2 || e.button === 1 || e.shiftKey;
    this.lastX = e.clientX; this.lastY = e.clientY;
  };
  private onMove = (e: PointerEvent) => {
    if (!this.dragging) return;
    const dx = e.clientX - this.lastX; const dy = e.clientY - this.lastY;
    this.lastX = e.clientX; this.lastY = e.clientY;
    if (this.panning) {
      const right = new THREE.Vector3().setFromMatrixColumn(this.camera.matrix, 0);
      const up = new THREE.Vector3().setFromMatrixColumn(this.camera.matrix, 1);
      const sc = this.radius * 0.0014;
      this.goalTarget.addScaledVector(right, -dx * sc).addScaledVector(up, dy * sc);
    } else {
      this.goalTheta -= dx * 0.0065;
      this.goalPhi = Math.max(0.08, Math.min(Math.PI * 0.495, this.goalPhi - dy * 0.0065));
    }
  };
  private onUp = () => { this.dragging = false; this.panning = false; };
  private onWheel = (e: WheelEvent) => {
    if (e.shiftKey) return;
    e.preventDefault();
    const factor = Math.exp(e.deltaY * 0.0011);
    const nextR = Math.max(2.2, Math.min(26, this.goalRadius * factor));
    const rect = this.el.getBoundingClientRect();
    this.ndc.set(((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1, -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1);
    this.plane.constant = -this.goalTarget.y;
    this.ray.setFromCamera(this.ndc, this.camera);
    if (factor < 1 && this.ray.ray.intersectPlane(this.plane, this.hit)) this.goalTarget.lerp(this.hit, 0.08);
    this.goalRadius = nextR;
  };
  private onKey = (e: KeyboardEvent) => {
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.key === '1') { this.goalTheta = 0; this.goalPhi = Math.PI * 0.44; }
    else if (e.key === '2') { this.goalTheta = 0; this.goalPhi = 0.09; }
    else if (e.key === '3') { this.goalTheta = Math.PI / 2; this.goalPhi = Math.PI * 0.44; }
    else if (e.key.toLowerCase() === 'r') { this.goalTheta = this.initial.t; this.goalPhi = this.initial.p; this.goalRadius = this.initial.r; this.goalTarget.copy(this.initial.tgt); }
  };
  update(dt: number): void {
    const k = 1 - Math.exp(-10 * dt);
    this.theta += (this.goalTheta - this.theta) * k;
    this.phi += (this.goalPhi - this.phi) * k;
    this.radius += (this.goalRadius - this.radius) * k;
    this.target.lerp(this.goalTarget, k);
    this.apply();
  }
  private apply(): void {
    const sp = Math.sin(this.phi);
    this.camera.position.set(this.target.x + this.radius * sp * Math.sin(this.theta), this.target.y + this.radius * Math.cos(this.phi), this.target.z + this.radius * sp * Math.cos(this.theta));
    this.camera.lookAt(this.target);
  }
  dispose(): void {
    this.el.removeEventListener('pointerdown', this.onDown);
    window.removeEventListener('pointermove', this.onMove);
    window.removeEventListener('pointerup', this.onUp);
    this.el.removeEventListener('wheel', this.onWheel);
    this.el.removeEventListener('contextmenu', this.onCtx);
    window.removeEventListener('keydown', this.onKey);
  }
}
