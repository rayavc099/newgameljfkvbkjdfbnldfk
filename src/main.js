import * as THREE from 'three'

/* =========================================================
   SlotBrawl — turn-based 1v1 slot duel (vertical slice)
   ========================================================= */

/* ---------- helpers ---------- */
const $ = (id) => document.getElementById(id)
const fa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d])
const rand = (a, b) => a + Math.random() * (b - a)
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))

/* ---------- config ---------- */
const COLS = 3, ROWS = 5, TILE_X = 1.95, TILE_Z = 1.5
const CRYSTAL_Z = 8.9
const CRYSTAL_HP = 160
const PLAN_TIME = 30
const COMBAT_TIME = 10
const MAX_BENCH = 8

const cellX = (c) => (c - 1) * TILE_X
const cellZ = (team, r) => (team === 0 ? 1.55 + r * TILE_Z : -(1.55 + r * TILE_Z))

const UNIT = {
  sword:  { hp: 55,  dmg: 14, spd: 2.20, range: 0.95, atk: 1.00, color: 0xff8fa3, name: 'شمشیرزن' },
  shield: { hp: 120, dmg: 6,  spd: 1.50, range: 0.95, atk: 1.40, color: 0x74c0fc, name: 'سپردار' },
  archer: { hp: 34,  dmg: 10, spd: 1.65, range: 3.60, atk: 1.05, color: 0x8ce99a, name: 'کماندار' },
  mage:   { hp: 40,  dmg: 17, spd: 1.45, range: 3.00, atk: 1.60, color: 0xd0bfff, name: 'جادوگر', aoe: 1.4 },
  bomber: { hp: 30,  dmg: 45, spd: 2.70, range: 0.85, atk: 99,   color: 0xffa8a8, name: 'بمب‌گذار', suicide: true },
  prism:  { hp: 175, dmg: 22, spd: 1.35, range: 1.25, atk: 1.00, color: 0x66d9e8, name: 'پریزم', big: true }
}

const HERO = {
  blaze: { emoji: '🔥', name: 'Blaze',  hp: 155, dmg: 26, spd: 1.80, range: 1.05, atk: 0.85, color: 0xff6b6b, hair: 0xffa94d },
  volt:  { emoji: '⚡', name: 'Volt',   hp: 120, dmg: 18, spd: 2.40, range: 1.05, atk: 0.72, color: 0x4dabf7, hair: 0xffd43b },
  bruno: { emoji: '🛡️', name: 'Bruno', hp: 225, dmg: 16, spd: 1.35, range: 1.05, atk: 1.15, color: 0x51cf66, hair: 0x8b5e3c }
}

const SYMBOLS = {
  sword:  { icon: 'sword',  color: '#ff6b81', weight: 20, kind: 'unit' },
  shield: { icon: 'shield', color: '#4dabf7', weight: 14, kind: 'unit' },
  bow:    { icon: 'bow',    color: '#51cf66', weight: 14, kind: 'unit', unit: 'archer' },
  crystal:{ icon: 'orb',    color: '#b197fc', weight: 12, kind: 'unit', unit: 'mage' },
  skull:  { icon: 'skull',  color: '#ff922b', weight: 10, kind: 'unit', unit: 'bomber' },
  coin:   { icon: 'coin',   color: '#ffd43b', weight: 12, kind: 'coin' },
  star:   { icon: 'star',   color: '#ffe066', weight: 6,  kind: 'buff' },
  potion: { icon: 'potion', color: '#63e6be', weight: 5,  kind: 'heal' },
  joker:  { icon: 'joker',  color: '#ff8fab', weight: 5,  kind: 'wild' },
  prism:  { icon: 'prism',  color: '#66d9e8', weight: 2,  kind: 'unit', unit: 'prism' }
}
const UNIT_OF = { sword: 'sword', shield: 'shield', bow: 'archer', crystal: 'mage', skull: 'bomber', prism: 'prism' }

