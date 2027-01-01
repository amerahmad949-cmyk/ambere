/* Ambere — 3D perfume favour, modelled on the owner's bottle photos.
   Square thick-glass bottle with champagne perfume, slanted black cap, knurled gold collar
   and the gold monogram clip on the front. Lit by a procedural photo studio (softboxes) so the glass
   shows the long bright highlights of a product photograph. Loaded only when its section is near. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

/* ---------- procedural photo studio: softboxes reflected by the glass ---------- */
function studio(renderer) {
  const env = new THREE.Scene();
  env.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ color: 0x1c1915, side: THREE.BackSide })));
  const box = (w, h, x, y, z, k, tint = 0xffffff) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(tint).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m);
  };
  box(1.1, 9, -6, 1.5, 3, 5);           // tall strip, left front: the long highlight down the glass
  box(0.9, 9, 6.5, 1, 1.5, 4);          // tall strip, right
  box(9, 5, 0, 9, 0, 1.8, 0xfff1dc);      // big warm overhead
  box(10, 3, 0, 1, -8, 2.5, 0xffd7a0);  // warm light behind: makes the perfume glow
  box(14, 2, 0, -6, 0, 0.6);            // floor bounce
  // front: separate bars with dark gaps, so flat polished gold shows bands of light and dark instead of one flat yellow
  box(1.5, 5, -2.6, 0.2, 8, 2.2, 0xffecd0); box(0.8, 5, 0.1, -0.4, 8, 1.5, 0xffe4bd); box(1.3, 5, 2.5, 0, 8, 2.4, 0xfff3e0);
  box(9, 0.9, 0, -3.1, 7.4, 1.2, 0xffe0b0);
  const pm = new THREE.PMREMGenerator(renderer);
  const tex = pm.fromScene(env, 0.02).texture; pm.dispose();
  return tex;
}
function shadowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d'), gr = x.createRadialGradient(128, 128, 6, 128, 128, 128);
  gr.addColorStop(0, 'rgba(40,28,10,.55)'); gr.addColorStop(.45, 'rgba(40,28,10,.2)'); gr.addColorStop(1, 'rgba(40,28,10,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

export async function mount(stage, { reduced = false } = {}) {
  const gltf = await new GLTFLoader().loadAsync(new URL('./models/bottle-30.glb', import.meta.url).href);
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' }); }
  catch (e) { stage.classList.add('no3d'); return null; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  stage.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xFBF8F1);
  scene.environment = studio(renderer); scene.environmentIntensity = 1.45;
  // no direct 'sun': on smooth flat glass it flashes whole faces white; the softboxes carry the highlights
  scene.add(new THREE.HemisphereLight(0xffffff, 0xe6d9c3, 2.2));

  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 50);

  const mat = {
    // Real refraction. The perfume and the inner wall are DoubleSide on purpose: three.js draws the back faces of
    // double-sided transmissive meshes into the buffer the outer glass refracts, so they stay visible through it.
    glass: new THREE.MeshPhysicalMaterial({
      color: 0xffffff, roughness: 0, metalness: 0, transmission: 1, thickness: 0.32, ior: 1.46, specularIntensity: 1,
      attenuationColor: new THREE.Color(0xf4f4ea), attenuationDistance: 4
    }),
    inner: new THREE.MeshPhysicalMaterial({
      color: 0xffffff, roughness: 0, metalness: 0, transmission: 1, thickness: 0.05, ior: 1.3, side: THREE.DoubleSide
    }),
    perfume: new THREE.MeshPhysicalMaterial({
      color: 0xffffff, roughness: 0, metalness: 0, transmission: 1, thickness: 0.3, ior: 1.3, side: THREE.DoubleSide,
      attenuationColor: new THREE.Color(0xf0bd72), attenuationDistance: 0.5
    }),
    cap: new THREE.MeshPhysicalMaterial({ color: 0x0b0b0c, roughness: 0.3, metalness: 0, clearcoat: 0.4, clearcoatRoughness: 0.12, envMapIntensity: 1.4, flatShading: false }),
    gold: new THREE.MeshPhysicalMaterial({ color: 0xf5dba6, metalness: 1, roughness: 0.32, emissive: 0x4d3510, emissiveIntensity: 0.35 }),
    logo: new THREE.MeshPhysicalMaterial({ color: 0xf7d594, metalness: 1, roughness: 0.15, emissive: 0x5a4216, emissiveIntensity: 0.25 }),
    gap: new THREE.MeshBasicMaterial({ color: 0x0a0806 }),
    tube: new THREE.MeshPhysicalMaterial({ color: 0xe9d3a4, roughness: 0.25, metalness: 0 }),
    // thick-glass edges: a dark refraction line just inside every edge, a bright line on the bevel, and the heavy base
    edges: new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      vertexShader: 'varying vec3 p; varying vec3 n; varying float f; void main(){ p = position; n = abs(normal); vec4 v = modelViewMatrix * vec4(position, 1.0); f = 1.0 - abs(dot(normalize(normalMatrix * normal), normalize(-v.xyz))); gl_Position = projectionMatrix * v; }',
      fragmentShader: `varying vec3 p; varying vec3 n; varying float f;
        float band(float d, float c, float w){ return smoothstep(w, 0.0, abs(d - c)); }
        void main(){
          vec3 e = vec3(0.5, 0.5, 0.275) - abs(p - vec3(0.0, 0.5, 0.0));           // distance to each pair of walls
          float d = n.x > 0.7 ? min(e.y, e.z) : n.y > 0.7 ? min(e.x, e.z) : min(e.x, e.y);
          float up = n.y > 0.7 ? 0.0 : 1.0;
          float dark = 0.34 * band(d, 0.040, 0.014) + 0.13 * smoothstep(0.10, 0.03, d) + 0.16 * f * f;
          dark += up * (0.20 * band(p.y, 0.205, 0.05) + 0.10 * smoothstep(0.20, 0.02, p.y));
          float lit = 0.95 * band(d, 0.018, 0.012) + 0.45 * band(d, 0.060, 0.010);
          lit += up * 0.75 * band(p.y, 0.095, 0.022) * smoothstep(0.03, 0.12, d + 0.04);
          float a = clamp(dark + lit, 0.0, 0.92);
          vec3 c = mix(vec3(0.30, 0.27, 0.21), vec3(1.0, 0.995, 0.97), clamp(lit / max(dark + lit, 0.001), 0.0, 1.0));
          gl_FragColor = vec4(c, a);
        }`
    })
  };

  // In three r170 a material's envMapIntensity only applies when the map is set on the material itself
  // (scene.environment always uses full strength), so the glass and cap get the studio map directly.
  const envTex = scene.environment;
  [[mat.glass, 0.55], [mat.inner, 0.3], [mat.perfume, 0.4], [mat.cap, 0.6]].forEach(([m, k]) => { m.envMap = envTex; m.envMapIntensity = k; });

  // The shapes come from Blender (models/bottle-30.glb); the site gives each named part its material.
  const bottle = new THREE.Group(), H = 1.0, capTopY = 1.64;
  const PARTS = { perfume: [mat.perfume, 0], cavity: [mat.inner, 2], tube: [mat.tube, 0], collar: [mat.gold, 0], gap: [mat.gap, 0], cap: [mat.cap, 0], logo: [mat.logo, 0], glass: [mat.glass, 5] };
  gltf.scene.traverse(o => {
    if (!o.isMesh) return;
    const part = PARTS[o.name]; if (!part) return;
    const m = new THREE.Mesh(o.geometry, part[0]); m.renderOrder = part[1]; bottle.add(m);
    if (o.name === 'glass') { const e = new THREE.Mesh(o.geometry, mat.edges); e.renderOrder = 6; bottle.add(e); }
  });
  // hammered beads on the gold collar (one small shape repeated, so the model file stays light)
  const rows = 10, perRow = 56, CR = 0.168, CH = 0.15, m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = V(0.72, 0.76, 1);
  const beads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0098, 8, 5), mat.gold, rows * perRow);
  for (let r = 0; r < rows; r++) for (let i = 0; i < perRow; i++) {
    const a = (i + (r % 2) * 0.5) / perRow * Math.PI * 2;
    q.setFromAxisAngle(V(0, 1, 0), -a);
    m4.compose(V(Math.cos(a) * CR, H + 0.0215 + r * (CH - 0.041) / (rows - 1), Math.sin(a) * CR), q, sc); beads.setMatrixAt(r * perRow + i, m4);
  }
  bottle.add(beads);

  const lift = -capTopY / 2;
  bottle.position.y = lift; scene.add(bottle);

  // soft contact shadow on the paper
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.7), new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = lift - 0.002; scene.add(shadow);

  const glowC = document.createElement('canvas'); glowC.width = glowC.height = 128;
  { const g2 = glowC.getContext('2d'), gr = g2.createRadialGradient(64, 64, 2, 64, 64, 64); gr.addColorStop(0, 'rgba(240,176,70,.5)'); gr.addColorStop(1, 'rgba(240,176,70,0)'); g2.fillStyle = gr; g2.fillRect(0, 0, 128, 128); }
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.75), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(glowC), transparent: true, depthWrite: false }));
  glow.rotation.x = -Math.PI / 2; glow.position.set(0.22, lift + 0.001, 0.3); scene.add(glow);

  /* ---- drag to turn (sideways only, so vertical swipes still scroll the page) ---- */
  let angle = -0.42, vel = 0, dragging = false, lastX = 0, moved = false;
  let running = false, onScreen = false, last = 0, held = false;
  const el = renderer.domElement;
  function draw() { bottle.rotation.y = angle; renderer.render(scene, camera); }

  /* ---- framing ---- */
  const target = new THREE.Vector3(0, 0.02, 0);
  function resize() {
    const w = stage.clientWidth - 16, h = stage.clientHeight - 16; if (w < 50 || h < 50) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    const dist = w / h < 0.8 ? 5.2 : 4.9;
    camera.position.set(0, 0.9, dist); camera.lookAt(target); camera.updateProjectionMatrix();
    if (!running) draw();
  }

  el.addEventListener('pointerdown', e => { dragging = true; moved = true; lastX = e.clientX; vel = 0; el.setPointerCapture(e.pointerId); stage.classList.add('touched'); update(); });
  el.addEventListener('pointermove', e => { if (!dragging) return; const dx = e.clientX - lastX; lastX = e.clientX; vel = dx * 0.011; angle += vel; });
  const end = () => { dragging = false; };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  stage.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    angle += e.key === 'ArrowRight' ? 0.25 : -0.25; vel = 0; moved = true; e.preventDefault(); stage.classList.add('touched'); if (!running) draw();
  });

  /* ---- render loop: only while on screen and the tab is visible ---- */
  function tick(t) {
    if (!running) return;
    const dt = Math.min((t - last) / 1000 || 0, 0.05); last = t;
    if (!dragging) { vel *= 0.93; angle += vel; if (!reduced && Math.abs(vel) < 0.002) angle += dt * 0.3; }
    draw(); requestAnimationFrame(tick);
  }
  function update() {
    const want = !held && onScreen && !document.hidden && (!reduced || moved || dragging);
    if (want && !running) { running = true; last = performance.now(); requestAnimationFrame(tick); }
    if (!want) running = false;
  }
  resize(); new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(es => { onScreen = es[0].isIntersecting; update(); }).observe(stage);
  document.addEventListener('visibilitychange', update);
  draw(); stage.classList.add('ready');
  // setAngle holds the bottle still at one angle (used when checking the model against photos)
  return { scene, setAngle: a => { held = true; angle = a; vel = 0; running = false; draw(); } };
}
