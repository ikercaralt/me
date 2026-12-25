const $ = (id) => document.getElementById(id);

const stage = $('kin-stage');
const engineEl = $('kin-engine');
const xInput = $('kin-x');
const yInput = $('kin-y');
const zInput = $('kin-z');

const BASE_H = 0.55;
const L1 = 2.1;
const L2 = 1.9;

let target = { x: 2.0, y: 2.2, z: 1.2 };
let current = { yaw: 0, shoulder: 1.1, elbow: -1.1 };
let autoDemo = false;
let demoTime = 0;

function solveIK(tx, ty, tz) {
  const yaw = Math.atan2(-tz, tx);
  let r = Math.hypot(tx, tz);
  let dy = ty - BASE_H;
  const distRaw = Math.hypot(r, dy);
  const maxR = L1 + L2 - 0.02;
  const minR = Math.abs(L1 - L2) + 0.2;
  const clamped = distRaw > maxR || distRaw < minR;
  const dist = Math.max(minR, Math.min(maxR, distRaw));

  if (distRaw > 1e-6 && clamped) {
    const scale = dist / distRaw;
    r *= scale;
    dy *= scale;
  }

  const cosB = Math.max(-1, Math.min(1, (dist * dist - L1 * L1 - L2 * L2) / (2 * L1 * L2)));
  const elbow = -Math.acos(cosB);
  const alpha = Math.atan2(dy, r);
  const beta = Math.atan2(L2 * Math.sin(-elbow), L1 + L2 * Math.cos(elbow));
  const shoulder = alpha + beta;

  return { yaw, shoulder, elbow, clamped };
}

function updateReadouts(ik) {
  const deg = (rad) => ((rad * 180) / Math.PI).toFixed(1) + '°';
  $('kin-x-val').textContent = target.x.toFixed(2);
  $('kin-y-val').textContent = target.y.toFixed(2);
  $('kin-z-val').textContent = target.z.toFixed(2);
  $('kin-t1').textContent = deg(ik.yaw);
  $('kin-t2').textContent = deg(ik.shoulder);
  $('kin-t3').textContent = deg(ik.elbow);

  const reachEl = $('kin-reach');
  reachEl.textContent = ik.clamped ? 'LÍMITE' : 'OK';
  reachEl.style.color = ik.clamped ? '#e4b04a' : '#35b59a';

  const cy = Math.cos(ik.yaw);
  const sy = Math.sin(ik.yaw);
  const cs = Math.cos(ik.shoulder + ik.elbow);
  const ss = Math.sin(ik.shoulder + ik.elbow);
  const f = (n) => (n >= 0 ? ' ' : '') + n.toFixed(2);

  $('kin-matrix').textContent = [
    'T_ee (matriz homogénea 4x4):',
    '[' + f(cy * cs) + ' ' + f(-cy * ss) + ' ' + f(sy) + ' ' + f(target.x) + ']',
    '[' + f(ss)      + ' ' + f(cs)       + '  0.00 ' + f(target.y) + ']',
    '[' + f(-sy * cs)+ ' ' + f(sy * ss)  + ' ' + f(cy) + ' ' + f(target.z) + ']',
    '[ 0.00  0.00  0.00  1.00]',
  ].join('\n');
}

function setTarget(x, y, z) {
  target.x = x;
  target.y = y;
  target.z = z;
  xInput.value = String(x);
  yInput.value = String(y);
  zInput.value = String(z);
}

function bindControls() {
  const onSlide = () => {
    autoDemo = false;
    $('kin-sweep').classList.remove('active');
    target.x = Number(xInput.value);
    target.y = Number(yInput.value);
    target.z = Number(zInput.value);
  };
  xInput.addEventListener('input', onSlide);
  yInput.addEventListener('input', onSlide);
  zInput.addEventListener('input', onSlide);
  $('kin-pick-a').addEventListener('click', () => { autoDemo = false; $('kin-sweep').classList.remove('active'); setTarget(2.1, 1.3, 1.5); });
  $('kin-pick-b').addEventListener('click', () => { autoDemo = false; $('kin-sweep').classList.remove('active'); setTarget(-1.9, 3.0, -1.2); });
  $('kin-sweep').addEventListener('click', () => {
    autoDemo = !autoDemo;
    $('kin-sweep').classList.toggle('active', autoDemo);
  });
}

