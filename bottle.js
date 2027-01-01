/* Ambere — the three 3D favours (8, 10 and 30 ml), modelled in Blender on the owner's photos (models/*.glb).
   8 and 10 ml stand on their printed card with an organza bow; 30 ml is the square thick-glass bottle. Lit by a procedural photo studio (softboxes) so the glass
   shows the long bright highlights of a product photograph. Loaded only when its section is near. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

/* ---------- procedural photo studio: softboxes reflected by the glass ---------- */
function studio(renderer) {
  const env = new THREE.Scene();
  env.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ color: 0x4d4335, side: THREE.BackSide })));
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
  box(1.6, 5, 5.6, -0.4, 5.2, 1.9, 0xfff0d8); box(1.6, 5, -5.6, -0.4, 5.2, 1.9, 0xfff0d8);   // corners: gold stays bright while the bottle turns
  const pm = new THREE.PMREMGenerator(renderer);
  const tex = pm.fromScene(env, 0.02).texture; pm.dispose();
  return tex;
}
function shadowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d'), gr = x.createRadialGradient(128, 128, 6, 128, 128, 128);
  gr.addColorStop(0, 'rgba(70,30,30,.42)'); gr.addColorStop(.45, 'rgba(70,30,30,.15)'); gr.addColorStop(1, 'rgba(70,30,30,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

/* ---------- printed card: sample names, drawn in the browser ---------- */
const AR = /[\u0600-\u06ff]/;
async function cardTexture(key, aniso, who) {
  const w = key === '8' ? 870 : 740, h = 2000, c = document.createElement('canvas'); c.width = w; c.height = h;
  const script = '"Dancing Script"', serif = '"Cormorant Garamond"', sans = '"Alexandria"', ruqaa = '"Aref Ruqaa"';
  if (!document.getElementById('cardFont')) {
    const l = document.createElement('link'); l.id = 'cardFont'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Dancing+Script:wght@600&family=Cormorant+Garamond:wght@500&family=Aref+Ruqaa:wght@700&display=swap';
    await new Promise(ok => { l.onload = l.onerror = ok; document.head.appendChild(l); setTimeout(ok, 2500); });
  }
  await Promise.race([Promise.all([`600 90px ${script}`, `500 150px ${serif}`, `400 50px ${sans}`, `700 100px ${ruqaa}`].map(f => document.fonts.load(f, 'Sami & Layla 2027 سامي وليلى').catch(() => 0))), new Promise(ok => setTimeout(ok, 2500))]);
  const x = c.getContext('2d'); x.fillStyle = '#fffefb'; x.fillRect(0, 0, w, h);
  // soft shadow the bottle and bow throw on the card (light from the upper left), painted once into the print
  const S = h / 2, R = key === '8' ? 0.147 : 0.088, y0 = key === '8' ? 0.36 : 0.325, y1 = key === '8' ? 1.65 : 1.81, by = key === '8' ? 1.27 : 1.545;
  const cast = (dx, dy, blur, a) => {
    x.save(); x.filter = `blur(${blur}px)`; x.fillStyle = `rgba(112,84,58,${a})`;
    x.fillRect(w / 2 - R * S + dx, h - y1 * S + dy, 2 * R * S, (y1 - y0) * S);
    for (const k of [-1, 1]) { x.beginPath(); x.ellipse(w / 2 + k * 0.13 * S + dx, h - (by + 0.05) * S + dy, 0.10 * S, 0.075 * S, -k * 0.45, 0, 7); x.ellipse(w / 2 + k * 0.08 * S + dx, h - (by - 0.11) * S + dy, 0.055 * S, 0.11 * S, -k * 0.5, 0, 7); x.fill(); }
    x.restore();
  };
  if ('filter' in x) { cast(46, 40, 26, 0.34); cast(8, 8, 12, 0.3); }
  if ('filter' in x) { x.save(); x.filter = 'blur(9px)'; x.fillStyle = '#fffefb'; x.fillRect(w / 2 - R * S + 14, h - y1 * S + 14, 2 * R * S - 28, (y1 - y0) * S - 26); x.restore(); }    // light comes through the glass: no shadow right behind it
  x.fillStyle = '#1f1b1a'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  const top = key === '8' ? 250 : 165, gap = key === '8' ? 105 : 95;
  const a = who.a, b = who.b, ar = AR.test(a + b), side = ar ? -1 : 1;
  const fit = (txt, size, font, max) => { x.font = font(size); while (x.measureText(txt).width > max && size > 30) x.font = font(size -= 4); };   // long names shrink to the card
  const ini = t => [...t][0].toLocaleUpperCase();
  x.direction = ar ? 'rtl' : 'ltr';
  x.font = ar ? `700 ${key === '8' ? 150 : 128}px ${ruqaa}` : `500 ${key === '8' ? 190 : 160}px ${serif}`;
  x.fillText(ini(a), w / 2 - gap * side, top - (ar ? 24 : 0)); x.fillText(ini(b), w / 2 + gap * side, top - (ar ? 24 : 0)); x.fillRect(w / 2 - 2.5, top - 135, 5, 165);
  const names = ar ? `${a} و${b}` : key === '8' ? `${a} & ${b}` : `${a} & ${b}`.toLocaleUpperCase(), ny = key === '8' ? 1816 : 1790;
  if (!ar && key === '10') try { x.letterSpacing = '6px'; } catch (e) {}
  fit(names, ar ? 92 : key === '8' ? 106 : 56, n => ar ? `700 ${n}px ${ruqaa}` : key === '8' ? `600 ${n}px ${script}` : `400 ${n}px ${sans}`, w - 90);
  x.fillText(names, w / 2, ny); try { x.letterSpacing = '0px'; } catch (e) {}
  x.direction = 'ltr'; x.font = `500 ${key === '8' ? 82 : 92}px ${serif}`; x.fillText(who.date, w / 2, key === '8' ? 1902 : 1880);
  x.font = `400 32px ${sans}`; x.textAlign = 'right'; x.fillText('@Ambere.jo', w - 44, 1966);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; return t;
}
// organza: a fine see-through weave with denser woven edges
function organza() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.fillStyle = 'rgba(250,246,238,.62)'; x.fillRect(0, 0, 256, 256);
  for (const [v, k, a] of [[62, 13, .34], [104, 9, .26], [150, 12, .36], [196, 9, .26]]) {          // gathers running out from the knot
    const g = x.createLinearGradient(v - k, 0, v + k, 0); g.addColorStop(0, 'rgba(172,156,132,0)'); g.addColorStop(.5, `rgba(172,156,132,${a})`); g.addColorStop(1, 'rgba(172,156,132,0)'); x.fillStyle = g; x.fillRect(v - k, 0, 2 * k, 256);
  }
  x.fillStyle = 'rgba(255,255,255,.3)'; for (let i = 0; i < 256; i += 4) { x.fillRect(i, 0, 1.4, 256); x.fillRect(0, i, 256, 1.4); }
  for (const e of [0, 232]) {
    x.fillStyle = 'rgba(255,253,248,.9)'; x.fillRect(e, 0, 24, 256); x.fillStyle = 'rgba(176,154,120,.6)';
    for (let i = 0; i < 256; i += 16) { x.beginPath(); x.arc(e + 12, i + 8, 3.6, 0, 7); x.fill(); }
    x.fillRect(e ? 253 : 0, 0, 3, 256);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

export async function mount(stage, { reduced = false, start = '30', bg = '#EAE3D5', near = 1, shift = () => 0, names = {} } = {}) {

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
  scene.background = new THREE.Color(bg);
  scene.environment = studio(renderer); scene.environmentIntensity = 1.45;
  // no direct 'sun': on smooth flat glass it flashes whole faces white; the softboxes carry the highlights
  scene.add(new THREE.HemisphereLight(0xffffff, 0xd9c9ae, 1.1));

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
    tubePink: new THREE.MeshPhysicalMaterial({ color: 0xf6d3d3, roughness: 0.25, metalness: 0 }),
    vial: new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0, metalness: 0, transmission: 1, thickness: 0.05, ior: 1.3 }),
    clear: new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0, metalness: 0, transmission: 1, thickness: 0.12, ior: 1.25, side: THREE.DoubleSide, attenuationColor: new THREE.Color(0xf0d596), attenuationDistance: 0.5 }),
    pink: new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0, metalness: 0, transmission: 1, thickness: 0.12, ior: 1.25, side: THREE.DoubleSide, attenuationColor: new THREE.Color(0xf08f9f), attenuationDistance: 0.17 }),
    goldCap: new THREE.MeshPhysicalMaterial({ color: 0xf3c76c, metalness: 1, roughness: 0.14 }),
    blackCap: new THREE.MeshPhysicalMaterial({ color: 0x09090a, roughness: 0.16, metalness: 0, clearcoat: 0.8, clearcoatRoughness: 0.05 }),
    pump: new THREE.MeshPhysicalMaterial({ color: 0xf1eeea, roughness: 0.3 }),
    spring: new THREE.MeshPhysicalMaterial({ color: 0x9a9690, metalness: 1, roughness: 0.3 }),
    paper: new THREE.MeshBasicMaterial({ color: 0xf4f0e8, toneMapped: false }),
    bow: new THREE.MeshStandardMaterial({ map: organza(), color: 0xffffff, emissive: 0xfff8ec, emissiveIntensity: 0.16, transparent: true, side: THREE.DoubleSide, roughness: 0.7, envMapIntensity: 0.75, depthWrite: false }),
    knot: new THREE.MeshPhysicalMaterial({ color: 0xf8f2e6, roughness: 0.7, emissive: 0xfff8ec, emissiveIntensity: 0.1 }),
    // round glass: darker towards the silhouette, a bright inner line, and the heavy clear base
    round: y0 => new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { y0: { value: y0[0] }, yb: { value: y0[1] } },
      vertexShader: 'varying vec3 p; varying float f; void main(){ p = position; vec4 v = modelViewMatrix * vec4(position, 1.0); f = 1.0 - abs(dot(normalize(normalMatrix * normal), normalize(-v.xyz))); gl_Position = projectionMatrix * v; }',
      fragmentShader: `varying vec3 p; varying float f; uniform float y0; uniform float yb;
        void main(){
          float dark = 0.50 * smoothstep(0.55, 1.0, f) + 0.30 * smoothstep(0.016, 0.0, abs(p.y - yb)) + 0.12 * smoothstep(yb, y0, p.y);
          float lit = 0.75 * smoothstep(0.07, 0.0, abs(f - 0.50)) * step(0.0, p.x) + 0.55 * smoothstep(0.05, 0.0, abs(f - 0.34)) * step(p.x, 0.0) + 0.55 * smoothstep(0.014, 0.0, abs(p.y - mix(y0, yb, 0.5)));
          float a = clamp(dark + lit, 0.0, 0.85);
          gl_FragColor = vec4(mix(vec3(0.34, 0.31, 0.28), vec3(1.0), clamp(lit / max(dark + lit, 0.001), 0.0, 1.0)), a);
        }` }),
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
  [[mat.glass, 0.55], [mat.inner, 0.3], [mat.perfume, 0.4], [mat.cap, 0.6], [mat.vial, 0.55], [mat.clear, 0.35], [mat.pink, 0.35], [mat.blackCap, 0.8]].forEach(([m, k]) => { m.envMap = envTex; m.envMapIntensity = k; });

  // The shapes come from Blender; the site gives each named part its material.
  const vialParts = { glass: [mat.vial, 5], spring: [mat.spring, 0], pump: [mat.pump, 0], card_back: [mat.paper, 0], bow: [mat.bow, 8], knot: [mat.knot, 9], band: [mat.knot, 7] };
  const MODELS = {
    '30': { file: 'bottle-30.glb', top: 1.64, scale: 1, rest: -0.42, parts: { perfume: [mat.perfume, 0], cavity: [mat.inner, 2], tube: [mat.tube, 0], collar: [mat.gold, 0], gap: [mat.gap, 0], cap: [mat.cap, 0], logo: [mat.logo, 0], glass: [mat.glass, 5] }, shell: () => mat.edges },
    '8': { file: 'favour-8.glb', top: 2, scale: 0.86, rest: 0.38, sway: 0.62, parts: { ...vialParts, perfume: [mat.clear, 0], cap: [mat.goldCap, 0] }, shell: () => mat.round([0.36, 0.455]) },
    '10': { file: 'favour-10.glb', top: 2, scale: 0.86, rest: 0.38, sway: 0.62, parts: { ...vialParts, perfume: [mat.pink, 0], tube: [mat.tubePink, 0], cap: [mat.blackCap, 0], collar: [mat.blackCap, 0] }, shell: () => mat.round([0.325, 0.355]) }
  };
  const SAMPLE = { a: 'Sami', b: 'Layla', date: '20.06.2027' }, who = { ...SAMPLE, ...names }, cards = {};   // sample names until the visitor types theirs
  const FLOOR = -0.82, loader = new GLTFLoader(), built = {};
  // hammered beads on the 30 ml collar (one small shape repeated, so the model file stays light)
  function beads() {
    const rows = 10, perRow = 56, CR = 0.168, CH = 0.15, m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = V(0.72, 0.76, 1);
    const b = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0098, 8, 5), mat.gold, rows * perRow);
    for (let r = 0; r < rows; r++) for (let i = 0; i < perRow; i++) {
      const a = (i + (r % 2) * 0.5) / perRow * Math.PI * 2;
      q.setFromAxisAngle(V(0, 1, 0), -a);
      m4.compose(V(Math.cos(a) * CR, 1.0215 + r * (CH - 0.041) / (rows - 1), Math.sin(a) * CR), q, sc); b.setMatrixAt(r * perRow + i, m4);
    }
    return b;
  }
  function build(key) {
    return built[key] || (built[key] = (async () => {
      const M = MODELS[key], g = new THREE.Group();
      const [gltf, tex] = await Promise.all([loader.loadAsync(new URL('./models/' + M.file, import.meta.url).href), key === '30' ? null : cardTexture(key, renderer.capabilities.getMaxAnisotropy(), who)]);
      gltf.scene.traverse(o => {
        if (!o.isMesh) return;
        if (o.name === 'card') { const cm = cards[key] = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }); g.add(new THREE.Mesh(o.geometry, cm)); tex.flipY = false; tex.needsUpdate = true; return; }
        const part = M.parts[o.name]; if (!part) return;
        const m = new THREE.Mesh(o.geometry, part[0]); m.renderOrder = part[1]; g.add(m);
        if (o.name === 'glass') { const e = new THREE.Mesh(o.geometry, M.shell()); e.renderOrder = 6; g.add(e); }
      });
      if (key === '30') g.add(beads());
      g.scale.setScalar(M.scale); g.position.y = FLOOR; g.visible = false; scene.add(g); return g;
    })().catch(e => { delete built[key]; throw e; }));
  }
  let nameRun = 0;
  async function setNames(n) {
    const c = t => String(t || '').trim().slice(0, 24);
    who.a = c(n.a) || SAMPLE.a; who.b = c(n.b) || SAMPLE.b; who.date = c(n.date) || SAMPLE.date;
    if (!c(n.a) !== !c(n.b)) { if (AR.test(who.a + who.b)) { if (!c(n.a)) who.a = 'سامي'; else who.b = 'ليلى'; } }          // keep one script while only one name is typed
    const run = ++nameRun;
    for (const k of Object.keys(cards)) {
      const t = await cardTexture(k, renderer.capabilities.getMaxAnisotropy(), { ...who }); if (run !== nameRun) { t.dispose(); return; }
      t.flipY = false; cards[k].map.dispose(); cards[k].map = t; cards[k].needsUpdate = true;
    }
    if (!running) draw();
  }
  let bottle = null, model = null, wanted = start;
  async function show(key) {
    wanted = key; const g = await build(key); if (wanted !== key) return;      // a later tap wins
    if (bottle) bottle.visible = false;
    bottle = g; model = MODELS[key]; g.visible = true; angle = base = model.rest; vel = 0; phase = 0;
    shadow.scale.set(key === '30' ? 1 : 0.8, key === '30' ? 1 : 0.5, 1); glow.visible = key === '30';
    if (!running) draw();
  }

  // soft contact shadow on the paper
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.5), new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = FLOOR - 0.002; scene.add(shadow);

  const glowC = document.createElement('canvas'); glowC.width = glowC.height = 128;
  { const g2 = glowC.getContext('2d'), gr = g2.createRadialGradient(64, 64, 2, 64, 64, 64); gr.addColorStop(0, 'rgba(240,176,70,.5)'); gr.addColorStop(1, 'rgba(240,176,70,0)'); g2.fillStyle = gr; g2.fillRect(0, 0, 128, 128); }
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.75), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(glowC), transparent: true, depthWrite: false }));
  glow.rotation.x = -Math.PI / 2; glow.position.set(0.22, FLOOR + 0.001, 0.3); scene.add(glow);

  /* ---- drag to turn (sideways only, so vertical swipes still scroll the page) ---- */
  let angle = -0.42, base = angle, phase = 0, vel = 0, dragging = false, lastX = 0, moved = false;
  let running = false, onScreen = false, last = 0, held = false;
  const el = renderer.domElement;
  function draw() { if (!bottle) return; bottle.rotation.y = angle; renderer.render(scene, camera); }

  /* ---- framing ---- */
  const target = new THREE.Vector3(0, 0.02, 0);
  function resize() {
    const w = stage.clientWidth - 16, h = stage.clientHeight - 16; if (w < 50 || h < 50) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    const dist = (w / h < 0.62 ? 5.2 * 0.62 / (w / h) : 4.9) / near;
    camera.position.set(0, 0.9, dist); camera.lookAt(target); camera.setViewOffset(w, h, shift(), 0, w, h); camera.updateProjectionMatrix();   // shift leaves room for buttons beside the bottle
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
    if (!dragging) { vel *= 0.93; angle += vel; if (!reduced && Math.abs(vel) < 0.002) {
        if (!model || !model.sway) angle += dt * 0.3;
        else {                                             // cards swing gently and always come back to their printed face
          const turn = Math.round(angle / (2 * Math.PI)) * 2 * Math.PI; phase += dt * 0.7;
          angle += (turn + Math.cos(phase) * model.sway - angle) * Math.min(1, dt * 1.6);
        }
      } }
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
  await show(start); stage.classList.add('ready');
  // setAngle holds the bottle still at one angle (used when checking the model against photos)
  return { scene, show, resize, setNames, setAngle: a => { held = true; angle = a; vel = 0; running = false; draw(); } };
}
