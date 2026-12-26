import * as THREE from 'three';
import { FIXED_DT, OrbitRig, createRenderer, disposeTree, type EngineDisposable } from './orbit';
export interface ArmTelemetry {
  jointsDeg: number[]; eePos: [number, number, number]; errorMm: number;
  condJ: number; singular: boolean; gripper: number; holding: string | null;
  gamepad: string | null; autoActive: boolean;
}
interface WorkPart { id: string; kind: "cube" | "cyl"; size: number; pos: THREE.Vector3; vel: THREE.Vector3; held: boolean; mesh: THREE.Mesh; }
const SEG = [0.55, 1.35, 1.15, 0.52, 0.36, 0.25];
const LIM = [170, 82, 132, 180, 108, 180];
function jacobiCond3x3(m: number[][]): number {
  const a = m.map((r) => [...r]);
  for (let it = 0; it < 20; it++) {
    let p = 0; let q = 1; let mx = Math.abs(a[0][1]);
    for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) if (Math.abs(a[i][j]) > mx) { p = i; q = j; mx = Math.abs(a[i][j]); }
    if (mx < 1e-10) break;
    const diff = a[q][q] - a[p][p];
    const phi = Math.abs(diff) < 1e-14 ? Math.PI / 4 : 0.5 * Math.atan2(2 * a[p][q], diff);
    const c = Math.cos(phi); const s = Math.sin(phi);
    const app = a[p][p]; const aqq = a[q][q]; const apq = a[p][q];
    a[p][p] = c * c * app - 2 * s * c * apq + s * s * aqq;
    a[q][q] = s * s * app + 2 * s * c * apq + c * c * aqq;
    a[p][q] = 0; a[q][p] = 0;
    for (let r = 0; r < 3; r++) if (r !== p && r !== q) { const arp = a[r][p]; const arq = a[r][q]; a[r][p] = a[p][r] = c * arp - s * arq; a[r][q] = a[q][r] = s * arp + c * arq; }
  }
  const eigs = [Math.max(0, a[0][0]), Math.max(0, a[1][1]), Math.max(0, a[2][2])];
  const lmax = Math.max(...eigs); const lmin = Math.min(...eigs);
  return lmin < 1e-6 ? 999.9 : Math.sqrt(lmax / lmin);
}
function clampCone(dir: THREE.Vector3, ref: THREE.Vector3, maxRad: number): THREE.Vector3 {
  const a = Math.acos(Math.max(-1, Math.min(1, dir.dot(ref))));
  if (a <= maxRad) return dir;
  const axis = new THREE.Vector3().crossVectors(ref, dir);
  if (axis.lengthSq() < 1e-9) return ref.clone();
  return ref.clone().applyAxisAngle(axis.normalize(), maxRad).normalize();
}
function deadzoneCurve(v: number): number {
  const a = Math.abs(v); if (a < 0.12) return 0;
  return Math.sign(v) * Math.pow((a - 0.12) / 0.88, 1.6);
}
function cubicSmooth(t: number): number { return t * t * (3 - 2 * t); }
export interface ArmController extends EngineDisposable { setTarget: (x: number, y: number, z: number) => void; setGrip: (v: number) => void; triggerAuto: () => void; resetParts: () => void; }
export function createArmEngine(container: HTMLElement, onTelemetry: (t: ArmTelemetry) => void): ArmController {
  const renderer = createRenderer(container);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0a0d12);
  const camera = new THREE.PerspectiveCamera(42, container.clientWidth / Math.max(1, container.clientHeight), 0.1, 100);
  const orbit = new OrbitRig(camera, renderer.domElement, { theta: 0.78, phi: 1.04, radius: 6.8, target: [0.3, 1.1, 0] });
  scene.add(new THREE.HemisphereLight(0xeceae3, 0x1a202c, 0.75));
  const sun = new THREE.DirectionalLight(0xffffff, 1.3); sun.position.set(5, 9, 5); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); scene.add(sun);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshStandardMaterial({ color: 0x11161e, roughness: 0.82, metalness: 0.1 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  scene.add(new THREE.GridHelper(10, 20, 0x2d3543, 0x1b212d));
  const basePed = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.56, 0.22, 24), new THREE.MeshStandardMaterial({ color: 0x242c39, roughness: 0.4, metalness: 0.65 }));
  basePed.position.y = 0.11; basePed.castShadow = true; scene.add(basePed);
  const pts = [new THREE.Vector3(0, 0.22, 0)];
  let hy = 0.22; for (let i = 0; i < 6; i++) { hy += SEG[i]; pts.push(new THREE.Vector3(0, hy, 0)); }
  const linkMeshes: THREE.Mesh[] = []; const jointMeshes: THREE.Mesh[] = [];
  const matColors = [0x2d3543, 0x5d98e8, 0xeceae3, 0x5d98e8, 0x35b59a, 0xe86a33];
  for (let i = 0; i < 6; i++) {
    const lm = new THREE.Mesh(new THREE.CylinderGeometry(0.08 - i * 0.008, 0.11 - i * 0.009, SEG[i], 16), new THREE.MeshStandardMaterial({ color: matColors[i], roughness: 0.35, metalness: 0.45 }));
    lm.castShadow = true; scene.add(lm); linkMeshes.push(lm);
    const jm = new THREE.Mesh(new THREE.SphereGeometry(0.13 - i * 0.012, 16, 12), new THREE.MeshStandardMaterial({ color: 0xe86a33, roughness: 0.3, metalness: 0.5 }));
    jm.castShadow = true; scene.add(jm); jointMeshes.push(jm);
  }
  const jawGeo = new THREE.BoxGeometry(0.04, 0.18, 0.08); const jawMat = new THREE.MeshStandardMaterial({ color: 0xeceae3, metalness: 0.7, roughness: 0.25 });
  const jawL = new THREE.Mesh(jawGeo, jawMat); const jawR = new THREE.Mesh(jawGeo, jawMat);
  const gripGroup = new THREE.Group(); gripGroup.add(jawL, jawR); scene.add(gripGroup);
  const target = new THREE.Vector3(1.6, 1.15, 0.9);
  const tgtMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.11), new THREE.MeshBasicMaterial({ color: 0x35b59a, wireframe: true }));
  scene.add(tgtMesh);
  const laserGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]);
  const laserLine = new THREE.LineSegments(laserGeo, new THREE.LineBasicMaterial({ color: 0x35b59a, transparent: true, opacity: 0.65 }));
  scene.add(laserLine);
  const partDefs: { id: string; kind: "cube" | "cyl"; size: number; color: number; x: number; z: number }[] = [
    { id: "Cubo-A", kind: "cube", size: 0.3, color: 0xe86a33, x: 1.75, z: 0.75 },
    { id: "Cubo-B", kind: "cube", size: 0.26, color: 0x5d98e8, x: 1.65, z: -0.65 },
    { id: "Cil-C", kind: "cyl", size: 0.28, color: 0xe4b04a, x: 1.15, z: 1.35 },
    { id: "Cil-D", kind: "cyl", size: 0.24, color: 0x9bb55b, x: 2.05, z: -0.1 },
  ];
  const parts: WorkPart[] = partDefs.map((d) => {
    const geo = d.kind === "cube" ? new THREE.BoxGeometry(d.size, d.size, d.size) : new THREE.CylinderGeometry(d.size * 0.48, d.size * 0.48, d.size, 20);
    const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: d.color, roughness: 0.4, metalness: 0.2 }));
    mesh.castShadow = true; mesh.receiveShadow = true; scene.add(mesh);
    return { id: d.id, kind: d.kind, size: d.size, pos: new THREE.Vector3(d.x, d.size / 2, d.z), vel: new THREE.Vector3(), held: false, mesh };
  });
  let grip = 0.7; let wristYaw = 0; let heldPart: WorkPart | null = null;
  let autoActive = false; let autoStep = 0; let autoT = 0; let autoFrom = target.clone();
  const autoWps: { p: [number, number, number]; g: number; dur: number }[] = [
    { p: [1.75, 0.9, 0.75], g: 0.85, dur: 0.9 }, { p: [1.75, 0.24, 0.75], g: 0.85, dur: 0.7 },
    { p: [1.75, 0.24, 0.75], g: 0.1, dur: 0.45 }, { p: [1.75, 1.35, 0.75], g: 0.1, dur: 0.8 },
    { p: [0.95, 1.35, -1.25], g: 0.1, dur: 1.1 }, { p: [0.95, 0.3, -1.25], g: 0.1, dur: 0.7 },
    { p: [0.95, 0.3, -1.25], g: 0.85, dur: 0.45 }, { p: [1.6, 1.15, 0.9], g: 0.7, dur: 0.9 },
  ];
  const keys = new Set<string>();
  const ray = new THREE.Raycaster(); const ndc = new THREE.Vector2(); const hPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -target.y); const hit = new THREE.Vector3();
  const onKeyDown = (e: KeyboardEvent) => { keys.add(e.key.toLowerCase()); };
  const onKeyUp = (e: KeyboardEvent) => { keys.delete(e.key.toLowerCase()); };
  const onPtr = (e: PointerEvent) => {
    if (!e.altKey) return;
    const rect = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1, -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1);
    hPlane.constant = -target.y; ray.setFromCamera(ndc, camera);
    if (ray.ray.intersectPlane(hPlane, hit)) { autoActive = false; target.x = Math.max(-3.2, Math.min(3.2, hit.x)); target.z = Math.max(-3.2, Math.min(3.2, hit.z)); }
  };
  const onWheelY = (e: WheelEvent) => { if (!e.shiftKey) return; e.preventDefault(); autoActive = false; target.y = Math.max(0.18, Math.min(3.6, target.y - e.deltaY * 0.002)); };
  const onResize = () => { const w = Math.max(1, container.clientWidth); const h = Math.max(1, container.clientHeight); camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h); };
  window.addEventListener('keydown', onKeyDown); window.addEventListener('keyup', onKeyUp); window.addEventListener('resize', onResize);
  renderer.domElement.addEventListener('pointerdown', onPtr); renderer.domElement.addEventListener('wheel', onWheelY, { passive: false });
  const upAxis = new THREE.Vector3(0, 1, 0); const tmpDir = new THREE.Vector3(); const tmpQ = new THREE.Quaternion();
  function solveFabrik(goal: THREE.Vector3): void {
    const base = new THREE.Vector3(0, 0.22, 0);
    const totalLen = SEG.reduce((a, b) => a + b, 0);
    const diff = goal.clone().sub(base);
    if (diff.length() > totalLen - 0.03) diff.setLength(totalLen - 0.03);
    const clampedGoal = base.clone().add(diff);
    for (let it = 0; it < 16; it++) {
      pts[6].copy(clampedGoal);
      for (let i = 5; i >= 0; i--) {
        const d = pts[i].clone().sub(pts[i + 1]).normalize();
        pts[i].copy(pts[i + 1]).addScaledVector(d, SEG[i]);
        if (pts[i].y < 0.08) pts[i].y = 0.08;
      }
      pts[0].copy(base);
      for (let i = 0; i < 6; i++) {
        let d = pts[i + 1].clone().sub(pts[i]).normalize();
        const ref = i === 0 ? upAxis : pts[i].clone().sub(pts[i - 1]).normalize();
        d = clampCone(d, ref, (LIM[Math.min(i, 5)] * Math.PI) / 180);
        pts[i + 1].copy(pts[i]).addScaledVector(d, SEG[i]);
        if (pts[i + 1].y < 0.08) pts[i + 1].y = 0.08;
      }
      if (pts[6].distanceTo(clampedGoal) < 0.004) break;
    }
  }
  function computeAnglesAndCond(): { degs: number[]; cond: number } {
    const j1 = Math.atan2(pts[2].z, pts[2].x);
    const aOf = (i: number) => {
      const v1 = i === 0 ? upAxis : pts[i].clone().sub(pts[i - 1]).normalize();
      const v2 = pts[i + 1].clone().sub(pts[i]).normalize();
      return Math.acos(Math.max(-1, Math.min(1, v1.dot(v2)))) * (180 / Math.PI);
    };
    const degs = [(j1 * 180) / Math.PI, aOf(1), aOf(2), (wristYaw * 180) / Math.PI, aOf(4), ((wristYaw + j1) * 180) / Math.PI];
    const rads = [j1, ...degs.slice(1).map((d) => (d * Math.PI) / 180)];
    const fk = (q: number[]) => {
      const r = SEG[1] * Math.sin(q[1]) + SEG[2] * Math.sin(q[1] + q[2]) + (SEG[3] + SEG[4] + SEG[5]) * Math.sin(q[1] + q[2] + q[4] * 0.5);
      const y = SEG[0] + SEG[1] * Math.cos(q[1]) + SEG[2] * Math.cos(q[1] + q[2]) + (SEG[3] + SEG[4] + SEG[5]) * Math.cos(q[1] + q[2] + q[4] * 0.5);
      return [r * Math.cos(q[0]), y, r * Math.sin(q[0])];
    };
    const p0 = fk(rads); const eps = 0.004; const J: number[][] = [[], [], []];
    for (let c = 0; c < 6; c++) {
      const q2 = [...rads]; q2[c] += eps; const p2 = fk(q2);
      J[0].push((p2[0] - p0[0]) / eps); J[1].push((p2[1] - p0[1]) / eps); J[2].push((p2[2] - p0[2]) / eps);
    }
    const jjt = [[0,0,0],[0,0,0],[0,0,0]];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) for (let k = 0; k < 6; k++) jjt[r][c] += J[r][k] * J[c][k];
    return { degs, cond: jacobiCond3x3(jjt) };
  }
  function stepPhysics(dt: number): string | null {
    if (keys.has('q')) { autoActive = false; target.y = Math.max(0.18, target.y - 1.5 * dt); }
    if (keys.has('e')) { autoActive = false; target.y = Math.min(3.6, target.y + 1.5 * dt); }
    let gpName: string | null = null;
    const pads = typeof navigator.getGamepads === 'function' ? navigator.getGamepads() : [];
    const gp = pads.find((g): g is Gamepad => g !== null && g.connected);
    if (gp) {
      gpName = gp.id.slice(0, 28);
      const lx = deadzoneCurve(gp.axes[0] ?? 0); const ly = deadzoneCurve(gp.axes[1] ?? 0);
      const rx = deadzoneCurve(gp.axes[2] ?? 0); const ry = deadzoneCurve(gp.axes[3] ?? 0);
      if (lx || ly || ry) autoActive = false;
      target.x = Math.max(-3.2, Math.min(3.2, target.x + lx * 2.2 * dt));
      target.z = Math.max(-3.2, Math.min(3.2, target.z + ly * 2.2 * dt));
      target.y = Math.max(0.18, Math.min(3.6, target.y - ry * 2.0 * dt));
      wristYaw += rx * 2.0 * dt;
      const lt = gp.buttons[6]?.value ?? 0; const rt = gp.buttons[7]?.value ?? 0;
      if (lt > 0.05 || rt > 0.05) grip = Math.max(0.05, Math.min(1, grip + (lt - rt) * 1.4 * dt));
    }
    if (autoActive) {
      const wp = autoWps[autoStep]; autoT += dt / wp.dur;
      const s = cubicSmooth(Math.min(1, autoT));
      target.lerpVectors(autoFrom, new THREE.Vector3(...wp.p), s);
      grip += (wp.g - grip) * 0.14;
      if (autoT >= 1) { autoT = 0; autoFrom.copy(target); autoStep++; if (autoStep >= autoWps.length) { autoActive = false; autoStep = 0; } }
    }
    solveFabrik(target);
    const ee = pts[6];
    if (!heldPart && grip < 0.34) {
      const found = parts.find((p) => p.pos.distanceTo(ee) < 0.44);
      if (found) { heldPart = found; found.held = true; found.vel.set(0, 0, 0); }
    } else if (heldPart && grip > 0.46) {
      heldPart.held = false; heldPart = null;
    }
    for (const p of parts) {
      if (p.held) { p.pos.copy(ee); p.pos.y -= p.size * 0.35; }
      else {
        p.vel.y -= 9.81 * dt; p.pos.addScaledVector(p.vel, dt);
        let floorY = p.size / 2;
        for (const q of parts) {
          if (q === p || q.held) continue;
          const horiz = Math.hypot(p.pos.x - q.pos.x, p.pos.z - q.pos.z);
          if (horiz < (p.size + q.size) * 0.48 && p.pos.y >= q.pos.y) floorY = Math.max(floorY, q.pos.y + q.size / 2 + p.size / 2);
        }
        if (p.pos.y < floorY) { p.pos.y = floorY; p.vel.y = 0; p.vel.x *= 0.78; p.vel.z *= 0.78; }
      }
      p.mesh.position.copy(p.pos);
    }
    return gpName;
  }
  let raf = 0; let acc = 0; let prev = performance.now(); let telAcc = 0; let lastGp: string | null = null;
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - prev) / 1000); prev = now; acc += dt;
    while (acc >= FIXED_DT) { lastGp = stepPhysics(FIXED_DT); acc -= FIXED_DT; }
    for (let i = 0; i < 6; i++) {
      const a = pts[i]; const b = pts[i + 1];
      tmpDir.subVectors(b, a).normalize(); tmpQ.setFromUnitVectors(upAxis, tmpDir);
      linkMeshes[i].position.copy(a).lerp(b, 0.5);
      linkMeshes[i].quaternion.slerp(tmpQ, 0.35);
      jointMeshes[i].position.copy(a);
    }
    gripGroup.position.copy(pts[6]); gripGroup.rotation.y = wristYaw;
    jawL.position.x = -0.05 - grip * 0.14; jawR.position.x = 0.05 + grip * 0.14;
    tgtMesh.position.copy(target);
    const lp = laserGeo.attributes.position as THREE.BufferAttribute;
    lp.setXYZ(0, target.x, target.y, target.z); lp.setXYZ(1, target.x, 0.01, target.z);
    lp.setXYZ(2, target.x - 0.25, 0.01, target.z); lp.setXYZ(3, target.x + 0.25, 0.01, target.z);
    lp.needsUpdate = true;
    orbit.update(dt); renderer.render(scene, camera);
    telAcc += dt;
    if (telAcc >= 0.06) {
      telAcc = 0; const { degs, cond } = computeAnglesAndCond();
      onTelemetry({ jointsDeg: degs, eePos: [pts[6].x, pts[6].y, pts[6].z], errorMm: pts[6].distanceTo(target) * 1000, condJ: cond, singular: cond > 18, gripper: grip, holding: heldPart ? heldPart.id : null, gamepad: lastGp, autoActive });
    }
  };
  raf = requestAnimationFrame(loop);
  return {
    setTarget: (x, y, z) => { autoActive = false; target.set(x, y, z); },
    setGrip: (v) => { autoActive = false; grip = Math.max(0.05, Math.min(1, v)); },
    triggerAuto: () => { autoActive = true; autoStep = 0; autoT = 0; autoFrom.copy(target); },
    resetParts: () => { heldPart = null; parts.forEach((p, i) => { p.held = false; p.vel.set(0, 0, 0); p.pos.set(partDefs[i].x, p.size / 2, partDefs[i].z); }); },
    dispose: () => {
      cancelAnimationFrame(raf); orbit.dispose();
      window.removeEventListener('keydown', onKeyDown); window.removeEventListener('keyup', onKeyUp); window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onPtr); renderer.domElement.removeEventListener('wheel', onWheelY);
      disposeTree(scene); renderer.dispose();
    },
  };
}