/* ---------- svg icons ---------- */
const SVG = {
  sword: `<svg viewBox="0 0 24 24"><path d="M4.5 3.5l2 0.6 11 11-2.2 2.2-11-11z" fill="#e9ecef" stroke="#2b2140" stroke-width="1.4" stroke-linejoin="round"/><path d="M6 15.5l2.5 2.5-3 3-2.5-2.5z" fill="#8b5e3c" stroke="#2b2140" stroke-width="1.3" stroke-linejoin="round"/></svg>`,
  shield: `<svg viewBox="0 0 24 24"><path d="M12 2.5l7.5 2.8v6.2c0 4.6-3.1 8.4-7.5 9.8-4.4-1.4-7.5-5.2-7.5-9.8V5.3z" fill="#4dabf7" stroke="#12314f" stroke-width="1.5" stroke-linejoin="round"/><path d="M12 6.5l4 1.6v3.6c0 2.6-1.7 4.9-4 5.8-2.3-.9-4-3.2-4-5.8V8.1z" fill="#a5d8ff"/></svg>`,
  bow: `<svg viewBox="0 0 24 24"><path d="M6 3c6 2 9 6 9 9s-3 7-9 9" fill="none" stroke="#8b5e3c" stroke-width="2.4" stroke-linecap="round"/><path d="M6 3v18" stroke="#adb5bd" stroke-width="1.1"/><path d="M7 12h13" stroke="#495057" stroke-width="1.6"/><path d="M20 12l-3.2-1.8v3.6z" fill="#495057"/></svg>`,
  orb: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7.5" fill="#b197fc" stroke="#4b2f8f" stroke-width="1.5"/><circle cx="9.6" cy="9.4" r="2.4" fill="#e5dbff" opacity=".85"/><circle cx="12" cy="12" r="11" fill="none" stroke="#d0bfff" stroke-width=".8" opacity=".5"/></svg>`,
  skull: `<svg viewBox="0 0 24 24"><path d="M12 2.6c4.6 0 8 3.2 8 7.6 0 2.7-1.4 4.6-3.2 5.8v3.2c0 1-.8 1.8-1.8 1.8h-6c-1 0-1.8-.8-1.8-1.8v-3.2C5.4 14.8 4 12.9 4 10.2c0-4.4 3.4-7.6 8-7.6z" fill="#f1f3f5" stroke="#2b2140" stroke-width="1.4"/><circle cx="9" cy="10" r="2" fill="#2b2140"/><circle cx="15" cy="10" r="2" fill="#2b2140"/><path d="M10 17h4" stroke="#2b2140" stroke-width="1.4"/></svg>`,
  coin: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="#ffd43b" stroke="#b8860b" stroke-width="1.6"/><circle cx="12" cy="12" r="6.2" fill="none" stroke="#fff3bf" stroke-width="1.4"/><path d="M12 8.2l1.2 2.6 2.8.3-2.1 1.9.6 2.8-2.5-1.4-2.5 1.4.6-2.8-2.1-1.9 2.8-.3z" fill="#b8860b"/></svg>`,
  star: `<svg viewBox="0 0 24 24"><path d="M12 2.8l2.9 5.9 6.5.9-4.7 4.6 1.1 6.4-5.8-3-5.8 3 1.1-6.4L2.6 9.6l6.5-.9z" fill="#ffe066" stroke="#c99a00" stroke-width="1.4" stroke-linejoin="round"/></svg>`,
  potion: `<svg viewBox="0 0 24 24"><rect x="9" y="2.5" width="6" height="3" rx="1" fill="#adb5bd" stroke="#2b2140" stroke-width="1.2"/><path d="M10 5.5v3.2L6.6 15c-1.2 2.2.4 6.5 5.4 6.5s6.6-4.3 5.4-6.5L14 8.7V5.5z" fill="#63e6be" stroke="#0b4f3f" stroke-width="1.4" stroke-linejoin="round"/></svg>`,
  joker: `<svg viewBox="0 0 24 24"><rect x="4.5" y="3" width="15" height="18" rx="3" fill="#ff8fab" stroke="#8f1d3f" stroke-width="1.5"/><path d="M12 7l1.6 3.2 3.4.4-2.5 2.3.7 3.4-3.2-1.7-3.2 1.7.7-3.4-2.5-2.3 3.4-.4z" fill="#fff0f6"/></svg>`,
  prism: `<svg viewBox="0 0 24 24"><path d="M12 2.5l7 5.2-2.4 11.3L12 21.5 5.4 19 3 7.7z" fill="#66d9e8" stroke="#0b4f5c" stroke-width="1.5" stroke-linejoin="round"/><path d="M12 2.5l0 19M3 7.7l9 4.6 9-4.6" stroke="#c5f6fa" stroke-width=".9" opacity=".8"/></svg>`
}
const iconSvg = (name) => `<svg viewBox="0 0 24 24">${SVG[name] ? SVG[name].replace(/^<svg[^>]*>|<\/svg>$/g, '') : ''}</svg>`

/* ---------- audio ---------- */
let actx = null
function beep(freq = 500, dur = 0.08, type = 'sine', vol = 0.06) {
  try {
    if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)()
    const o = actx.createOscillator(), g = actx.createGain()
    o.type = type; o.frequency.value = freq; g.gain.value = vol
    o.connect(g); g.connect(actx.destination)
    o.start(); g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + dur)
    o.stop(actx.currentTime + dur)
  } catch (e) { /* ignore */ }
}
const sfx = {
  spin: () => { beep(320, .06, 'square', .05); setTimeout(() => beep(480, .06, 'square', .05), 70) },
  land: () => beep(700, .07, 'triangle', .05),
  coin: () => { beep(950, .06, 'sine', .05); setTimeout(() => beep(1300, .08, 'sine', .05), 55) },
  hit: () => beep(160, .05, 'sawtooth', .035),
  boom: () => beep(90, .22, 'sawtooth', .08),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, .18, 'triangle', .07), i * 110)),
  jackpot: () => [523, 659, 784, 1046, 1318].forEach((f, i) => setTimeout(() => beep(f, .14, 'square', .05), i * 80))
}

/* =========================================================
   RENDERER / SCENE
   ========================================================= */
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false })
const appEl = $('app')
const viewSize = () => ({ w: appEl.clientWidth || innerWidth, h: appEl.clientHeight || innerHeight })
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
renderer.setSize(viewSize().w, viewSize().h)
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
$('app').appendChild(renderer.domElement)

const scene = new THREE.Scene()
// sky gradient background
{
  const c = document.createElement('canvas'); c.width = 4; c.height = 256
  const g = c.getContext('2d').createLinearGradient(0, 0, 0, 256)
  g.addColorStop(0, '#1b1240'); g.addColorStop(0.45, '#3b2470'); g.addColorStop(0.78, '#7b4a86'); g.addColorStop(1, '#e08a63')
  const ctx = c.getContext('2d'); ctx.fillStyle = g; ctx.fillRect(0, 0, 4, 256)
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace
  scene.background = tex
}
scene.fog = new THREE.Fog(0x3b2470, 34, 70)

const camera = new THREE.PerspectiveCamera(46, viewSize().w / viewSize().h, 0.1, 200)

// lights
scene.add(new THREE.HemisphereLight(0xd8ecff, 0x5a3f7d, 1.25))
const key = new THREE.DirectionalLight(0xfff0d0, 2.6)
key.position.set(9, 16, 6)
key.castShadow = true
key.shadow.mapSize.set(1024, 1024)
key.shadow.camera.left = -12; key.shadow.camera.right = 12
key.shadow.camera.top = 14; key.shadow.camera.bottom = -14
key.shadow.camera.near = 1; key.shadow.camera.far = 50
key.shadow.bias = -0.0012
scene.add(key)
const rim = new THREE.DirectionalLight(0xb197fc, 1.1)
rim.position.set(-8, 9, -10)
scene.add(rim)
const fill = new THREE.DirectionalLight(0xffffff, 0.65)
fill.position.set(0, 7, 16)
scene.add(fill)

/* ---------- toon material ---------- */
const gradTex = (() => {
  const data = new Uint8Array([86, 86, 120, 255, 168, 168, 200, 255, 255, 255, 255, 255])
  const t = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat)
  t.minFilter = THREE.NearestFilter; t.magFilter = THREE.NearestFilter
  t.generateMipmaps = false; t.needsUpdate = true
  return t
})()
const toon = (color, extra = {}) => new THREE.MeshToonMaterial({ color, gradientMap: gradTex, ...extra })
const OUTLINE_MAT = new THREE.MeshBasicMaterial({ color: 0x241a3d, side: THREE.BackSide })

function addOutline(mesh, t = 1.08) {
  const o = new THREE.Mesh(mesh.geometry, OUTLINE_MAT)
  o.scale.setScalar(t)
  o.renderOrder = -1
  mesh.add(o)
  return mesh
}
function shadowify(group) {
  group.traverse((o) => { if (o.isMesh && o.material !== OUTLINE_MAT) { o.castShadow = true; o.receiveShadow = false } })
}

/* =========================================================
   BOARD
   ========================================================= */
const boardGroup = new THREE.Group()
scene.add(boardGroup)
const cellMeshes = []

function buildBoard() {
  // ---------- floating island ----------
  const top = new THREE.Mesh(new THREE.CylinderGeometry(4.15, 4.15, 0.7, 10), toon(0x8e6fbb))
  top.scale.z = 2.28
  top.position.y = -0.35
  top.receiveShadow = true
  boardGroup.add(top)

  const rim = new THREE.Mesh(new THREE.CylinderGeometry(4.3, 4.3, 0.22, 10), toon(0xffd93d))
  rim.scale.z = 2.28
  rim.position.y = -0.62
  boardGroup.add(rim)

  const rock = new THREE.Mesh(new THREE.CylinderGeometry(4.05, 1.7, 4.2, 10), toon(0x3d2a5c))
  rock.scale.z = 2.28
  rock.position.y = -2.7
  boardGroup.add(rock)

  const rockTip = new THREE.Mesh(new THREE.ConeGeometry(1.7, 2.6, 9), toon(0x33234d))
  rockTip.scale.z = 2.28
  rockTip.position.y = -6.0
  boardGroup.add(rockTip)

  // torches along the arena edges
  for (const [x, z] of [[-3.0, -7.6], [3.0, -7.6], [-3.0, -2.6], [3.0, -2.6], [-3.0, 2.6], [3.0, 2.6], [-3.0, 7.6], [3.0, 7.6]]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 1.5, 6), toon(0x4a3268))
    post.position.set(x, 0.75, z)
    post.castShadow = true
    boardGroup.add(post)
    const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), toon(0x2b2140))
    bowl.position.set(x, 1.5, z)
    boardGroup.add(bowl)
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.42, 7), new THREE.MeshBasicMaterial({ color: 0xffb703 }))
    flame.position.set(x, 1.78, z)
    flame.userData.flame = true
    flame.userData.seed = Math.random() * 6
    boardGroup.add(flame)
    const glow = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 10), new THREE.MeshBasicMaterial({ color: 0xff922b, transparent: true, opacity: 0.16 }))
    glow.position.set(x, 1.82, z)
    boardGroup.add(glow)
  }

  // decorative shards around the arena
  for (let i = 0; i < 10; i++) {
    const sh = new THREE.Mesh(new THREE.OctahedronGeometry(rand(0.18, 0.42), 0), toon(pick([0x63e6be, 0xffd93d, 0xb197fc])))
    const ang = Math.random() * Math.PI * 2
    sh.position.set(Math.cos(ang) * rand(5.4, 6.6), rand(2.5, 6.5), Math.sin(ang) * rand(9, 12) * (Math.random() > 0.5 ? 1 : -1))
    sh.rotation.set(rand(0, 3), rand(0, 3), rand(0, 3))
    sh.userData.spin = rand(0.3, 1)
    boardGroup.add(sh)
  }

  // tiles
  for (let team = 0; team < 2; team++) {
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const color = team === 0 ? (r === 0 ? 0x2f9e8f : 0x2b8a7d) : (r === 0 ? 0xb03a5b : 0x8f2f4a)
        const tile = new THREE.Mesh(new THREE.BoxGeometry(TILE_X * 0.94, 0.16, TILE_Z * 0.92), toon(color))
        tile.position.set(cellX(c), 0.02, cellZ(team, r))
        tile.receiveShadow = true
        tile.userData = { cell: { team, c, r }, kind: 'tile' }
        boardGroup.add(tile)
        cellMeshes.push(tile)

        const inner = new THREE.Mesh(new THREE.BoxGeometry(TILE_X * 0.8, 0.02, TILE_Z * 0.78), toon(team === 0 ? 0x63e6be : 0xffa8b8, { transparent: true, opacity: 0.18 }))
        inner.position.set(cellX(c), 0.11, cellZ(team, r))
        boardGroup.add(inner)
      }
    }
  }

  // center divide
  const divide = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.24, 0.34), toon(0xffd93d))
  divide.position.set(0, 0.06, 0)
  boardGroup.add(divide)

  // floating rocks + clouds
  for (let i = 0; i < 12; i++) {
    const s = rand(0.4, 1.1)
    const rock = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 0), toon(0x5a3f7d))
    rock.position.set(rand(-14, 14), rand(-6, -1.5), rand(-14, 14))
    boardGroup.add(rock)
  }
  for (let i = 0; i < 8; i++) {
    const cl = new THREE.Group()
    const m = toon(0xffffff, { transparent: true, opacity: 0.4, depthWrite: false })
    for (const [x, y, z, s] of [[0, 0, 0, 1], [1, .15, 0, .72], [-1, -.1, 0, .6]]) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(s, 8, 8), m)
      b.position.set(x, y, z); cl.add(b)
    }
    cl.position.set(rand(-26, 26), rand(11, 19), rand(-34, -16))
    cl.scale.setScalar(rand(1.4, 2.6))
    boardGroup.add(cl)
  }
}

/* ---------- crystals ---------- */
function buildCrystal(team) {
  const g = new THREE.Group()
  const color = team === 0 ? 0x63e6be : 0xff8fa3
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.85, 0), new THREE.MeshToonMaterial({ color, gradientMap: gradTex, emissive: color, emissiveIntensity: 0.5 }))
  gem.scale.y = 1.7
  gem.position.y = 1.5
  addOutline(gem, 1.09)
  g.add(gem)

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.25, 0.55, 8), toon(0x6b4f8a))
  plinth.position.y = 0.27; plinth.castShadow = true
  g.add(plinth)

  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.07, 8, 24), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.65 }))
  ring.rotation.x = Math.PI / 2; ring.position.y = 0.6
  g.add(ring)

  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.5, 6, 10, 1, true), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.12, side: THREE.DoubleSide }))
  beam.position.y = 3.4
  g.add(beam)

  g.position.set(0, 0, team === 0 ? CRYSTAL_Z : -CRYSTAL_Z)
  g.userData = { gem, ring, color, team, kind: 'crystal' }
  scene.add(g)
  return g
}

/* =========================================================
   CHARACTERS (procedural chibi)
   ========================================================= */
function makeChibi(opt = {}) {
  const {
    bodyColor = 0x4dabf7, skin = 0xffd8bd, hair = 0x2b2140,
    scale = 0.62, hero = false, hat = false, weapon = 'sword', team = 0
  } = opt

  const g = new THREE.Group()
  const bodyMat = toon(bodyColor)
  const skinMat = toon(skin)
  const darkMat = toon(0x241a3d)

  // body
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.42, 6, 14), bodyMat)
  body.position.y = 0.72
  addOutline(body); g.add(body)

  // belly
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 12), toon(0xfff3e0))
  belly.position.set(0, 0.66, 0.26); belly.scale.set(1, 1.15, 0.55)
  g.add(belly)

  // head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.54, 18, 18), skinMat)
  head.position.y = 1.42
  addOutline(head, 1.07); g.add(head)

  // hair cap
  const hairMesh = new THREE.Mesh(new THREE.SphereGeometry(0.555, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.38), toon(hair))
  hairMesh.position.y = 1.47
  hairMesh.rotation.x = -0.18
  g.add(hairMesh)

  // eyes
  const eyeWhite = new THREE.MeshBasicMaterial({ color: 0xffffff })
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x241a3d })
  for (const x of [-0.19, 0.19]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.125, 10, 10), eyeWhite)
    e.position.set(x, 1.45, 0.45); e.scale.set(1, 1.12, 0.6); g.add(e)
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.062, 8, 8), pupilMat)
    p.position.set(x + (team === 0 ? 0.012 : -0.012), 1.44, 0.52); g.add(p)
  }
  // mouth
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.025, 6, 12, Math.PI), darkMat)
  mouth.position.set(0, 1.27, 0.5); mouth.rotation.z = Math.PI; g.add(mouth)

  // arms (with little gloved hands)
  const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.34, 4, 8), bodyMat)
  armL.position.set(-0.5, 0.84, 0.02); armL.rotation.z = 0.55; addOutline(armL, 1.14); g.add(armL)
  const armR = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.34, 4, 8), bodyMat)
  armR.position.set(0.5, 0.84, 0.02); armR.rotation.z = -0.55; addOutline(armR, 1.14); g.add(armR)
  const handL = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 10), toon(0xfff3e0))
  handL.position.set(-0.66, 0.63, 0.05); g.add(handL)
  const handR = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 10), toon(0xfff3e0))
  handR.position.set(0.66, 0.63, 0.05); g.add(handR)

  // feet
  for (const x of [-0.2, 0.2]) {
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 10), toon(0x241a3d))
    f.position.set(x, 0.13, 0.05); f.scale.set(1, 0.6, 1.3); g.add(f)
  }

  // hat / crown
  if (hat) {
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.07, 16), toon(0x5f3dc4))
    brim.position.y = 1.86; g.add(brim)
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.44, 0.8, 14), toon(0x7048e8))
    cone.position.y = 2.24; cone.rotation.z = 0.12; addOutline(cone, 1.05); g.add(cone)
  }
  if (hero) {
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 0.22, 6), toon(team === 0 ? 0xffd93d : 0xff4d6d, { emissive: team === 0 ? 0x996f00 : 0x7a0a22, emissiveIntensity: 0.35 }))
    crown.position.y = 1.98; g.add(crown)
  }

  // weapon
  let weaponMesh = null
  if (weapon === 'sword') {
    weaponMesh = new THREE.Group()
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.78, 0.16), toon(0xd7dbee, { emissive: 0x223, emissiveIntensity: 0.1 }))
    blade.position.y = 0.45; weaponMesh.add(blade)
    const hilt = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.07, 0.1), toon(0x8b5e3c))
    hilt.position.y = 0.06; weaponMesh.add(hilt)
    weaponMesh.position.set(0.54, 0.72, 0.12); weaponMesh.rotation.z = -0.32
    g.add(weaponMesh)
  } else if (weapon === 'shield') {
    weaponMesh = new THREE.Group()
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.08, 6), toon(0x4dabf7))
    sh.rotation.x = Math.PI / 2; sh.rotation.z = Math.PI / 6
    weaponMesh.add(sh)
    const boss = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), toon(0xffd93d))
    boss.position.z = 0.06; weaponMesh.add(boss)
    weaponMesh.position.set(-0.5, 0.82, 0.3); weaponMesh.rotation.y = 0.2
    g.add(weaponMesh)
  } else if (weapon === 'staff') {
    weaponMesh = new THREE.Group()
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.0, 6), toon(0x8b5e3c))
    weaponMesh.add(stick)
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), new THREE.MeshToonMaterial({ color: 0xd0bfff, gradientMap: gradTex, emissive: 0x7048e8, emissiveIntensity: 0.7 }))
    orb.position.y = 0.55; weaponMesh.add(orb)
    weaponMesh.position.set(0.56, 0.62, 0.1); weaponMesh.rotation.z = -0.2
    g.add(weaponMesh)
  } else if (weapon === 'bow') {
    weaponMesh = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.035, 6, 14, Math.PI * 1.1), toon(0x8b5e3c))
    weaponMesh.position.set(-0.5, 0.85, 0.22); weaponMesh.rotation.y = Math.PI / 2; weaponMesh.rotation.z = 0.5
    g.add(weaponMesh)
  } else if (weapon === 'bomb') {
    weaponMesh = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), toon(0x2b2140))
    weaponMesh.position.set(0.5, 0.95, 0.3)
    g.add(weaponMesh)
    const fuse = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.16, 5), toon(0x8b5e3c))
    fuse.position.set(0.5, 1.16, 0.3); g.add(fuse)
  }

  g.scale.setScalar(scale)
  shadowify(g)
  g.userData = { body, head, armL, armR, weaponMesh, phase: Math.random() * Math.PI * 2 }
  return g
}

/* ---------- units ---------- */
const units = []
const projectiles = []
const floaters = []
const particles = []
let crystals = [null, null]

function spawnUnit(team, type, c, r, isHero = false, heroKey = 'blaze') {
  const def = isHero ? HERO[heroKey] : UNIT[type]
  const baseCol = new THREE.Color(def.color)
  if (team === 1) baseCol.lerp(new THREE.Color(0xc2255c), 0.42)
  const mesh = makeChibi({
    bodyColor: baseCol.getHex(),
    skin: 0xffd8bd,
    hair: team === 0 ? 0x8a5a3b : 0x6b2242,
    scale: isHero ? 1.28 : (UNIT[type]?.big ? 1.12 : 0.9),
    hero: isHero,
    hat: type === 'mage',
    weapon: isHero ? 'sword' : (type === 'archer' ? 'bow' : type === 'mage' ? 'staff' : type === 'shield' ? 'shield' : type === 'bomber' ? 'bomb' : 'sword'),
    team
  })
  const unit = {
    team, type: isHero ? 'hero' : type, isHero, heroKey,
    mesh, hp: def.hp, maxHp: def.hp, dmg: def.dmg, spd: def.spd,
    range: def.range, atk: def.atk, atkTimer: rand(0, 0.4),
    aoe: def.aoe || 0, suicide: !!def.suicide,
    cell: { c, r }, alive: true, flash: 0, moving: false,
    buff: 1
  }
  const ringGeo = new THREE.RingGeometry(0.3, 0.42, 20)
  const ringMesh = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: team === 0 ? 0x63e6be : 0xff6b8a, transparent: true, opacity: 0.55, side: THREE.DoubleSide }))
  ringMesh.rotation.x = -Math.PI / 2
  ringMesh.position.y = 0.09
  mesh.add(ringMesh)

  mesh.position.set(cellX(c), 0, cellZ(team, r))
  mesh.rotation.y = team === 0 ? 0.35 : Math.PI - 0.35
  mesh.userData.unit = unit
  scene.add(mesh)
  units.push(unit)
  unit.bar = makeBar(unit)
  return unit
}

function makeBar(unit) {
  const g = new THREE.Group()
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.12), new THREE.MeshBasicMaterial({ color: 0x0b0518, transparent: true, opacity: 0.92, depthTest: false, depthWrite: false }))
  const fill = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.075), new THREE.MeshBasicMaterial({ color: unit.team === 0 ? 0x51f0c0 : 0xff5c7a, transparent: true, depthTest: false, depthWrite: false }))
  fill.position.z = 0.002
  g.add(bg); g.add(fill)
  g.renderOrder = 20
  const h = unit.isHero ? 2.55 : unit.type === 'prism' ? 2.4 : 2.05
  g.userData = { h, w: 0.6 }
  scene.add(g)
  return { group: g, fill, bg }
}

function updateBars() {
  for (const u of units) {
    if (!u.bar) continue
    const g = u.bar.group
    const show = u.alive && u.mesh.visible && u.hp < u.maxHp
    g.visible = show
    if (!show) continue
    const pct = clamp(u.hp / u.maxHp, 0, 1)
    u.bar.fill.scale.x = Math.max(0.001, pct)
    u.bar.fill.position.x = -(g.userData.w * (1 - pct)) / 2
    g.position.set(u.mesh.position.x, g.userData.h, u.mesh.position.z)
    g.quaternion.copy(camera.quaternion)
  }
}

/* =========================================================
   FX
   ========================================================= */
const shake = { t: 0, mag: 0 }
function addShake(mag = 0.12, t = 0.18) { shake.mag = Math.max(shake.mag, mag); shake.t = Math.max(shake.t, t) }

function popText(pos, text, color = '#fff', size = 1) {
  const c = document.createElement('canvas')
  c.width = 160; c.height = 80
  const ctx = c.getContext('2d')
  ctx.font = '900 48px Vazirmatn, system-ui, sans-serif'
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(10,4,22,.85)'
  ctx.strokeText(text, 80, 42)
  ctx.fillStyle = color
  ctx.fillText(text, 80, 42)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false }))
  sp.scale.set(1.35 * size, 0.68 * size, 1)
  sp.position.copy(pos)
  sp.position.y += 1.6
  sp.renderOrder = 50
  scene.add(sp)
  floaters.push({ sp, tex, life: 0.95, max: 0.95 })
}

function burst(pos, color, count = 10, power = 3.2) {
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.11), new THREE.MeshBasicMaterial({ color }))
    m.position.copy(pos)
    m.position.y += 0.7
    m.userData.v = new THREE.Vector3(rand(-1, 1), rand(0.6, 1.8), rand(-1, 1)).normalize().multiplyScalar(rand(1.5, power))
    m.userData.life = rand(0.35, 0.6)
    scene.add(m)
    particles.push(m)
  }
}

function ring(pos, color) {
  const r = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.06, 8, 20), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9 }))
  r.position.copy(pos); r.position.y = 0.15; r.rotation.x = -Math.PI / 2
  scene.add(r)
  particles.push(Object.assign(r, { userData: { ring: true, life: 0.5 } }))
}

function spawnProjectile(from, to, color, onHit, speed = 9) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), new THREE.MeshBasicMaterial({ color }))
  m.position.copy(from); m.position.y = 1
  scene.add(m)
  projectiles.push({ m, to: to.clone().setY(1), onHit, speed })
}

/* =========================================================
   SLOT
   ========================================================= */
const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6]
]

let grid = ['sword', 'coin', 'shield', 'joker', 'prism', 'bow', 'star', 'potion', 'crystal']
let selectedCol = null

function randomSymbol() {
  const entries = Object.entries(SYMBOLS)
  const total = entries.reduce((s, [, v]) => s + v.weight, 0)
  let r = Math.random() * total
  for (const [k, v] of entries) { r -= v.weight; if (r <= 0) return k }
  return 'sword'
}

function renderReels(winSet = new Set()) {
  const box = $('reels')
  box.innerHTML = grid.map((sym, i) => {
    const s = SYMBOLS[sym]
    return `<div class="cell ${winSet.has(i) ? 'win' : ''}" data-i="${i}" data-col="${i % 3}">${iconSvg(s.icon)}</div>`
  }).join('')
}

function evalLines() {
  const winCells = new Set()
  const payouts = []
  for (const line of LINES) {
    const syms = line.map((i) => grid[i])
    const nonWild = syms.filter((s) => s !== 'joker')
    if (nonWild.length === 0) { payouts.push({ sym: 'joker', line }); line.forEach((i) => winCells.add(i)); continue }
    const first = nonWild[0]
    if (nonWild.every((s) => s === first)) {
      payouts.push({ sym: first, line })
      line.forEach((i) => winCells.add(i))
    }
  }
  return { winCells, payouts }
}

/* =========================================================
   GAME STATE
   ========================================================= */
const G = {
  phase: 'menu',          // menu | plan | resolve | upgrade | over
  round: 1,
  rounds: 3,
  timer: 0,
  energy: 3,
  maxEnergy: 3,
  coins: 0,
  nudges: 2,
  pCrystal: CRYSTAL_HP,
  eCrystal: CRYSTAL_HP,
  bench: [],
  enemyBench: [],
  placed: [],             // {team, c, r, type|hero}
  playerHero: 'blaze',
  heroBuff: 1,
  enemyHeroBuff: 1,
  dmgBuff: 1,
  enemyDmgBuff: 1,
  selectedBench: -1,
  ready: false,
  playing: false,
  rp: 1240,
  level: 7
}

/* =========================================================
   UI
   ========================================================= */
function renderBench() {
  const box = $('bench')
  const cards = []
  for (let i = 0; i < Math.min(G.bench.length, MAX_BENCH); i++) {
    const t = G.bench[i]
    const sym = Object.keys(SYMBOLS).find((k) => UNIT_OF[k] === t) || 'sword'
    const sel = G.selectedBench === i ? 'sel' : ''
    cards.push(`<div class="chipCard ${sel}" data-bench="${i}">${iconSvg(SYMBOLS[sym].icon)}<small>${UNIT[t].name}</small></div>`)
  }
  for (let i = cards.length; i < 4; i++) cards.push(`<div class="chipCard empty"></div>`)
  box.innerHTML = cards.join('')
}

function updateHUD() {
  const p = clamp(G.pCrystal / CRYSTAL_HP, 0, 1)
  const e = clamp(G.eCrystal / CRYSTAL_HP, 0, 1)
  $('pCry').style.width = (p * 100) + '%'
  $('eCry').style.width = (e * 100) + '%'
  $('pCryTxt').textContent = fa(Math.round(p * 100)) + '٪'
  $('eCryTxt').textContent = fa(Math.round(e * 100)) + '٪'
  $('roundNum').textContent = 'راند ' + fa(G.round) + '/' + fa(G.rounds)
  $('coins').textContent = fa(G.coins)
  $('nudgeBtn').textContent = G.nudges > 0 ? `NUDGE ×${fa(G.nudges)}` : 'NUDGE'
  $('nudgeBtn').disabled = G.nudges <= 0 || G.phase !== 'plan'
  const row = $('energyRow')
  if (row.children.length !== G.maxEnergy) {
    row.innerHTML = Array.from({ length: G.maxEnergy }, () => '<div class="pip"></div>').join('')
  }
  ;[...row.children].forEach((p, i) => p.classList.toggle('on', i < G.energy))
  $('spinBtn').disabled = G.phase !== 'plan' || (G.energy <= 0 && G.coins < 25)
  $('spinBtn').textContent = G.energy > 0 ? 'SPIN' : 'SPIN ۲۵🪙'
  $('readyBtn').classList.toggle('hide', G.phase !== 'plan')
}

function banner(text, sub = '', ms = 1400) {
  const b = $('banner')
  b.innerHTML = text + (sub ? `<small>${sub}</small>` : '')
  b.classList.add('show')
  clearTimeout(banner._t)
  banner._t = setTimeout(() => b.classList.remove('show'), ms)
}

function setPhaseTag(t) { $('phaseTag').textContent = t }

/* =========================================================
   MATCH FLOW
   ========================================================= */
function startMatch() {
  // reset
  purgeUnits()
  G.round = 1; G.pCrystal = CRYSTAL_HP; G.eCrystal = CRYSTAL_HP
  G.bench = []; G.enemyBench = []; G.placed = []
  G.coins = 0; G.energy = 3; G.maxEnergy = 3; G.nudges = 2
  G.dmgBuff = 1; G.enemyDmgBuff = 1; G.crystalDmg = 1
  G.playing = true
  setCamera('board')
  startPlanning()
}

function startPlanning() {
  clearTimeout(G.purgeTimer)
  purgeUnits()
  G.phase = 'plan'
  G.ready = false
  G.energy = G.maxEnergy
  G.timer = PLAN_TIME
  G.bench = G.bench.slice(0, 0)
  G.selectedBench = -1
  G.placed = G.placed.filter((p) => p.team === -1) // clear
  G.placed = []
  // reset slot grid visuals
  grid = Array.from({ length: 9 }, () => randomSymbol())
  renderReels()
  renderBench()
  updateHUD()
  $('hud').classList.add('on')
  $('bottom').style.opacity = '1'
  setPhaseTag('کارت سرباز را بزن، بعد خانه‌ی تخته')
  document.querySelector('#bottom').classList.remove('dim')
  $('readyBtn').classList.remove('hide')
  // place hero automatically on front center each round
  const heroCell = { c: 1, r: 0 }
  G.placed.push({ team: 0, c: heroCell.c, r: heroCell.r, type: 'hero', heroKey: G.playerHero })
  const hm = spawnUnit(0, 'hero', heroCell.c, heroCell.r, true, G.playerHero)
  hm.mesh.visible = true
  // enemy prep (hidden)
  botPlan()
  banner('راند ' + fa(G.round), 'اسپین بزن و سربازها را بچین', 1500)
}

function botPlan() {
  G.enemyBench = []
  const spins = 3
  for (let s = 0; s < spins; s++) {
    // bot luckier on later rounds
    const g2 = genGrid()
    const { payouts } = evalLinesFor(g2)
    for (const p of payouts) applyReward(p.sym, G.enemyBench, true)
  }
  // bot places on front rows
  G.placed = G.placed.filter((p) => p.team !== 1)
  const cells = []
  for (let r = 0; r < 2; r++) for (let c = 0; c < COLS; c++) cells.push({ c, r })
  cells.sort(() => Math.random() - 0.5)
  // enemy hero mirrors the player's
  const eHeroKey = pick(Object.keys(HERO).filter((k) => k !== G.playerHero))
  G.placed.push({ team: 1, c: 1, r: 0, type: 'hero' })
  const eh = spawnUnit(1, 'hero', 1, 0, true, eHeroKey)
  eh.mesh.visible = false
  G.enemyHeroKey = eHeroKey
  const hIdx = cells.findIndex((x) => x.c === 1 && x.r === 0)
  if (hIdx >= 0) cells.splice(hIdx, 1)
  G.enemyBench.slice(0, 6).forEach((t, i) => {
    const cell = cells[i]
    if (!cell) return
    G.placed.push({ team: 1, c: cell.c, r: cell.r, type: t })
    const u = spawnUnit(1, t, cell.c, cell.r)
    u.mesh.visible = false
  })
}

function evalLinesFor(g2) {
  const winCells = new Set()
  const payouts = []
  for (const line of LINES) {
    const syms = line.map((i) => g2[i])
    const nonWild = syms.filter((s) => s !== 'joker')
    if (nonWild.length === 0) { payouts.push({ sym: 'joker' }); line.forEach((i) => winCells.add(i)); continue }
    const first = nonWild[0]
    if (nonWild.every((s) => s === first)) { payouts.push({ sym: first }); line.forEach((i) => winCells.add(i)) }
  }
  return { winCells, payouts }
}

function applyReward(sym, bench, isBot) {
  const def = SYMBOLS[sym]
  if (def.kind === 'unit') {
    const t = UNIT_OF[sym] || 'sword'
    if (bench.length < MAX_BENCH) bench.push(t)
    return { text: UNIT[t].name, icon: def.icon }
  }
  if (def.kind === 'coin') {
    if (isBot) return { text: '+سکه', icon: def.icon }
    G.coins += 20
    sfx.coin()
    return { text: '+۲۰ سکه', icon: def.icon }
  }
  if (def.kind === 'buff') {
    if (isBot) G.enemyDmgBuff += 0.1
    else { G.dmgBuff += 0.1 }
    return { text: '+۱۰٪ دمیج', icon: def.icon }
  }
  if (def.kind === 'heal') {
    if (!isBot) { G.pCrystal = Math.min(CRYSTAL_HP, G.pCrystal + 10); updateHUD() }
    return { text: '+۱۰ کریستال', icon: def.icon }
  }
  if (def.kind === 'wild') {
    if (!isBot) G.energy = Math.min(G.maxEnergy + 2, G.energy + 1)
    return { text: '+۱ انرژی', icon: def.icon }
  }
  return null
}

/* ---------- spinning ---------- */
let spinning = false
function spin() {
  if (G.phase !== 'plan' || spinning) return
  if (G.energy <= 0 && G.coins < 25) { banner('انرژی کافی نیست', 'صبر کن یا ۲۵ سکه بده', 1000); return }
  if (G.energy > 0) G.energy--
  else G.coins -= 25
  spinning = true
  sfx.spin()
  $('slot').classList.add('spinning')
  updateHUD()

  G.paidWin = new Set()
  const finalGrid = genGrid()
  let ticks = 0
  const iv = setInterval(() => {
    for (let i = 0; i < 9; i++) grid[i] = randomSymbol()
    renderReels()
    if (++ticks > 9) {
      clearInterval(iv)
      grid = finalGrid
      $('slot').classList.remove('spinning')
      spinning = false
      settleSpin()
    }
  }, 55)
}

function genGrid() {
  for (let t = 0; t < 14; t++) {
    const g = Array.from({ length: 9 }, () => randomSymbol())
    if (evalLinesFor(g).payouts.length) return g
  }
  const g = Array.from({ length: 9 }, () => randomSymbol())
  const rowStart = Math.floor(Math.random() * 3) * 3
  const sym = pick(['sword', 'shield', 'bow', 'crystal'])
  g[rowStart] = sym; g[rowStart + 1] = sym; g[rowStart + 2] = sym
  return g
}

function settleSpin(onlyNew = false) {
  const { winCells, payouts } = evalLines()
  renderReels(winCells)
  const paid = G.paidWin || new Set()
  const fresh = payouts.filter((p) => {
    if (!onlyNew) return true
    return !p.line.every((i) => paid.has(i))
  })
  const newCells = new Set(winCells)
  paid.forEach((i) => newCells.add(i))
  G.paidWin = newCells

  if (!fresh.length) { banner('بدون خط جدید', 'شانس بعدی', 900); updateHUD(); return }
  sfx.land()
  const gained = []
  for (const p of fresh) {
    const r = applyReward(p.sym, G.bench, false)
    if (r) gained.push(r)
  }
  if (fresh.length >= 3) {
    banner('JACKPOT!', '۳ خط یا بیشتر', 1600)
    sfx.jackpot(); G.coins += 40
    addShake(0.2, 0.4)
  } else {
    const names = [...new Set(gained.map((g) => g.text))].join(' + ')
    banner('خط!', names || 'پاداش', 1200)
  }
  renderBench(); updateHUD()
}

function nudge() {
  if (G.phase !== 'plan' || G.nudges <= 0 || spinning) return
  const col = selectedCol == null ? Math.floor(Math.random() * 3) : selectedCol
  const colIdx = [col, col + 3, col + 6]
  const vals = colIdx.map((i) => grid[i])
  const shifted = [vals[2], vals[0], vals[1]]
  colIdx.forEach((i, k) => { grid[i] = shifted[k] })
  G.nudges--
  selectedCol = null
  renderReels()
  sfx.land()
  setTimeout(() => settleSpin(true), 180)
  updateHUD()
}

/* ---------- placing ---------- */
function selectBench(i) {
  G.selectedBench = G.selectedBench === i ? -1 : i
  renderBench()
}

function placeAt(c, r) {
  if (G.phase !== 'plan') return
  if (G.selectedBench < 0 || G.selectedBench >= G.bench.length) {
    // pick a placed unit to pick up
    const idx = G.placed.findIndex((p) => p.team === 0 && p.c === c && p.r === r && p.type !== 'hero')
    if (idx >= 0) {
      const p = G.placed.splice(idx, 1)[0]
      G.bench.push(p.type)
      removePlayerUnitAt(c, r)
      renderBench(); sfx.land()
    }
    return
  }
  if (G.placed.some((p) => p.team === 0 && p.c === c && p.r === r)) return
  const type = G.bench.splice(G.selectedBench, 1)[0]
  G.selectedBench = -1
  G.placed.push({ team: 0, c, r, type })
  spawnUnit(0, type, c, r)
  renderBench(); sfx.land()
  ring(new THREE.Vector3(cellX(c), 0, cellZ(0, r)), 0x63e6be)
}

function removePlayerUnitAt(c, r) {
  const u = units.find((x) => x.team === 0 && x.cell.c === c && x.cell.r === r && x.type !== 'hero')
  if (u) { scene.remove(u.mesh); if (u.bar) scene.remove(u.bar.group); units.splice(units.indexOf(u), 1) }
}

/* ---------- ready / resolve ---------- */
function ready() {
  if (G.phase !== 'plan') return
  // auto place leftovers
  const free = []
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    if (!G.placed.some((p) => p.team === 0 && p.c === c && p.r === r)) free.push({ c, r })
  }
  free.sort((a, b) => a.r - b.r)
  while (G.bench.length && free.length) {
    const cell = free.shift()
    const type = G.bench.shift()
    G.placed.push({ team: 0, c: cell.c, r: cell.r, type })
    spawnUnit(0, type, cell.c, cell.r)
  }
  G.bench = []
  G.selectedBench = -1
  renderBench()
  G.phase = 'resolve'
  $('readyBtn').classList.add('hide')
  $('bottom').style.opacity = '0.25'
  setPhaseTag('رونمایی! نبرد در جریان است')
  // reveal
  units.filter((u) => u.team === 1).forEach((u) => { u.mesh.visible = true })
  units.forEach((u) => { u.buff = u.team === 0 ? G.dmgBuff : G.enemyDmgBuff })
  banner('نبرد!', 'راند ' + fa(G.round), 1100)
  addShake(0.18, 0.3)
  G.combatTime = COMBAT_TIME
  setCamera('combat')
}

function endRound() {
  G.phase = 'upgrade'
  setCamera('board')
  // clear battlefield (cancelled if the next round starts first)
  clearTimeout(G.purgeTimer)
  G.purgeTimer = setTimeout(() => {
    purgeUnits()
    G.placed = []
  }, 700)

  if (G.pCrystal <= 0 || G.eCrystal <= 0 || G.round >= G.rounds) { finishMatch(); return }

  G.round++
  showUpgrades()
}

const UPGRADES = [
  { ic: '⚡', name: 'انرژی اضافه', desc: 'در راندهای بعد ۴ اسپین داری', apply: () => { G.maxEnergy = 4 } },
  { ic: '⚔️', name: 'تیزی سلاح', desc: 'همه‌ی سربازها +۱۵٪ دمیج', apply: () => { G.dmgBuff += 0.15 } },
  { ic: '💎', name: 'کریستال مقاوم', desc: 'کریستال خودت +۲۵ جان', apply: () => { G.pCrystal = Math.min(CRYSTAL_HP + 40, G.pCrystal + 25) } },
  { ic: '🃏', name: 'شانس بیشتر', desc: '۲ ناج مخصوص + Nudge اضافه', apply: () => { G.nudges += 2 } },
  { ic: '🪙', name: 'کیسه سکه', desc: '+۵۰ سکه برای اسپین', apply: () => { G.coins += 50 } },
  { ic: '🩸', name: 'زخم کاری', desc: 'به کریستال حریف +۲۰٪ آسیب', apply: () => { G.crystalDmg = (G.crystalDmg || 1) * 1.2 } }
]

function showUpgrades() {
  const cards = UPGRADES.slice().sort(() => Math.random() - 0.5).slice(0, 3)
  $('upSub').textContent = 'راند ' + fa(G.round) + ' — یک کارت انتخاب کن'
  $('upCards').innerHTML = cards.map((c, i) => `
    <div class="upCard" data-up="${i}">
      <div class="ic">${c.ic}</div>
      <div class="tx"><b>${c.name}</b><span>${c.desc}</span></div>
    </div>`).join('')
  $('upCards').querySelectorAll('.upCard').forEach((el) => {
    el.addEventListener('click', () => {
      const c = cards[Number(el.dataset.up)]
      c.apply()
      $('upScreen').classList.remove('on')
      startPlanning()
    })
  })
  setTimeout(() => $('upScreen').classList.add('on'), 400)
}

function finishMatch() {
  G.phase = 'over'
  const draw = G.pCrystal === G.eCrystal && G.pCrystal > 0
  const win = !draw && (G.eCrystal <= 0 || (G.pCrystal > 0 && G.eCrystal < G.pCrystal))
  const diff = Math.abs(G.pCrystal - G.eCrystal)
  const rp = draw ? 6 : win ? 25 + Math.min(10, Math.round(diff / 20)) : -12
  G.rp += rp
  $('hud').classList.remove('on')
  $('resEmoji').textContent = draw ? '🤝' : win ? '🏆' : '💀'
  $('resTitle').textContent = draw ? 'مساوی' : win ? 'پیروزی!' : 'شکست'
  $('resTitle').style.webkitTextFillColor = win ? '' : '#ff8fa3'
  $('resTitle').style.background = win ? '' : 'none'
  $('resSub').textContent = `${win ? '+' : ''}${fa(rp)} RP · کریستال تو ${fa(Math.round(G.pCrystal))} — حریف ${fa(Math.round(G.eCrystal))}`
  $('resList').innerHTML = `
    <div class="resRow ${win ? 'win' : ''}"><span>🙂 ${HERO[G.playerHero].name}</span><span>${fa(Math.round(G.pCrystal))} / ${fa(CRYSTAL_HP)}</span></div>
    <div class="resRow"><span>👹 حریف بات</span><span>${fa(Math.round(G.eCrystal))} / ${fa(CRYSTAL_HP)}</span></div>
    <div class="resRow"><span>⚡ لول</span><span>${fa(G.level)}</span></div>
    <div class="resRow"><span>🏅 RP</span><span>${fa(G.rp)}</span></div>`
  $('resultScreen').classList.add('on')
  if (win) { sfx.win(); confetti() } else { beep(160, .3, 'sawtooth', .06) }
}

function confetti() {
  const colors = [0xffd93d, 0xff5a8a, 0x4ecdc4, 0xa78bfa]
  for (let i = 0; i < 40; i++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.14), new THREE.MeshBasicMaterial({ color: pick(colors) }))
    m.position.set(rand(-4, 4), rand(6, 11), rand(-3, 3))
    m.userData.v = new THREE.Vector3(rand(-1.4, 1.4), rand(-1, 1), rand(-1.4, 1.4))
    m.userData.life = rand(1.6, 2.6)
    scene.add(m); particles.push(m)
  }
}

/* =========================================================
   COMBAT SIM
   ========================================================= */
function purgeUnits() {
  for (const u of units) {
    scene.remove(u.mesh)
    if (u.bar) scene.remove(u.bar.group)
  }
  units.length = 0
}

function unitPos(u) { return u.mesh.position }

function enemyTargetOf(u) {
  let best = null, bd = 99
  for (const o of units) {
    if (!o.alive || o.team === u.team) continue
    const d = unitPos(u).distanceTo(unitPos(o))
    if (d < bd) { bd = d; best = o }
  }
  return { unit: best, dist: bd }
}

function crystalOf(team) { return team === 0 ? crystals[0] : crystals[1] }
function enemyCrystalPos(team) {
  const c = crystalOf(team === 0 ? 1 : 0)
  return c ? c.position : new THREE.Vector3(0, 0, team === 0 ? -CRYSTAL_Z : CRYSTAL_Z)
}

function damageUnit(u, amount, fromPos) {
  if (!u.alive) return
  u.hp -= amount
  u.flash = 0.14
  popText(u.mesh.position, Math.round(amount), u.team === 0 ? '#ffb3c1' : '#fff2a8', 0.8)
  burst(u.mesh.position, u.team === 0 ? 0x63e6be : 0xff8fa3, 4, 2)
  if (u.hp <= 0) {
    u.alive = false
    burst(u.mesh.position, 0xffd43b, 10, 3.4)
    u.mesh.visible = false
    if (u.bar) u.bar.group.visible = false
  }
}

function damageCrystal(team, amount, fromPos) {
  if (team === 0) G.pCrystal = Math.max(0, G.pCrystal - amount)
  else G.eCrystal = Math.max(0, G.eCrystal - amount)
  const c = crystalOf(team)
  if (c) {
    popText(c.position, '-' + Math.round(amount), '#ffd43b', 1)
    burst(c.position.clone().setY(1.2), 0xffd43b, 6, 3)
    addShake(0.16, 0.12)
  }
  updateHUD()
}

function tryAttack(u, target, dist) {
  if (u.atkTimer > 0) return
  u.atkTimer = u.atk
  const from = u.mesh.position.clone()
  const dmg = u.dmg * (u.buff || 1)

  const lunge = () => {
    const dir = target.isCrystal
      ? new THREE.Vector3(0, 0, 0)
      : target.mesh.position.clone().sub(from).normalize()
    const start = u.mesh.position.clone()
    u.mesh.position.addScaledVector(dir, 0.22)
    setTimeout(() => { if (u.alive) u.mesh.position.copy(start) }, 90)
  }

  if (u.isCrystal) { /* crystals don't attack */ return }

  if (u.type === 'bomber') {
    // suicide explosion
    sfx.boom()
    burst(u.mesh.position, 0xff922b, 16, 5)
    addShake(0.25, 0.25)
    for (const o of units) {
      if (!o.alive || o.team === u.team) continue
      if (o.mesh.position.distanceTo(u.mesh.position) < 1.9) damageUnit(o, dmg, from)
    }
    if (target.isCrystal) damageCrystal(target.team, dmg * 0.5)
    u.alive = false; u.mesh.visible = false
    return
  }

  const cryMul = u.team === 0 ? (G.crystalDmg || 1) : 1
  if (u.range > 1.6) {
    // ranged
    const to = target.isCrystal ? target.pos : target.mesh.position
    spawnProjectile(from, to, u.team === 0 ? 0x63e6be : 0xff8fa3, () => {
      if (target.isCrystal) { damageCrystal(target.team, dmg * cryMul); return }
      if (!target.alive) return
      damageUnit(target, dmg)
      if (u.aoe) {
        for (const o of units) {
          if (!o.alive || o.team === u.team || o === target) continue
          if (o.mesh.position.distanceTo(target.mesh.position) < u.aoe) damageUnit(o, dmg * 0.5)
        }
      }
    })
    beep(520, .04, 'triangle', .03)
  } else {
    lunge()
    sfx.hit()
    if (target.isCrystal) damageCrystal(target.team, dmg * cryMul)
    else damageUnit(target, dmg, from)
  }
}

let simAcc = 0
function simulate(dt) {
  simAcc += dt
  const step = 1 / 60
  while (simAcc >= step) {
    simAcc -= step
    stepSim(step)
  }
}

function stepSim(h) {
  // animate bars & flashes outside here
  for (const u of units) {
    if (!u.alive) continue
    u.atkTimer = Math.max(0, u.atkTimer - h)

    const { unit: target, dist } = enemyTargetOf(u)
    const myPos = u.mesh.position

    let tgtPos, isCrystal = false
    if (target && dist < u.range + 2.4) {
      tgtPos = target.mesh.position
    } else {
      tgtPos = enemyCrystalPos(u.team)
      isCrystal = true
    }

    const distToTgt = myPos.distanceTo(tgtPos)
    if (!isCrystal && target && distToTgt <= u.range + 0.45) {
      u.moving = false
      tryAttack(u, target, distToTgt)
    } else if (isCrystal && distToTgt <= u.range + 1.05) {
      u.moving = false
      tryAttack(u, { isCrystal: true, team: u.team === 0 ? 1 : 0, pos: tgtPos }, distToTgt)
    } else {
      // move toward
      const dir = tgtPos.clone().sub(myPos)
      dir.y = 0
      if (dir.lengthSq() > 0.0001) {
        dir.normalize()
        myPos.addScaledVector(dir, u.spd * h)
        myPos.x = clamp(myPos.x, -3.6, 3.6)
        myPos.z = clamp(myPos.z, -8.3, 8.3)
        u.moving = true
        u.mesh.rotation.y = Math.atan2(dir.x, dir.z)
      }
    }

    // separation
    for (const o of units) {
      if (o === u || !o.alive) continue
      const dx = myPos.x - o.mesh.position.x
      const dz = myPos.z - o.mesh.position.z
      const d2 = dx * dx + dz * dz
      if (d2 < 0.95 && d2 > 0.0001) {
        const d = Math.sqrt(d2)
        const push = (0.95 - d) * 0.10
        myPos.x += (dx / d) * push
        myPos.z += (dz / d) * push
      }
    }
  }
}

/* =========================================================
   CAMERA
   ========================================================= */
let camTarget = new THREE.Vector3(0, 0, 0)
let camMode = 'board'
function setCamera(mode) {
  camMode = mode
  camTarget.set(0, 0, -0.2)
}
function fitCamera() {
  const v = viewSize()
  const aspect = v.w / v.h
  const fov = camera.fov * Math.PI / 180
  const needH = camMode === 'combat' ? 20.5 : 22.5
  const needW = 9.5
  let dist = needH / (2 * Math.tan(fov / 2))
  const distW = (needW / 2) / (Math.tan(fov / 2) * aspect)
  dist = Math.max(dist, distW)
  const dir = new THREE.Vector3(0, 0.80, 0.60).normalize()
  camera.position.copy(dir.multiplyScalar(dist))
  camera.lookAt(camTarget)
}
function updateCamera(dt) {
  const v = viewSize()
  const aspect = v.w / v.h
  const fov = camera.fov * Math.PI / 180
  const needH = camMode === 'combat' ? 20.5 : 22.5
  const needW = 9.5
  let dist = needH / (2 * Math.tan(fov / 2))
  dist = Math.max(dist, (needW / 2) / (Math.tan(fov / 2) * aspect))
  const dir = new THREE.Vector3(0, 0.80, 0.60).normalize().multiplyScalar(dist)
  const desired = dir
  camera.position.lerp(desired, 0.06)
  camera.lookAt(camTarget.x, camTarget.y, camTarget.z)
}

/* =========================================================
   INPUT
   ========================================================= */
const ray = new THREE.Raycaster()
const ndc = new THREE.Vector2()

function pointToNDC(e) {
  const r = renderer.domElement.getBoundingClientRect()
  ndc.x = ((e.clientX - r.left) / r.width) * 2 - 1
  ndc.y = -((e.clientY - r.top) / r.height) * 2 + 1
}

renderer.domElement.addEventListener('pointerdown', (e) => {
  if (G.phase !== 'plan') return
  pointToNDC(e)
  ray.setFromCamera(ndc, camera)
  const hits = ray.intersectObjects(cellMeshes, false)
  if (hits.length) {
    const { c, r } = hits[0].object.userData.cell
    if (hits[0].object.userData.cell.team === 0) placeAt(c, r)
  }
})

$('bench').addEventListener('click', (e) => {
  const card = e.target.closest('[data-bench]')
  if (card) selectBench(Number(card.dataset.bench))
})

$('reels').addEventListener('click', (e) => {
  const cell = e.target.closest('[data-col]')
  if (!cell || spinning) return
  const col = Number(cell.dataset.col)
  selectedCol = selectedCol === col ? null : col
  document.querySelectorAll('.cell').forEach((el) => {
    el.style.outline = Number(el.dataset.col) === selectedCol ? '2px solid #63e6be' : 'none'
  })
})

$('spinBtn').addEventListener('click', spin)
$('nudgeBtn').addEventListener('click', nudge)
$('readyBtn').addEventListener('click', ready)

/* start screen */
$('heroPick').addEventListener('click', (e) => {
  const card = e.target.closest('[data-hero]')
  if (!card) return
  document.querySelectorAll('.heroCard').forEach((el) => el.classList.remove('sel'))
  card.classList.add('sel')
  G.playerHero = card.dataset.hero
})
$('playBtn').addEventListener('click', () => {
  $('startScreen').classList.remove('on')
  startMatch()
})
$('howBtn').addEventListener('click', () => $('howScreen').classList.add('on'))
$('howBack').addEventListener('click', () => $('howScreen').classList.remove('on'))
$('againBtn').addEventListener('click', () => { $('resultScreen').classList.remove('on'); startMatch() })
$('homeBtn').addEventListener('click', () => { $('resultScreen').classList.remove('on'); $('startScreen').classList.add('on'); resetToMenu() })

function resetToMenu() {
  G.phase = 'menu'
  $('hud').classList.remove('on')
  purgeUnits()
  G.bench = []; G.placed = []
}

function onResize() {
  const v = viewSize()
  renderer.setSize(v.w, v.h)
  camera.aspect = v.w / v.h
  camera.updateProjectionMatrix()
  fitCamera()
}
addEventListener('resize', onResize)
addEventListener('orientationchange', () => setTimeout(onResize, 220))
addEventListener('keydown', (e) => {
  if (e.code === 'Space') { e.preventDefault(); spin() }
  if (e.code === 'Enter') ready()
  if (e.code === 'KeyN') nudge()
})

/* =========================================================
   BOOT
   ========================================================= */
buildBoard()
crystals[0] = buildCrystal(0)
crystals[1] = buildCrystal(1)
fitCamera()

const clock = new THREE.Clock()

function animate() {
  requestAnimationFrame(animate)
  const dt = Math.min(clock.getDelta(), 0.05)
  const t = clock.elapsedTime

  // camera
  updateCamera(dt)
  // shake
  if (shake.t > 0) {
    shake.t -= dt
    camera.position.x += rand(-1, 1) * shake.mag * (shake.t / 0.3)
    camera.position.y += rand(-1, 1) * shake.mag * (shake.t / 0.3)
    if (shake.t <= 0) shake.mag = 0
  }

  // flames + floating shards
  boardGroup.children.forEach((o) => {
    if (o.userData && o.userData.flame) {
      o.scale.set(1 + Math.sin(t * 9 + o.userData.seed) * 0.16, 1 + Math.cos(t * 11 + o.userData.seed) * 0.22, 1)
    }
    if (o.userData && o.userData.spin) {
      o.rotation.y += dt * o.userData.spin
      o.position.y += Math.sin(t * 1.4 + o.position.x) * dt * 0.25
    }
  })

  // crystal idle
  crystals.forEach((c, i) => {
    if (!c) return
    c.userData.gem.rotation.y += dt * 0.8
    c.userData.gem.position.y = 1.5 + Math.sin(t * 1.6 + i) * 0.12
    c.userData.ring.rotation.z += dt * 0.9
    c.userData.ring.scale.setScalar(1 + Math.sin(t * 2 + i) * 0.05)
  })

  // units idle anim
  for (const u of units) {
    if (!u.alive || !u.mesh.visible) continue
    const s = u.isHero ? 0.8 : (u.type === 'prism' ? 0.9 : 0.62)
    const bob = Math.sin(t * (u.moving ? 9 : 3) + (u.mesh.userData.phase || 0)) * (u.moving ? 0.07 : 0.03)
    u.mesh.position.y = Math.abs(bob) * 1.2
    if (u.mesh.userData.body) {
      const squash = u.moving ? 1 + Math.sin(t * 9) * 0.06 : 1 + Math.sin(t * 3) * 0.02
      u.mesh.userData.body.scale.set(2 - squash, squash, 2 - squash)
    }
    if (u.flash > 0) {
      u.flash -= dt
      u.mesh.traverse((o) => {
        if (o.isMesh && o.material && o.material.emissive && !o.material.userData.__saved) {
          o.material.userData.__saved = true
          o.material.userData.__e = o.material.emissive.getHex()
          o.material.userData.__ei = o.material.emissiveIntensity
          o.material.emissive.setHex(0xffffff)
          o.material.emissiveIntensity = 0.75
        }
      })
      if (u.flash <= 0) {
        u.mesh.traverse((o) => {
          if (o.isMesh && o.material && o.material.userData && o.material.userData.__saved) {
            o.material.emissive.setHex(o.material.userData.__e)
            o.material.emissiveIntensity = o.material.userData.__ei
            o.material.userData.__saved = false
          }
        })
      }
    }
  }
  updateBars()

  // projectiles
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const p = projectiles[i]
    const d = p.to.clone().sub(p.m.position)
    const dist = d.length()
    if (dist < 0.25) {
      p.onHit && p.onHit()
      scene.remove(p.m)
      projectiles.splice(i, 1)
      continue
    }
    p.m.position.addScaledVector(d.normalize(), p.speed * dt)
  }

  // particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i]
    const ud = p.userData
    ud.life -= dt
    if (ud.ring) {
      p.scale.setScalar(1 + (0.5 - ud.life) * 6)
      p.material.opacity = Math.max(0, ud.life * 2)
    } else {
      p.position.addScaledVector(ud.v, dt)
      ud.v.y -= 9 * dt
      p.position.y = Math.max(0.05, p.position.y)
      p.material.opacity = 1
    }
    if (ud.life <= 0) { scene.remove(p); particles.splice(i, 1) }
  }

  // floaters
  for (let i = floaters.length - 1; i >= 0; i--) {
    const f = floaters[i]
    f.life -= dt
    f.sp.position.y += dt * 1.5
    f.sp.material.opacity = Math.max(0, f.life / f.max)
    if (f.life <= 0) { scene.remove(f.sp); f.tex.dispose(); f.sp.material.dispose(); floaters.splice(i, 1) }
  }

  // phases
  if (G.phase === 'plan') {
    G.timer -= dt
    $('phaseTimer').textContent = fa(Math.max(0, Math.ceil(G.timer)))
    $('roundChip').classList.toggle('low', G.timer < 6)
    if (G.timer <= 0) ready()
  } else if (G.phase === 'resolve') {
    G.combatTime -= dt
    $('phaseTimer').textContent = fa(Math.max(0, Math.ceil(G.combatTime)))
    simulate(dt)
    if (G.combatTime <= 0 || G.pCrystal <= 0 || G.eCrystal <= 0) {
      if (G.resolveEndAt == null) G.resolveEndAt = t + 0.6
      if (t >= G.resolveEndAt) { G.resolveEndAt = null; endRound() }
    }
  }

  renderer.render(scene, camera)
}
animate()

// expose for debugging
window.__G = G
window.__game = { placeAt, selectBench, ready, spin, G }
