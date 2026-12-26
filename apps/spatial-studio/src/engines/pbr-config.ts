import * as THREE from 'three';
import { FIXED_DT, OrbitRig, createRenderer, disposeTree, type EngineDisposable } from './orbit';
export type MatId = 'carbono' | 'aluminio' | 'titanio' | 'polimero' | 'cobre';
export interface RoverConfig { chassis: number; suspension: number; wheels: number; sensor: number; battery: number; material: MatId; }
export interface RoverMetrics { massKg: number; powerW: number; powerToWeight: number; bomEur: number; cog: [number, number, number]; }
export const PART_OPTS = {
  chassis: [{ name: "Ligero", mass: 6.2, cost: 280, w: 0, h: 0.34 }, { name: "Reforzado", mass: 9.8, cost: 460, w: 0, h: 0.44 }, { name: "Blindado", mass: 14.5, cost: 790, w: 0, h: 0.56 }],
  suspension: [{ name: "RÃ­gida", mass: 2.4, cost: 140 }, { name: "Rocker", mass: 4.1, cost: 320 }, { name: "Independiente", mass: 5.8, cost: 510 }],
  wheels: [{ name: "Goma", mass: 3.2, cost: 160, r: 0.32, wd: 0.22 }, { name: "Todoterreno", mass: 5.4, cost: 290, r: 0.42, wd: 0.32 }, { name: "Orugas", mass: 8.6, cost: 640, r: 0.36, wd: 0.38 }],
  sensor: [{ name: "CÃ¡mara RGB", mass: 0.4, cost: 120, p: 12 }, { name: "LiDAR 360", mass: 1.6, cost: 920, p: 28 }, { name: "Multiespectral", mass: 2.4, cost: 1450, p: 36 }],
  battery: [{ name: "Compacta 24V", mass: 3.2, cost: 260, p: 420 }, { name: "Extendida 48V", mass: 6.1, cost: 520, p: 840 }, { name: "Doble LiFePO4", mass: 9.4, cost: 890, p: 1260 }],
};
const MAT_SPECS: Record<MatId, { label: string; color: string; metal: number; rough: number; density: number; mult: number }> = {
  carbono: { label: 'Fibra de Carbono 3K', color: '#1b1e24', metal: 0.25, rough: 0.36, density: 0.72, mult: 1.45 },
  aluminio: { label: 'Aluminio Anodizado', color: '#a8b2be', metal: 0.88, rough: 0.32, density: 1.0, mult: 1.0 },
  titanio: { label: 'Titanio Granallado', color: '#7b7f86', metal: 0.92, rough: 0.55, density: 1.32, mult: 1.9 },
  polimero: { label: 'PolÃ­mero TÃ©cnico Mate', color: '#2b3038', metal: 0.05, rough: 0.85, density: 0.62, mult: 0.75 },
  cobre: { label: 'Cobre ElectrolÃ­tico', color: '#c47548', metal: 0.95, rough: 0.28, density: 1.65, mult: 1.35 },
};
export { MAT_SPECS };
function makePbrTextures(matId: MatId): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture; rough: THREE.CanvasTexture } {
  const sz = 128; const mc = document.createElement("canvas"); const bc = document.createElement("canvas"); mc.width = bc.width = sz; mc.height = bc.height = sz;
  const mx = mc.getContext("2d"); const bx = bc.getContext("2d");
  if (mx && bx) {
    mx.fillStyle = MAT_SPECS[matId].color; mx.fillRect(0, 0, sz, sz); bx.fillStyle = "#808080"; bx.fillRect(0, 0, sz, sz);
    for (let y = 0; y < sz; y++) for (let x = 0; x < sz; x++) {
      let v = 0;
      if (matId === 'carbono') v = ((Math.floor(x / 6) + Math.floor(y / 6)) % 2 === 0 ? ((x + y) % 6 < 3 ? 28 : -20) : ((x - y + 128) % 6 < 3 ? 24 : -22));
      else if (matId === 'aluminio' || matId === 'cobre') v = Math.sin(y * 1.4) * 8 + (Math.random() - 0.5) * 10;
      else v = (Math.random() - 0.5) * (matId === 'titanio' ? 32 : 22);
      const c = Math.max(0, Math.min(255, Math.round(128 + v)));
      bx.fillStyle = "rgb(" + c + "," + c + "," + c + ")"; bx.fillRect(x, y, 1, 1);
      if (Math.abs(v) > 8) { mx.fillStyle = v > 0 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.08)"; mx.fillRect(x, y, 1, 1); }
    }
  }
  const map = new THREE.CanvasTexture(mc); const bump = new THREE.CanvasTexture(bc); const rough = new THREE.CanvasTexture(bc);
  for (const t of [map, bump, rough]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); }
  map.colorSpace = THREE.SRGBColorSpace;
  return { map, bump, rough };
}
export interface PbrController extends EngineDisposable { update: (cfg: RoverConfig) => RoverMetrics; }
export function createPbrEngine(container: HTMLElement): PbrController {
  const renderer = createRenderer(container);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0a0d12);
  const camera = new THREE.PerspectiveCamera(40, container.clientWidth / Math.max(1, container.clientHeight), 0.1, 100);
  const orbit = new OrbitRig(camera, renderer.domElement, { theta: 0.75, phi: 1.15, radius: 5.8, target: [0, 0.85, 0] });
  scene.add(new THREE.HemisphereLight(0xeceae3, 0x151921, 0.9));
  const k = new THREE.DirectionalLight(0xffffff, 1.5); k.position.set(5, 8, 6); k.castShadow = true; scene.add(k);
  const rim = new THREE.DirectionalLight(0x5d98e8, 0.7); rim.position.set(-5, 4, -5); scene.add(rim);
  scene.add(new THREE.GridHelper(10, 20, 0x2d3543, 0x181e28));
  const roverRoot = new THREE.Group(); scene.add(roverRoot);
  const cogGizmo = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), new THREE.MeshBasicMaterial({ color: 0xe86a33, wireframe: true }));
  const plumbGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
  const plumb = new THREE.Line(plumbGeo, new THREE.LineBasicMaterial({ color: 0xe86a33 }));
  scene.add(cogGizmo, plumb);
  const computeMetrics = (cfg: RoverConfig): RoverMetrics => {
    const ms = MAT_SPECS[cfg.material];
    const ch = PART_OPTS.chassis[cfg.chassis]; const su = PART_OPTS.suspension[cfg.suspension];
    const wh = PART_OPTS.wheels[cfg.wheels]; const se = PART_OPTS.sensor[cfg.sensor]; const bt = PART_OPTS.battery[cfg.battery];
    const items: [number, number, number, number][] = [
      [ch.mass * ms.density, 0, wh.r + 0.36, 0], [su.mass * ms.density, 0, wh.r + 0.14, 0],
      [wh.mass, 0, wh.r, 0], [se.mass, 0.55, wh.r + 0.36 + ch.h + 0.25, 0], [bt.mass, -0.42, wh.r + 0.36 + ch.h * 0.65, 0],
    ];
    const massKg = items.reduce((a, x) => a + x[0], 0);
    const cog: [number, number, number] = [
      items.reduce((a, x) => a + x[0] * x[1], 0) / massKg,
      items.reduce((a, x) => a + x[0] * x[2], 0) / massKg,
      items.reduce((a, x) => a + x[0] * x[3], 0) / massKg,
    ];
    const netPower = Math.max(10, bt.p - se.p);
    const bomEur = Math.round(ch.cost * ms.mult + su.cost + wh.cost + se.cost + bt.cost);
    return { massKg, powerW: netPower, powerToWeight: netPower / massKg, bomEur, cog };
  };
  const rebuild = (cfg: RoverConfig): RoverMetrics => {
    disposeTree(roverRoot); roverRoot.clear();
    const ms = MAT_SPECS[cfg.material]; const tex = makePbrTextures(cfg.material);
    const bodyMat = new THREE.MeshStandardMaterial({ map: tex.map, bumpMap: tex.bump, bumpScale: 0.02, roughnessMap: tex.rough, roughness: ms.rough, metalness: ms.metal });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x161a22, roughness: 0.85, metalness: 0.15 });
    const accentMat = new THREE.MeshStandardMaterial({ color: 0xe86a33, roughness: 0.35, metalness: 0.4 });
    const ch = PART_OPTS.chassis[cfg.chassis]; const wh = PART_OPTS.wheels[cfg.wheels];
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.1, ch.h, 1.35), bodyMat);
    chassis.position.y = wh.r + 0.36; chassis.castShadow = true; roverRoot.add(chassis);
    const armY = wh.r + 0.18;
    for (const sx of [-0.78, 0.78]) for (const sz of [-0.78, 0.78]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.14 + cfg.suspension * 0.05, 0.12, 0.34), bodyMat);
      arm.position.set(sx, armY, sz * 0.75); roverRoot.add(arm);
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(wh.r, wh.r, wh.wd, cfg.wheels === 2 ? 8 : 24), darkMat);
      wheel.rotation.x = Math.PI / 2; wheel.position.set(sx, wh.r, sz); wheel.castShadow = true; roverRoot.add(wheel);
    }
    if (cfg.wheels === 2) {
      for (const sz of [-0.78, 0.78]) { const track = new THREE.Mesh(new THREE.BoxGeometry(2.2, wh.r * 1.4, wh.wd * 0.92), darkMat); track.position.set(0, wh.r, sz); roverRoot.add(track); }
    }
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.38, 12), bodyMat);
    mast.position.set(0.55, wh.r + 0.36 + ch.h / 2 + 0.19, 0); roverRoot.add(mast);
    const head = new THREE.Mesh(cfg.sensor === 1 ? new THREE.CylinderGeometry(0.22, 0.22, 0.22, 20) : new THREE.BoxGeometry(0.32 + cfg.sensor * 0.08, 0.18, 0.34), accentMat);
    head.position.set(0.55, wh.r + 0.36 + ch.h / 2 + 0.42, 0); head.castShadow = true; roverRoot.add(head);
    const bat = new THREE.Mesh(new THREE.BoxGeometry(0.75 + cfg.battery * 0.14, 0.22 + cfg.battery * 0.08, 0.95), darkMat);
    bat.position.set(-0.42, wh.r + 0.36 + ch.h / 2 + 0.12, 0); bat.castShadow = true; roverRoot.add(bat);
    const metrics = computeMetrics(cfg);
    cogGizmo.position.set(...metrics.cog);
    const pp = plumbGeo.attributes.position as THREE.BufferAttribute;
    pp.setXYZ(0, metrics.cog[0], metrics.cog[1], metrics.cog[2]); pp.setXYZ(1, metrics.cog[0], 0.01, metrics.cog[2]); pp.needsUpdate = true;
    return metrics;
  };
  const onResize = () => { const w = Math.max(1, container.clientWidth); const h = Math.max(1, container.clientHeight); camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h); };
  window.addEventListener('resize', onResize);
  let raf = 0; let prev = performance.now(); let acc = 0;
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop); const dt = Math.min(0.05, (now - prev) / 1000); prev = now; acc += dt;
    while (acc >= FIXED_DT) { roverRoot.rotation.y += 0.18 * FIXED_DT; cogGizmo.rotation.y -= 1.2 * FIXED_DT; acc -= FIXED_DT; }
    orbit.update(dt); renderer.render(scene, camera);
  };
  raf = requestAnimationFrame(loop);
  return { update: rebuild, dispose: () => { cancelAnimationFrame(raf); orbit.dispose(); window.removeEventListener("resize", onResize); disposeTree(scene); renderer.dispose(); } };
}