function runFallback2D() {
  engineEl.textContent = 'Visor geométrico 2D (CDN 3D no disponible)';
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 360;
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  stage.innerHTML = '';
  stage.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  function frame() {
    if (autoDemo) {
      demoTime += 0.025;
      setTarget(Math.cos(demoTime) * 2.2, 2.0 + Math.sin(demoTime * 1.6) * 0.9, Math.sin(demoTime) * 1.8);
    }
    const ik = solveIK(target.x, target.y, target.z);
    current.yaw += (ik.yaw - current.yaw) * 0.14;
    current.shoulder += (ik.shoulder - current.shoulder) * 0.14;
    current.elbow += (ik.elbow - current.elbow) * 0.14;
    updateReadouts(ik);

    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = '#0a0d12';
    ctx.fillRect(0, 0, w, h);

    const ox = w * 0.42;
    const oy = h - 42;
    const scale = 68;
    const p0x = ox;
    const p0y = oy - BASE_H * scale;
    const p1x = p0x + Math.cos(current.shoulder) * L1 * scale;
    const p1y = p0y - Math.sin(current.shoulder) * L1 * scale;
    const p2x = p1x + Math.cos(current.shoulder + current.elbow) * L2 * scale;
    const p2y = p1y - Math.sin(current.shoulder + current.elbow) * L2 * scale;

    ctx.strokeStyle = '#2d3543';
    ctx.beginPath(); ctx.moveTo(40, oy); ctx.lineTo(w - 40, oy); ctx.stroke();

    ctx.lineWidth = 10; ctx.lineCap = 'round';
    ctx.strokeStyle = '#5d98e8';
    ctx.beginPath(); ctx.moveTo(p0x, p0y); ctx.lineTo(p1x, p1y); ctx.stroke();
    ctx.strokeStyle = '#eceae3';
    ctx.beginPath(); ctx.moveTo(p1x, p1y); ctx.lineTo(p2x, p2y); ctx.stroke();

    ctx.fillStyle = '#e86a33';
    ctx.beginPath(); ctx.arc(p2x, p2y, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#35b59a';
    ctx.beginPath(); ctx.arc(ox + Math.hypot(target.x, target.z) * scale, oy - target.y * scale, 6, 0, Math.PI * 2); ctx.fill();
    requestAnimationFrame(frame);
  }
  frame();
}

async function init3D() {
  try {
    const THREE = await import('three');
    const { OrbitControls } = await import('three/addons/controls/OrbitControls.js');

    engineEl.textContent = 'Three.js 3D · Arrastra para rotar cámara';
    stage.style.touchAction = 'none';

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0a0d12');

    const camera = new THREE.PerspectiveCamera(44, stage.clientWidth / Math.max(1, stage.clientHeight), 0.1, 100);
    camera.position.set(5.4, 4.4, 6.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(stage.clientWidth, stage.clientHeight);
    stage.innerHTML = '';
    stage.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1.8, 0);
    controls.enableDamping = true;
    controls.minDistance = 3;
    controls.maxDistance = 14;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.update();

    scene.add(new THREE.AmbientLight('#eceae3', 0.55));
    const keyLight = new THREE.DirectionalLight('#ffffff', 1.25);
    keyLight.position.set(6, 10, 6);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight('#5d98e8', 0.55);
    rimLight.position.set(-6, 4, -5);
    scene.add(rimLight);

    scene.add(new THREE.GridHelper(10, 20, '#2d3543', '#191e27'));

    const matMetal = new THREE.MeshStandardMaterial({ color: '#212834', roughness: 0.45, metalness: 0.65 });
    const matLink1 = new THREE.MeshStandardMaterial({ color: '#5d98e8', roughness: 0.35, metalness: 0.4 });
    const matLink2 = new THREE.MeshStandardMaterial({ color: '#eceae3', roughness: 0.35, metalness: 0.35 });
    const matJoint = new THREE.MeshStandardMaterial({ color: '#e86a33', roughness: 0.3, metalness: 0.45 });
    const matTarget = new THREE.MeshStandardMaterial({ color: '#35b59a', emissive: '#35b59a', emissiveIntensity: 0.45 });

    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.85, 0.25, 32), matMetal);
    pedestal.position.y = 0.125;
    scene.add(pedestal);

    const baseGroup = new THREE.Group();
    scene.add(baseGroup);

    const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, BASE_H, 24), matMetal);
    turret.position.y = BASE_H / 2;
    baseGroup.add(turret);

    const shoulderGroup = new THREE.Group();
    shoulderGroup.position.set(0, BASE_H, 0);
    baseGroup.add(shoulderGroup);

    const j1 = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 16), matJoint);
    shoulderGroup.add(j1);

    const link1 = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, L1, 20), matLink1);
    link1.rotation.z = -Math.PI / 2;
    link1.position.x = L1 / 2;
    shoulderGroup.add(link1);

    const elbowGroup = new THREE.Group();
    elbowGroup.position.set(L1, 0, 0);
    shoulderGroup.add(elbowGroup);

    const j2 = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 16), matJoint);
    elbowGroup.add(j2);

    const link2 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, L2, 20), matLink2);
    link2.rotation.z = -Math.PI / 2;
    link2.position.x = L2 / 2;
    elbowGroup.add(link2);

    const gripperGroup = new THREE.Group();
    gripperGroup.position.set(L2, 0, 0);
    elbowGroup.add(gripperGroup);

    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.26, 12), matJoint);
    tip.rotation.z = -Math.PI / 2;
    tip.position.x = 0.08;
    gripperGroup.add(tip);

    const targetMesh = new THREE.Mesh(new THREE.SphereGeometry(0.14, 20, 16), matTarget);
    scene.add(targetMesh);

    const handleResize = () => {
      const w = stage.clientWidth;
      const h = Math.max(1, stage.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    function animate() {
      if (autoDemo) {
        demoTime += 0.02;
        setTarget(
          Math.cos(demoTime) * 2.3,
          1.9 + Math.sin(demoTime * 1.7) * 1.1,
          Math.sin(demoTime) * 2.1
        );
      }
      const ik = solveIK(target.x, target.y, target.z);
      current.yaw += (ik.yaw - current.yaw) * 0.14;
      current.shoulder += (ik.shoulder - current.shoulder) * 0.14;
      current.elbow += (ik.elbow - current.elbow) * 0.14;

      baseGroup.rotation.y = current.yaw;
      shoulderGroup.rotation.z = current.shoulder;
      elbowGroup.rotation.z = current.elbow;
      targetMesh.position.set(target.x, target.y, target.z);

      updateReadouts(ik);
      controls.update();
      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    }
    animate();
  } catch (error) {
    console.error('Three.js initialization failed; using the 2D fallback.', error);
    runFallback2D();
  }
}

if (stage) {
  bindControls();
  void init3D();
}
