import * as THREE from 'three';
import { FIXED_DT, OrbitRig, createRenderer, disposeTree, type EngineDisposable } from './orbit';
export type ScenarioId = 'torre' | 'puente' | 'piramide';
export interface PhysicsTelemetry { bodies: number; sleeping: number; impactJ: number; momentum: number; gravity: number; }
export interface PhysicsController extends EngineDisposable {
  loadScenario: (id: ScenarioId) => void; setGravity: (g: number) => void;
  setCannon: (angleDeg: number, speed: number, cd: number) => void; fire: () => void;
}
interface RigidBody3D {
  kind: "box" | "sphere"; pos: THREE.Vector3; vel: THREE.Vector3;
  half: THREE.Vector3; radius: number; mass: number; invMass: number;
  restitution: number; friction: number; sleepTime: number; sleeping: boolean; isProj: boolean; mesh: THREE.Mesh;
}
export function createPhysicsEngine(container: HTMLElement, onTel: (t: PhysicsTelemetry) => void): PhysicsController {
  const renderer = createRenderer(container);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0a0d12);
  const camera = new THREE.PerspectiveCamera(45, container.clientWidth / Math.max(1, container.clientHeight), 0.1, 120);
  const orbit = new OrbitRig(camera, renderer.domElement, { theta: 0.9, phi: 1.15, radius: 13.5, target: [0.5, 2.0, 0] });
  scene.add(new THREE.HemisphereLight(0xeceae3, 0x161b24, 0.8));
  const sun = new THREE.DirectionalLight(0xffffff, 1.35); sun.position.set(8, 12, 6); sun.castShadow = true; scene.add(sun);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(36, 36), new THREE.MeshStandardMaterial({ color: 0x11161e, roughness: 0.9 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  scene.add(new THREE.GridHelper(28, 28, 0x2d3543, 0x191f2a));
  const bodyGroup = new THREE.Group(); scene.add(bodyGroup);
  const cannonOrigin = new THREE.Vector3(-7.2, 1.3, 0);
  const cannonMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 1.3, 16), new THREE.MeshStandardMaterial({ color: 0xe86a33, metalness: 0.6, roughness: 0.3 }));
  cannonMesh.position.copy(cannonOrigin); scene.add(cannonMesh);
  const arcGeo = new THREE.BufferGeometry(); const arcLine = new THREE.Line(arcGeo, new THREE.LineBasicMaterial({ color: 0xe4b04a })); scene.add(arcLine);
  let bodies: RigidBody3D[] = []; let gravity = 9.81; let angleDeg = 28; let speed = 15; let dragCd = 0.47;
  let impactJ = 0; let momentum = 0; const projMass = 3.2; const projR = 0.28;
  const updateArc = () => {
    const rad = (angleDeg * Math.PI) / 180; cannonMesh.rotation.z = -(Math.PI / 2 - rad);
    const p = cannonOrigin.clone(); const v = new THREE.Vector3(Math.cos(rad) * speed, Math.sin(rad) * speed, 0);
    const pts: THREE.Vector3[] = [p.clone()]; const k = 0.5 * 1.225 * dragCd * (Math.PI * projR * projR) / projMass;
    for (let i = 0; i < 160; i++) {
      const dt = 0.02; const vm = v.length();
      v.x -= k * vm * v.x * dt; v.y += (-gravity - k * vm * v.y) * dt; p.addScaledVector(v, dt);
      pts.push(p.clone()); if (p.y <= projR) break;
    }
    arcGeo.setFromPoints(pts);
  };
  const addBox = (x: number, y: number, z: number, sx: number, sy: number, sz: number, color: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), new THREE.MeshStandardMaterial({ color, roughness: 0.48, metalness: 0.2 }));
    m.castShadow = true; m.receiveShadow = true; bodyGroup.add(m);
    const mass = Math.max(0.5, sx * sy * sz * 2.2);
    bodies.push({ kind: "box", pos: new THREE.Vector3(x, y, z), vel: new THREE.Vector3(), half: new THREE.Vector3(sx / 2, sy / 2, sz / 2), radius: 0, mass, invMass: 1 / mass, restitution: 0.14, friction: 0.62, sleepTime: 0, sleeping: true, isProj: false, mesh: m });
  };
  const loadScenario = (id: ScenarioId) => {
    disposeTree(bodyGroup); bodyGroup.clear(); bodies = []; impactJ = 0; momentum = 0;
    if (id === "torre") {
      for (let l = 0; l < 6; l++) {
        const y = 0.35 + l * 0.7;
        if (l % 2 === 0) { addBox(1.4, y, -0.55, 0.7, 0.7, 0.7, 0x5d98e8); addBox(1.4, y, 0.55, 0.7, 0.7, 0.7, 0x5d98e8); }
        else { addBox(1.4, y, 0, 0.8, 0.7, 1.9, 0xeceae3); }
      }
    } else if (id === "puente") {
      for (const z of [-1.2, 1.2]) { addBox(1.4, 0.8, z, 0.75, 1.6, 0.75, 0x5d98e8); addBox(1.4, 2.0, z, 0.75, 0.8, 0.75, 0x5d98e8); }
      addBox(1.4, 2.75, 0, 0.9, 0.65, 3.4, 0xeceae3);
      addBox(1.4, 3.45, 0, 0.7, 0.7, 0.7, 0x35b59a);
    } else {
      for (let r = 0; r < 4; r++) {
        const n = 4 - r; const y = 0.38 + r * 0.76;
        for (let i = 0; i < n; i++) addBox(1.4, y, (i - (n - 1) / 2) * 0.86, 0.75, 0.75, 0.75, r % 2 === 0 ? 0x5d98e8 : 0xeceae3);
      }
    }
    bodies.forEach((b) => b.mesh.position.copy(b.pos)); updateArc();
  };
  const fire = () => {
    const rad = (angleDeg * Math.PI) / 180;
    const m = new THREE.Mesh(new THREE.SphereGeometry(projR, 20, 16), new THREE.MeshStandardMaterial({ color: 0xe86a33, metalness: 0.75, roughness: 0.25 }));
    m.castShadow = true; bodyGroup.add(m);
    bodies.push({ kind: "sphere", pos: cannonOrigin.clone(), vel: new THREE.Vector3(Math.cos(rad) * speed, Math.sin(rad) * speed, 0), half: new THREE.Vector3(projR, projR, projR), radius: projR, mass: projMass, invMass: 1 / projMass, restitution: 0.38, friction: 0.4, sleepTime: 0, sleeping: false, isProj: true, mesh: m });
  };
  const resolvePair = (a: RigidBody3D, b: RigidBody3D, n: THREE.Vector3, pen: number) => {
    const invSum = a.invMass + b.invMass; if (invSum <= 0) return;
    const corr = Math.max(0, pen - 0.004) * 0.65 / invSum;
    a.pos.addScaledVector(n, -corr * a.invMass); b.pos.addScaledVector(n, corr * b.invMass);
    const rv = b.vel.clone().sub(a.vel); const velN = rv.dot(n); if (velN > 0) return;
    const e = Math.min(a.restitution, b.restitution); const j = (-(1 + e) * velN) / invSum;
    const imp = n.clone().multiplyScalar(j);
    a.vel.addScaledVector(imp, -a.invMass); b.vel.addScaledVector(imp, b.invMass);
    if ((a.isProj || b.isProj) && Math.abs(velN) > 2) {
      const rel = Math.abs(velN); impactJ = Math.max(impactJ, 0.5 * projMass * rel * rel); momentum = Math.max(momentum, projMass * rel);
    }
    const tVec = rv.clone().addScaledVector(n, -velN);
    if (tVec.lengthSq() > 1e-6) {
      tVec.normalize(); const jt = Math.max(-j * Math.min(a.friction, b.friction), Math.min(j * Math.min(a.friction, b.friction), -rv.dot(tVec) / invSum));
      a.vel.addScaledVector(tVec, -jt * a.invMass); b.vel.addScaledVector(tVec, jt * b.invMass);
    }
    if (a.vel.length() > 0.14) { a.sleeping = false; a.sleepTime = 0; }
    if (b.vel.length() > 0.14) { b.sleeping = false; b.sleepTime = 0; }
  };
  const step = (dt: number) => {
    for (const b of bodies) {
      if (b.sleeping) continue;
      b.vel.y -= gravity * dt;
      if (b.isProj) { const k = 0.5 * 1.225 * dragCd * (Math.PI * projR * projR) / b.mass; const vm = b.vel.length(); b.vel.addScaledVector(b.vel, -k * vm * dt); }
      b.pos.addScaledVector(b.vel, dt);
    }
    for (let it = 0; it < 6; it++) {
      for (const b of bodies) {
        const fy = b.kind === "sphere" ? b.radius : b.half.y;
        if (b.pos.y < fy) { b.pos.y = fy; if (b.vel.y < 0) b.vel.y = -b.vel.y * b.restitution * (Math.abs(b.vel.y) < 0.8 ? 0 : 1); b.vel.x *= 0.92; b.vel.z *= 0.92; }
      }
      for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) {
        const a = bodies[i]; const b = bodies[j]; if (a.sleeping && b.sleeping) continue;
        if (a.kind === "box" && b.kind === "box") {
          const ox = a.half.x + b.half.x - Math.abs(b.pos.x - a.pos.x);
          const oy = a.half.y + b.half.y - Math.abs(b.pos.y - a.pos.y);
          const oz = a.half.z + b.half.z - Math.abs(b.pos.z - a.pos.z);
          if (ox > 0 && oy > 0 && oz > 0) {
            if (oy <= ox && oy <= oz) resolvePair(a, b, new THREE.Vector3(0, b.pos.y >= a.pos.y ? 1 : -1, 0), oy);
            else if (ox <= oz) resolvePair(a, b, new THREE.Vector3(b.pos.x >= a.pos.x ? 1 : -1, 0, 0), ox);
            else resolvePair(a, b, new THREE.Vector3(0, 0, b.pos.z >= a.pos.z ? 1 : -1), oz);
          }
        } else {
          const sp = a.kind === "sphere" ? a : b; const bx = a.kind === "sphere" ? b : a;
          const cp = new THREE.Vector3(Math.max(bx.pos.x - bx.half.x, Math.min(sp.pos.x, bx.pos.x + bx.half.x)), Math.max(bx.pos.y - bx.half.y, Math.min(sp.pos.y, bx.pos.y + bx.half.y)), Math.max(bx.pos.z - bx.half.z, Math.min(sp.pos.z, bx.pos.z + bx.half.z)));
          const d = sp.pos.clone().sub(cp); const dl = d.length();
          if (dl < sp.radius && dl > 1e-6) { const n = d.divideScalar(dl); if (a === sp) resolvePair(bx, sp, n, sp.radius - dl); else resolvePair(bx, sp, n, sp.radius - dl); }
        }
      }
    }
    for (const b of bodies) {
      if (!b.sleeping) {
        if (b.vel.length() < 0.06) { b.sleepTime += dt; if (b.sleepTime > 0.45) { b.sleeping = true; b.vel.set(0, 0, 0); } } else b.sleepTime = 0;
      }
      b.mesh.position.copy(b.pos);
    }
  };
  loadScenario("torre");
  const onResize = () => { const w = Math.max(1, container.clientWidth); const h = Math.max(1, container.clientHeight); camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h); };
  window.addEventListener('resize', onResize);
  let raf = 0; let prev = performance.now(); let acc = 0; let telAcc = 0;
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop); const dt = Math.min(0.05, (now - prev) / 1000); prev = now; acc += dt;
    while (acc >= FIXED_DT) { step(FIXED_DT); acc -= FIXED_DT; }
    orbit.update(dt); renderer.render(scene, camera);
    telAcc += dt; if (telAcc >= 0.08) { telAcc = 0; onTel({ bodies: bodies.length, sleeping: bodies.filter((b) => b.sleeping).length, impactJ, momentum, gravity }); }
  };
  raf = requestAnimationFrame(loop);
  return {
    loadScenario, setGravity: (g) => { gravity = g; updateArc(); },
    setCannon: (a, s, c) => { angleDeg = a; speed = s; dragCd = c; updateArc(); }, fire,
    dispose: () => { cancelAnimationFrame(raf); orbit.dispose(); window.removeEventListener("resize", onResize); disposeTree(scene); renderer.dispose(); },
  };
}
