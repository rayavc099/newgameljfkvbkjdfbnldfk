/* =========================================================
   SlotBrawl browser prototype — local round-based duel vs bot
   Landscape arena · 3×3 slot · hero meta (upgrade + customise)
   ========================================================= */
import '@fontsource-variable/vazirmatn/wght.css'
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { clone as skeletonClone } from 'three/addons/utils/SkeletonUtils.js'
import { SYMBOLS, LINES, genGrid, evalGrid } from './slot.js'

/* ---------- helpers ---------- */
const $ = (id) => document.getElementById(id)
const fa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d])
const rand = (a, b) => a + Math.random() * (b - a)
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))

/* ---------- arena config (landscape: X = advance axis) ---------- */
const COLS = 4
const LANES = 5
const TILE_X = 1.78
const TILE_Z = 1.34
const GAP = 1.30
const CRYSTAL_X = 9.55
const HALF_X = 10.25
const HALF_Z = 4.35
const CRYSTAL_HP = 130
const PLAN_TIME = 35
const COMBAT_TIME = 16
const ROUNDS = 3
const MAX_BENCH = 10

const cellX = (team, c) => (team === 0 ? -1 : 1) * (GAP + (COLS - 1 - c + 0.5) * TILE_X)
const laneZ = (l) => (l - (LANES - 1) / 2) * TILE_Z

/* ---------- unit & hero data ---------- */
const UNIT = {
  sword:  { hp: 62,  dmg: 15, spd: 2.30, range: 1.05, atk: 0.95, color: 0xff8fa3, name: 'شمشیرزن', weapon: 'sword' },
  shield: { hp: 140, dmg: 8,  spd: 1.50, range: 1.05, atk: 1.35, color: 0x74c0fc, name: 'سپردار', weapon: 'shield', armor: 4 },
  archer: { hp: 38,  dmg: 11, spd: 1.70, range: 3.40, atk: 1.05, color: 0x8ce99a, name: 'کماندار', weapon: 'bow' },
  mage:   { hp: 44,  dmg: 20, spd: 1.50, range: 3.00, atk: 1.70, color: 0xd0bfff, name: 'جادوگر', weapon: 'staff', aoe: 1.5 },
  bomber: { hp: 32,  dmg: 55, spd: 2.80, range: 0.95, atk: 99,   color: 0xffa8a8, name: 'بمب‌گذار', weapon: 'bomb', suicide: true },
  prism:  { hp: 205, dmg: 24, spd: 1.40, range: 1.30, atk: 1.00, color: 0x66d9e8, name: 'پریزم', weapon: 'sword', big: true, armor: 6 }
}

const HERO = {
  blaze: { emoji: '🔥', name: 'Blaze',  desc: 'دمیج بالا',      hp: 155, dmg: 27, spd: 1.90, range: 1.15, atk: 0.85, color: 0xff6b6b, hair: 0xffa94d },
  volt:  { emoji: '⚡', name: 'Volt',   desc: 'سرعت و شوک',     hp: 125, dmg: 19, spd: 2.55, range: 1.10, atk: 0.70, color: 0x4dabf7, hair: 0xffd43b },
  bruno: { emoji: '🛡️', name: 'Bruno',  hp: 235, dmg: 17, spd: 1.35, range: 1.10, atk: 1.15, color: 0x51cf66, hair: 0x8b5e3c, desc: 'جان بالا' }
}

const UPGRADE_MAX = 6
const TRACKS = [
  { key: 'hp',   ic: '❤️', name: 'جان',    per: '+۸٪ جان' },
  { key: 'dmg',  ic: '⚔️', name: 'دمیج',   per: '+۷٪ دمیج' },
  { key: 'spd',  ic: '💨', name: 'سرعت',   per: '+۳٪ سرعت' },
  { key: 'luck', ic: '🍀', name: 'شانس',   per: '+۲٪ بحرانی' }
]
const upCost = (lvl) => Math.round(55 * Math.pow(1.55, lvl))

const BODY_COLORS = [0xff6b6b, 0x4dabf7, 0x51cf66, 0xffd43b, 0xb197fc, 0xff8fab, 0x63e6be, 0xff922b]
const HAIR_COLORS = [0x2b2140, 0x8a5a3b, 0xffa94d, 0xffd43b, 0xe64980, 0x63e6be, 0xffffff, 0x6b2242]
const ACCESSORIES = [
  { key: 'crown', ic: '👑' }, { key: 'horns', ic: '😈' }, { key: 'band', ic: '🎽' },
  { key: 'hat', ic: '🎩' }, { key: 'none', ic: '🚫' }
]

/* ---------- SVG hero portrait (no emoji dependency) ---------- */
function portrait(id, size = 96) {
  const sk = SAVE.heroes[id].skin
  const hex = (n) => '#' + Number(n).toString(16).padStart(6, '0')
  const body = hex(sk.body), hair = hex(sk.hair)
  let acc = ''
  if (sk.acc === 'crown') acc = `<path d="M31 22l7 7 12-13 12 13 7-7-3 12H34z" fill="#ffd93d" stroke="#8a6100" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="38" cy="34" r="2.4" fill="#ff6b81"/><circle cx="62" cy="34" r="2.4" fill="#63e6be"/>`
  else if (sk.acc === 'horns') acc = `<path d="M33 24l-7-11 11 5z" fill="#ffe8d6" stroke="#241a3d" stroke-width="1.8"/>
    <path d="M67 24l7-11-11 5z" fill="#ffe8d6" stroke="#241a3d" stroke-width="1.8"/>`
  else if (sk.acc === 'band') acc = `<path d="M24 33q26-9 52 0l-1 6q-25-8-50 0z" fill="#ff4d6d" stroke="#8a1030" stroke-width="1.4"/>`
  else if (sk.acc === 'hat') acc = `<ellipse cx="50" cy="27" rx="26" ry="5" fill="#5f3dc4"/><path d="M38 27l6-22 12 22z" fill="#7048e8" stroke="#3b2590" stroke-width="1.6"/>`
  return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" style="display:block">
    <ellipse cx="50" cy="84" rx="24" ry="13" fill="${body}" stroke="#241a3d" stroke-width="2.4"/>
    <circle cx="50" cy="46" r="28" fill="${hair}" stroke="#241a3d" stroke-width="2.6"/>
    <ellipse cx="50" cy="53" rx="25" ry="23" fill="#ffd8bd"/>
    <circle cx="40" cy="49" r="4.8" fill="#fff" stroke="#241a3d" stroke-width="1.7"/>
    <circle cx="60" cy="49" r="4.8" fill="#fff" stroke="#241a3d" stroke-width="1.7"/>
    <circle cx="40.8" cy="49.6" r="2.3" fill="#241a3d"/><circle cx="60.8" cy="49.6" r="2.3" fill="#241a3d"/>
    <circle cx="38.6" cy="46.6" r="1.1" fill="#fff"/><circle cx="58.6" cy="46.6" r="1.1" fill="#fff"/>
    <path d="M44 60q6 5.5 12 0" fill="none" stroke="#241a3d" stroke-width="2.2" stroke-linecap="round"/>
    <ellipse cx="31" cy="57" rx="4.2" ry="2.8" fill="#ffb3c1" opacity=".8"/>
    <ellipse cx="69" cy="57" rx="4.2" ry="2.8" fill="#ffb3c1" opacity=".8"/>
    ${acc}
  </svg>`
}

/* ---------- save ---------- */
const SAVE_KEY = 'slotbrawl_v3'
function defaultSave() {
  const mk = (id) => ({ up: { hp: 0, dmg: 0, spd: 0, luck: 0 }, skin: { body: HERO[id].color, hair: HERO[id].hair, acc: 'crown' } })
  return { coins: 320, rp: 0, level: 1, xp: 0, heroId: 'blaze', wins: 0, games: 0,
    heroes: { blaze: mk('blaze'), volt: mk('volt'), bruno: mk('bruno') } }
}
let SAVE = defaultSave()
try {
  const raw = localStorage.getItem(SAVE_KEY)
  if (raw) {
    const d = JSON.parse(raw)
    SAVE = { ...defaultSave(), ...d }
    for (const k of Object.keys(HERO)) {
      SAVE.heroes[k] = SAVE.heroes[k] || defaultSave().heroes[k]
      SAVE.heroes[k].up = { hp: 0, dmg: 0, spd: 0, luck: 0, ...(SAVE.heroes[k].up || {}) }
      SAVE.heroes[k].skin = { ...defaultSave().heroes[k].skin, ...(SAVE.heroes[k].skin || {}) }
    }
  }
} catch (e) { /* ignore */ }
const saveGame = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(SAVE)) } catch (e) {} }

function heroStats(id) {
  const h = HERO[id], s = SAVE.heroes[id]
  const u = s.up
  return {
    hp: Math.round(h.hp * (1 + 0.08 * u.hp)),
    dmg: Math.round(h.dmg * (1 + 0.07 * u.dmg)),
    spd: h.spd * (1 + 0.03 * u.spd),
    range: h.range, atk: h.atk,
    crit: 0.10 + 0.02 * u.luck
  }
}

/* ---------- audio ---------- */
let actx = null
function beep(freq = 500, dur = 0.08, type = 'sine', vol = 0.05) {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)()
    const o = actx.createOscillator(), g = actx.createGain()
    o.type = type; o.frequency.value = freq
    g.gain.setValueAtTime(vol, actx.currentTime)
    g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + dur)
    o.connect(g); g.connect(actx.destination)
    o.start(); o.stop(actx.currentTime + dur)
  } catch (e) {}
}
/* ---------------- audio: CC0 Kenney samples (github.com/ismetcabbar9-oss/kenney-audio-assets) ---------------- */
const SAMPLE_FILES = {
  spin: 'spin.ogg', land: 'place.ogg', hit: 'hit.ogg', boom: 'impact.ogg',
  coin: 'coin.ogg', jackpot: 'coin.ogg', win: 'win.ogg', lose: 'lose.ogg',
  click: 'click.ogg', spell: 'spell.ogg'
}
const SAMPLES = {}
let audioOn = true
for (const [k, f] of Object.entries(SAMPLE_FILES)) {
  const a = new Audio('./sfx/' + f)
  a.preload = 'auto'
  SAMPLES[k] = a
}
function play(name, vol = 0.45, rate = 1) {
  if (!audioOn) return
  const a = SAMPLES[name]
  if (!a) return
  try {
    const n = a.cloneNode()
    n.volume = vol
    n.playbackRate = rate
    n.play().catch(() => {})
  } catch (e) {}
}
function toggleAudio() {
  audioOn = !audioOn
  const b = document.getElementById('muteBtn')
  if (b) b.classList.toggle('off', !audioOn)
  if (audioOn) play('click', 0.3)
  return audioOn
}
const sfx = {
  spin: () => play('spin', 0.35),
  land: () => play('land', 0.4),
  hit: () => play('hit', 0.22, 1.15),
  boom: () => play('boom', 0.42),
  jackpot: () => { play('coin', 0.4); setTimeout(() => play('win', 0.3), 180) },
  win: () => play('win', 0.5),
  lose: () => play('lose', 0.5),
  coin: () => play('coin', 0.32),
  click: () => play('click', 0.3),
  spell: () => play('spell', 0.4)
}

/* =========================================================
   SCENE
   ========================================================= */
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2))
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
$('app').appendChild(renderer.domElement)

const scene = new THREE.Scene()
scene.background = new THREE.Color(0x241546)
scene.fog = new THREE.Fog(0x2a1a4e, 32, 70)

const camera = new THREE.PerspectiveCamera(Number(new URLSearchParams(location.search).get('fov') || 36), 16 / 9, 0.1, 300)

const key = new THREE.DirectionalLight(0xfff0d0, 3.1)
key.position.set(-6, 16, 9)
key.castShadow = true
key.shadow.mapSize.set(1024, 1024)
key.shadow.camera.left = -14; key.shadow.camera.right = 14
key.shadow.camera.top = 12; key.shadow.camera.bottom = -12
key.shadow.camera.far = 46
key.shadow.bias = -0.0012
scene.add(key)
const rim = new THREE.DirectionalLight(0xb197fc, 1.15)
rim.position.set(7, 8, -12); scene.add(rim)
scene.add(new THREE.HemisphereLight(0xffe9c9, 0x3b2a5c, 1.35))

/* ---------- toon material ---------- */
const gradTex = (() => {
  const c = document.createElement('canvas'); c.width = 4; c.height = 1
  const g = c.getContext('2d')
  ;['#5a4a7a', '#9a86c4', '#d9cdf5', '#ffffff'].forEach((col, i) => { g.fillStyle = col; g.fillRect(i, 0, 1, 1) })
  const t = new THREE.CanvasTexture(c); t.minFilter = THREE.NearestFilter; t.magFilter = THREE.NearestFilter
  return t
})()
const toon = (color, extra = {}) => new THREE.MeshToonMaterial({ color, gradientMap: gradTex, ...extra })
const OUTLINE_MAT = new THREE.MeshBasicMaterial({ color: 0x241a3d, side: THREE.BackSide })
function addOutline(mesh, t = 1.07) {
  const o = new THREE.Mesh(mesh.geometry, OUTLINE_MAT)
  o.scale.multiplyScalar(t); mesh.add(o); return o
}
function shadowify(g) { g.traverse((o) => { if (o.isMesh && o.material !== OUTLINE_MAT) { o.castShadow = true } }) }

/* =========================================================
   ARENA (wide, landscape)
   ========================================================= */
const boardGroup = new THREE.Group()
scene.add(boardGroup)
const cellMeshes = []

function buildArena() {
  // platform (elliptical cylinder)
  const top = new THREE.Mesh(new THREE.CylinderGeometry(HALF_X, HALF_X, 0.7, 14), toon(0x8e6fbb))
  top.scale.z = HALF_Z / HALF_X
  top.position.y = -0.35; top.receiveShadow = true
  boardGroup.add(top)

  const rimRing = new THREE.Mesh(new THREE.CylinderGeometry(HALF_X + 0.16, HALF_X + 0.16, 0.24, 14), toon(0xffd93d))
  rimRing.scale.z = HALF_Z / HALF_X
  rimRing.position.y = -0.62
  boardGroup.add(rimRing)

  const rock = new THREE.Mesh(new THREE.CylinderGeometry(HALF_X - 0.1, 2.4, 4.4, 14), toon(0x3d2a5c))
  rock.scale.z = (HALF_Z - 0.1) / (HALF_X - 0.1)
  rock.position.y = -2.8
  boardGroup.add(rock)

  const tip = new THREE.Mesh(new THREE.ConeGeometry(2.4, 3.0, 10), toon(0x33234d))
  tip.scale.z = 0.62; tip.position.y = -6.4
  boardGroup.add(tip)

  // tiles
  for (let team = 0; team < 2; team++) {
    for (let c = 0; c < COLS; c++) {
      for (let l = 0; l < LANES; l++) {
        const edge = c === COLS - 1
        const color = team === 0 ? (edge ? 0x2f9e8f : 0x2b8a7d) : (edge ? 0xb03a5b : 0x8f2f4a)
        const tile = new THREE.Mesh(new THREE.BoxGeometry(TILE_X * 0.93, 0.16, TILE_Z * 0.9), toon(color))
        tile.position.set(cellX(team, c), 0.02, laneZ(l))
        tile.receiveShadow = true
        tile.userData = { cell: { team, c, l }, kind: 'tile' }
        boardGroup.add(tile); cellMeshes.push(tile)
        const inner = new THREE.Mesh(new THREE.BoxGeometry(TILE_X * 0.78, 0.02, TILE_Z * 0.74),
          toon(team === 0 ? 0x63e6be : 0xffa8b8, { transparent: true, opacity: 0.16 }))
        inner.position.set(cellX(team, c), 0.11, laneZ(l))
        boardGroup.add(inner)
      }
    }
  }

  // centre divider
  const div = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.26, LANES * TILE_Z + 0.4), toon(0xffd93d))
  div.position.set(0, 0.07, 0); div.castShadow = true
  boardGroup.add(div)
  for (let l = 0; l < LANES; l++) {
    const g = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.34, 4), toon(0xffe066, { emissive: 0x8a6b00, emissiveIntensity: 0.5 }))
    g.position.set(0, 0.34, laneZ(l)); g.rotation.y = Math.PI / 4
    boardGroup.add(g)
  }

  // edge rail (gold) along the long sides
  for (const z of [-HALF_Z + 0.12, HALF_Z - 0.12]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(HALF_X * 2 - 1.1, 0.14, 0.14), toon(0xffd93d, { emissive: 0x4a3200, emissiveIntensity: 0.3 }))
    rail.position.set(0, 0.06, z)
    boardGroup.add(rail)
  }

  // floating shards
  for (let i = 0; i < 14; i++) {
    const sh = new THREE.Mesh(new THREE.OctahedronGeometry(rand(0.16, 0.4), 0), toon(pick([0x63e6be, 0xffd93d, 0xb197fc])))
    sh.position.set(rand(-14.5, 14.5), rand(2.4, 7.5), rand(5.4, 9.5) * (Math.random() > 0.5 ? 1 : -1))
    sh.rotation.set(rand(0, 3), rand(0, 3), rand(0, 3))
    sh.userData.spin = rand(0.3, 1)
    boardGroup.add(sh)
  }
  // distant rocks + clouds
  for (let i = 0; i < 14; i++) {
    const s = rand(0.5, 1.3)
    const rock2 = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 0), toon(0x5a3f7d))
    rock2.position.set(rand(-22, 22), rand(-7, -1.6), rand(-16, 16))
    boardGroup.add(rock2)
  }
  for (let i = 0; i < 9; i++) {
    const cl = new THREE.Group()
    const m = toon(0xffffff, { transparent: true, opacity: 0.35, depthWrite: false })
    for (const [x, y, z, s] of [[0, 0, 0, 1], [1.1, .15, 0, .72], [-1.1, -.1, 0, .6]]) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(s, 8, 8), m)
      b.position.set(x, y, z); cl.add(b)
    }
    const side = Math.random() > 0.5 ? 1 : -1
    cl.position.set(rand(-28, 28), rand(9, 16), side * rand(24, 36))
    cl.scale.setScalar(rand(1.6, 3))
    boardGroup.add(cl)
  }
}

/* ---------- crystals ---------- */
function buildCrystal(team) {
  const g = new THREE.Group()
  const color = team === 0 ? 0x63e6be : 0xff8fa3
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.95, 0),
    new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.45, roughness: 0.12, metalness: 0.15, flatShading: true }))
  gem.scale.y = 1.75; gem.position.y = 1.75; gem.castShadow = true
  const gemLight = new THREE.PointLight(color, 0.9, 7, 2); gemLight.position.set(0, 1.8, 0); g.add(gemLight)
  addOutline(gem, 1.09); g.add(gem)
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.55, 0.6, 8), toon(0x6b4f8a))
  plinth.position.y = 0.27; plinth.castShadow = true; g.add(plinth)
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.08, 8, 24),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.6 }))
  ring.rotation.x = Math.PI / 2; ring.position.y = 0.68; g.add(ring)
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.42, 5, 10, 1, true),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.06, side: THREE.DoubleSide, depthWrite: false }))
  beam.position.y = 3.8; g.add(beam)
  g.position.set(team === 0 ? -CRYSTAL_X : CRYSTAL_X, 0, 0)
  g.userData = { gem, ring, color, team, kind: 'crystal' }
  scene.add(g)
  return g
}

/* =========================================================
   REAL CHARACTER MODELS — KayKit Adventurers + generated TripoSR Blaze
   ========================================================= */
const MODEL_FILES = {
  blaze: './models/generated/blaze-reference.glb',
  knight: './models/Knight.glb',
  barbarian: './models/Barbarian.glb',
  mage: './models/Mage.glb',
  rogue: './models/Rogue.glb',
  hooded: './models/Rogue_Hooded.glb',
  sk_warrior: './models/Skeleton_Warrior.glb',
  sk_rogue: './models/Skeleton_Rogue.glb',
  sk_mage: './models/Skeleton_Mage.glb',
  sk_minion: './models/Skeleton_Minion.glb'
}
const ENEMY_OF = { knight: 'sk_warrior', barbarian: 'sk_warrior', mage: 'sk_mage', rogue: 'sk_rogue', hooded: 'sk_minion' }
const MODELS = {}
const gltfLoader = new GLTFLoader()

function loadModels() {
  return Promise.all(Object.entries(MODEL_FILES).map(([key, url]) => new Promise((res) => {
    gltfLoader.load(url, (g) => { MODELS[key] = g; res(key) }, undefined, () => res(null))
  })))
}

const TEAM_TINT = { 0: new THREE.Color(0xffffff), 1: new THREE.Color(0xff6f86) }

function instantiateModel(key, team, tintStrength = 0.3) {
  if (team === 1 && MODELS[ENEMY_OF[key]]) key = ENEMY_OF[key]
  const src = MODELS[key]
  if (!src) return null
  const root = skeletonClone(src.scene)
  const tint = TEAM_TINT[team]
  root.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true
      o.receiveShadow = false
      if (o.material) {
        o.material = o.material.clone()
        if (team === 1) {
          o.material.color = o.material.color.clone().lerp(tint, tintStrength)
          if (o.material.emissive) o.material.emissive = new THREE.Color(0x2a0410)
        }
        if (o.material.map) o.material.map.colorSpace = THREE.SRGBColorSpace
        o.material.metalness = 0
        o.material.roughness = 0.85
      }
    }
  })
  const animations = src.animations || []
  const mixer = animations.length ? new THREE.AnimationMixer(root) : null
  const actions = {}
  if (mixer) {
    for (const clip of animations) actions[clip.name] = mixer.clipAction(clip)
  }
  return { root, mixer, actions, current: null }
}

function playClip(inst, name, fade = 0.18, once = false) {
  const next = inst.actions[name]
  if (!next || inst.current === next) return
  const prev = inst.current
  next.reset()
  next.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, once ? 1 : Infinity)
  next.clampWhenFinished = once
  next.enabled = true
  next.setEffectiveWeight(1)
  next.fadeIn(fade).play()
  if (prev) prev.fadeOut(fade)
  inst.current = next
}

/* =========================================================
   ARENA PROPS — KayKit Dungeon Remastered (CC0)
   ========================================================= */
const PROPS = {}
const PROP_FILES = ['wall', 'wall_corner', 'wall_broken', 'pillar', 'column', 'torch_lit',
  'barrel_large', 'crates_stacked', 'banner_red', 'banner_blue',
  'floor_tile_large', 'floor_tile_large_rocks', 'floor_dirt_large_rocky', 'floor_wood_large']

function loadProps() {
  return Promise.all(PROP_FILES.map((n) => new Promise((res) => {
    gltfLoader.load('./models/dungeon/' + n + '.glb', (g) => { PROPS[n] = g.scene; res(n) }, undefined, () => res(null))
  })))
}

function prop(name, x, y, z, rotY = 0, sc = 1) {
  const src = PROPS[name]
  if (!src) return null
  const o = src.clone(true)
  o.position.set(x, y, z)
  o.rotation.y = rotY
  o.scale.setScalar(sc)
  o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; m.material.roughness = 0.92; m.material.metalness = 0 } })
  boardGroup.add(o)
  return o
}

function decorateArena() {
  if (boardGroup.userData.decorated || !PROPS.wall) return
  boardGroup.userData.decorated = true
  const FZ = -HALF_Z, BZ = HALF_Z

  // far wall (backdrop) + side stubs + corners
  for (let i = -2; i <= 2; i++) prop('wall', i * 4, 0, FZ - 1.2)
  prop('wall_broken', -8, 0, FZ - 1.2)
  prop('wall_broken', 8, 0, FZ - 1.2)
  prop('wall_corner', -HALF_X - 0.6, 0, FZ - 1.0, Math.PI)
  prop('wall_corner', HALF_X + 0.6, 0, FZ - 1.0, -Math.PI / 2)
  for (const sx of [-1, 1]) for (let k = 0; k < 2; k++) prop('wall', sx * (HALF_X + 1.6), 0, FZ + 0.6 + k * 4, sx > 0 ? Math.PI / 2 : -Math.PI / 2)

  // stone floor under the lane tiles
  for (let i = -2; i <= 2; i++) {
    for (let j = 0; j < 2; j++) {
      prop('floor_tile_large', i * 4, -0.16, (j - 0.5) * 4, (Math.abs(i) % 2) * Math.PI / 2)
    }
  }

  // corner pillars framing the near side
  for (const sx of [-1, 1]) {
    prop('pillar', sx * (HALF_X + 1.2), 0, BZ + 1.3, 0, 0.95)
    prop('pillar', sx * (HALF_X + 1.2), 0, FZ - 0.2, 0, 0.95)
  }

  // banners hanging on the back wall (blue = player, red = enemy)
  prop('banner_blue', -5.4, 1.55, FZ - 0.55)
  prop('banner_red', 5.4, 1.55, FZ - 0.55)
  prop('banner_blue', -9.4, 1.55, FZ - 0.55, 0, 0.8)
  prop('banner_red', 9.4, 1.55, FZ - 0.55, 0, 0.8)

  // braziers / torches along both long edges
  for (const x of [-8.6, -5.16, -1.72, 1.72, 5.16, 8.6]) {
    for (const z of [FZ + 0.55, BZ - 0.45]) {
      prop('torch_lit', x, 0.4, z, 0, 1.0)
      const glow = new THREE.Mesh(new THREE.SphereGeometry(0.5, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0xffa94d, transparent: true, opacity: 0.13, depthWrite: false }))
      glow.position.set(x, 1.5, z)
      glow.userData.flame = true; glow.userData.seed = Math.random() * 6
      boardGroup.add(glow)
    }
  }
  const pl = new THREE.PointLight(0xffb366, 1.1, 16, 2); pl.position.set(-4, 3.2, FZ + 1.2); boardGroup.add(pl)
  const pr = new THREE.PointLight(0xffb366, 1.1, 16, 2); pr.position.set(4, 3.2, FZ + 1.2); boardGroup.add(pr)

  // clutter outside the play area
  prop('barrel_large', -9.6, 0, BZ + 1.0, 0.5)
  prop('barrel_large', 9.8, 0, BZ + 1.2, -0.4)
  prop('crates_stacked', 9.2, 0, BZ + 2.6, -0.3, 0.9)
  prop('crates_stacked', -9.9, 0, BZ + 2.6, 0.6, 0.8)
  prop('column', -HALF_X + 0.4, 0, FZ + 0.6, 0, 1.1)
  prop('column', HALF_X - 0.4, 0, FZ + 0.6, 0, 1.1)
}

/* unit type → model + clip set */
const UNIT_MODEL = {
  sword:  { key: 'knight',    walk: 'Walking_A', idle: 'Idle', attack: '1H_Melee_Attack_Slice_Diagonal' },
  shield: { key: 'knight',    walk: 'Walking_B', idle: 'Blocking', attack: 'Block_Attack' },
  archer: { key: 'rogue',     walk: 'Walking_A', idle: 'Idle', attack: '1H_Ranged_Shoot' },
  mage:   { key: 'mage',      walk: 'Walking_A', idle: 'Idle', attack: 'Spellcast_Shoot' },
  bomber: { key: 'hooded',    walk: 'Running_A', idle: 'Idle', attack: 'Throw' },
  prism:  { key: 'barbarian', walk: 'Walking_A', idle: '2H_Melee_Idle', attack: '2H_Melee_Attack_Chop' }
}
const HERO_MODEL = {
  // TripoSR Blaze is unrigged, so it uses the unit's positional motion only.
  blaze:  { key: 'blaze', scale: 0.90, walk: '', idle: '', attack: '' },
  volt:   { key: 'rogue',     walk: 'Running_A', idle: 'Idle', attack: 'Dualwield_Melee_Attack_Slash' },
  bruno:  { key: 'knight',    walk: 'Walking_A', idle: 'Blocking', attack: 'Block_Attack' }
}

/* =========================================================
   CHARACTERS (procedural fallback)
   ========================================================= */
function makeChibi(opt = {}) {
  const {
    bodyColor = 0x4dabf7, skin = 0xffd8bd, hair = 0x2b2140,
    scale = 0.62, hero = false, weapon = 'sword', team = 0, acc = 'none'
  } = opt

  const g = new THREE.Group()
  const bodyMat = toon(bodyColor)
  const skinMat = toon(skin)
  const darkMat = toon(0x241a3d)

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.42, 6, 14), bodyMat)
  body.position.y = 0.72; addOutline(body); g.add(body)

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 12), toon(0xfff3e0))
  belly.position.set(0, 0.66, 0.26); belly.scale.set(1, 1.15, 0.55); g.add(belly)

  // ---- head group (tilted up so the face reads from a high camera) ----
  const headG = new THREE.Group()
  headG.position.y = 1.02
  headG.rotation.x = -0.30
  g.add(headG)

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.58, 18, 18), skinMat)
  head.position.y = 0.42; addOutline(head, 1.07); headG.add(head)

  const hairMesh = new THREE.Mesh(new THREE.SphereGeometry(0.596, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.30), toon(hair))
  hairMesh.position.y = 0.44; hairMesh.rotation.x = -0.10; headG.add(hairMesh)

  const eyeWhite = new THREE.MeshBasicMaterial({ color: 0xffffff })
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x241a3d })
  for (const x of [-0.19, 0.19]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.135, 10, 10), eyeWhite)
    e.position.set(x, 0.48, 0.44); e.scale.set(1, 1.15, 0.55); headG.add(e)
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 8), pupilMat)
    p.position.set(x + (team === 0 ? 0.012 : -0.012), 0.47, 0.53); headG.add(p)
  }
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.025, 6, 12, Math.PI), darkMat)
  mouth.position.set(0, 0.28, 0.53); mouth.rotation.z = Math.PI; headG.add(mouth)

  for (const x of [-0.34, 0.34]) {
    const ch = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffb3c1, transparent: true, opacity: 0.75 }))
    ch.position.set(x, 0.34, 0.45); ch.scale.set(1, 0.8, 0.4); headG.add(ch)
  }

  // arms + gloved hands
  const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.34, 4, 8), bodyMat)
  armL.position.set(-0.5, 0.84, 0.02); armL.rotation.z = 0.55; addOutline(armL, 1.14); g.add(armL)
  const armR = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.34, 4, 8), bodyMat)
  armR.position.set(0.5, 0.84, 0.02); armR.rotation.z = -0.55; addOutline(armR, 1.14); g.add(armR)
  for (const x of [-0.66, 0.66]) {
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 10), toon(0xfff3e0))
    h.position.set(x, 0.63, 0.05); g.add(h)
  }

  for (const x of [-0.2, 0.2]) {
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 10), toon(0x241a3d))
    f.position.set(x, 0.13, 0.05); f.scale.set(1, 0.6, 1.3); g.add(f)
  }

  // accessory
  if (acc === 'crown') {
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.33, 0.22, 6),
      toon(team === 0 ? 0xffd93d : 0xff4d6d, { emissive: team === 0 ? 0x996f00 : 0x7a0a22, emissiveIntensity: 0.35 }))
    crown.position.y = 0.94; headG.add(crown)
    for (let i = 0; i < 3; i++) {
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.18, 4), toon(0xfff3bf))
      const a = (i / 3) * Math.PI * 2
      tip.position.set(Math.cos(a) * 0.26, 1.08, Math.sin(a) * 0.26); headG.add(tip)
    }
  } else if (acc === 'hat') {
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.64, 0.07, 16), toon(0x5f3dc4))
    brim.position.y = 0.84; headG.add(brim)
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.8, 14), toon(0x7048e8))
    cone.position.y = 1.22; cone.rotation.z = 0.12; addOutline(cone, 1.05); headG.add(cone)
  } else if (acc === 'horns') {
    for (const x of [-0.3, 0.3]) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.42, 7), toon(0xffe8d6))
      horn.position.set(x, 0.92, 0); horn.rotation.z = x > 0 ? -0.45 : 0.45; headG.add(horn)
    }
  } else if (acc === 'band') {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.07, 6, 20), toon(0xff4d6d))
    band.rotation.x = Math.PI / 2.05; band.position.y = 0.60; headG.add(band)
  }

  // weapon
  const weaponMesh = buildWeapon(weapon)
  if (weaponMesh) g.add(weaponMesh)

  g.scale.setScalar(scale)
  shadowify(g)
  g.userData = { body, head, headG, armL, armR, weaponMesh, phase: Math.random() * Math.PI * 2 }
  return g
}

function buildWeapon(weapon) {
  const w = new THREE.Group()
  if (weapon === 'sword') {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.82, 0.17), toon(0xd7dbee, { emissive: 0x223344, emissiveIntensity: 0.15 }))
    blade.position.y = 0.46; w.add(blade)
    const hilt = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.1), toon(0x8b5e3c)); hilt.position.y = 0.06; w.add(hilt)
    w.position.set(0.56, 0.7, 0.1); w.rotation.z = -0.3
  } else if (weapon === 'shield') {
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.08, 6), toon(0x4dabf7))
    sh.rotation.x = Math.PI / 2; sh.rotation.z = Math.PI / 6; w.add(sh)
    const boss = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), toon(0xffd93d)); boss.position.z = 0.06; w.add(boss)
    w.position.set(-0.52, 0.82, 0.3); w.rotation.y = 0.2
  } else if (weapon === 'staff') {
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.05, 6), toon(0x8b5e3c)); w.add(stick)
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 10),
      new THREE.MeshToonMaterial({ color: 0xd0bfff, gradientMap: gradTex, emissive: 0x7048e8, emissiveIntensity: 0.7 }))
    orb.position.y = 0.58; w.add(orb)
    w.position.set(0.58, 0.6, 0.08); w.rotation.z = -0.18
  } else if (weapon === 'bow') {
    const b = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.035, 6, 14, Math.PI * 1.15), toon(0x8b5e3c))
    w.add(b); w.position.set(-0.52, 0.85, 0.2); w.rotation.y = Math.PI / 2; w.rotation.z = 0.5
  } else if (weapon === 'bomb') {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.23, 10, 10), toon(0x2b2140)); w.add(b)
    const fuse = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.17, 5), toon(0x8b5e3c)); fuse.position.y = 0.22; w.add(fuse)
    const spark = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffa94d }))
    spark.position.y = 0.32; w.add(spark)
    w.userData.spark = spark
    w.position.set(0.5, 0.95, 0.3)
  } else return null
  return w
}

/* =========================================================
   UNITS
   ========================================================= */
const units = []
const projectiles = []
const floaters = []
const particles = []
let crystals = [null, null]

const WEAPON_OF = { sword: 'sword', shield: 'shield', archer: 'bow', mage: 'staff', bomber: 'bomb', prism: 'sword' }

function spawnUnit(team, type, c, l, star = 1, isHero = false, heroKey = 'blaze') {
  const def = isHero ? HERO[heroKey] : UNIT[type]
  const skin = isHero ? SAVE.heroes[heroKey].skin : null
  let bodyColor = isHero ? skin.body : def.color
  if (!isHero && team === 1) bodyColor = new THREE.Color(def.color).lerp(new THREE.Color(0xc2255c), 0.34).getHex()
  const cfg = isHero ? (HERO_MODEL[heroKey] || HERO_MODEL.blaze) : (UNIT_MODEL[type] || UNIT_MODEL.sword)
  const inst = instantiateModel(cfg.key, team)
  let mesh
  let mixer = null, anim = null
  let deathScale = 1
  if (inst) {
    mesh = new THREE.Group()
    mesh.userData = { phase: Math.random() * Math.PI * 2 }
    const s = isHero ? (cfg.scale ?? 0.62) : (def.big ? 0.56 : 0.50)
    inst.root.scale.setScalar(s)
    mesh.add(inst.root)
    mixer = inst.mixer
    anim = inst
    playClip(inst, cfg.idle || 'Idle', 0)
  } else {
    deathScale = isHero ? 1.52 : (def.big ? 1.30 : 1.02)
    mesh = makeChibi({
      bodyColor,
      hair: isHero ? skin.hair : (team === 0 ? 0x8a5a3b : 0x6b2242),
      acc: isHero ? skin.acc : (type === 'mage' ? 'hat' : 'none'),
      scale: deathScale,
      weapon: WEAPON_OF[type] || 'sword',
      team, hero: isHero
    })
  }

  const starMul = 1 + 0.34 * (star - 1)
  let hp = def.hp, dmg = def.dmg, spd = def.spd, range = def.range, atk = def.atk, crit = 0.1
  if (isHero) {
    const st = heroStats(heroKey)
    hp = st.hp; dmg = st.dmg; spd = st.spd; range = st.range; atk = st.atk; crit = st.crit
  }
  const unit = {
    team, type: isHero ? 'hero' : type, isHero, heroKey,
    mesh, star, mixer, anim, cfg, deathScale, animState: 'idle', atkAnimT: 0,
    maxHp: Math.round(hp * starMul), hp: Math.round(hp * starMul),
    dmg: Math.round(dmg * starMul), spd, range, atk, crit,
    armor: (def.armor || 0) + (star - 1) * 2,
    atkTimer: rand(0, 0.35), aoe: def.aoe || 0, suicide: !!def.suicide,
    cell: { c, l }, alive: true, flash: 0, moving: false, buff: 1,
    slowT: 0, burnT: 0, lungeT: 0
  }
  const ringMesh = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.44, 20),
    new THREE.MeshBasicMaterial({ color: team === 0 ? 0x63e6be : 0xff6b8a, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false }))
  ringMesh.rotation.x = -Math.PI / 2; ringMesh.position.y = 0.09
  mesh.add(ringMesh)

  mesh.position.set(cellX(team, c), 0, laneZ(l))
  mesh.rotation.y = team === 0 ? Math.PI / 2 : -Math.PI / 2
  mesh.userData.unit = unit
  scene.add(mesh)
  units.push(unit)
  unit.bar = makeBar(unit)
  unit.baseY = 0
  return unit
}

function makeBar(unit) {
  const el = document.createElement('div')
  el.className = 'ubar ' + (unit.team === 0 ? 'p' : 'e')
  el.innerHTML = '<i></i><b></b>'
  $('bars').appendChild(el)
  return { el, group: { visible: true }, fill: el.querySelector('i'), txt: el.querySelector('b') }
}

const _v = new THREE.Vector3()
function updateBars() {
  for (const u of units) {
    if (!u.bar) continue
    const el = u.bar.el
    const show = u.alive && u.mesh.visible && (u.hp < u.maxHp - 0.01 || G.phase === 'resolve')
    el.style.display = show ? 'block' : 'none'
    if (!show) continue
    _v.copy(u.mesh.position)
    _v.y += u.isHero ? 3.95 : u.type === 'prism' ? 3.65 : 3.25
    _v.project(camera)
    const cr = canvas.getBoundingClientRect()
    const x = cr.left + (_v.x * 0.5 + 0.5) * cr.width
    const y = cr.top + (-_v.y * 0.5 + 0.5) * cr.height
    el.style.transform = 'translate(-50%,-50%) translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'
    const pct = clamp(u.hp / u.maxHp, 0, 1)
    u.bar.fill.style.width = (pct * 100).toFixed(1) + '%'
    u.bar.txt.textContent = String(Math.max(0, Math.ceil(u.hp)))
  }
}

/* ---------- effects ---------- */
const shake = { t: 0, mag: 0 }
function addShake(mag = 0.12, t = 0.18) { shake.mag = Math.max(shake.mag, mag); shake.t = Math.max(shake.t, t) }

const textCache = {}
function makeTextSprite(text, color, size) {
  const k = text + color + size
  if (textCache[k]) return textCache[k].clone()
  const c = document.createElement('canvas'); c.width = 128; c.height = 96
  const g = c.getContext('2d')
  g.font = 'bold 62px system-ui, sans-serif'
  g.textAlign = 'center'; g.textBaseline = 'middle'
  g.lineWidth = 9; g.strokeStyle = '#1a0f2e'; g.strokeText(text, 64, 48)
  g.fillStyle = color; g.fillText(text, 64, 48)
  const tex = new THREE.CanvasTexture(c)
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false })
  const sp = new THREE.Sprite(mat)
  sp.scale.set(0.9 * size, 0.68 * size, 1)
  textCache[k] = sp
  return sp.clone()
}
function popText(pos, text, color = '#fff', size = 1) {
  const sp = makeTextSprite(String(text), color, size)
  sp.position.copy(pos).add(new THREE.Vector3(rand(-0.42, 0.42), 2.0 + rand(0, 0.35), rand(-0.3, 0.3)))
  sp.userData = { life: 0.9, vy: 1.5 }
  scene.add(sp); floaters.push(sp)
}
function burst(pos, color, count = 10, power = 3) {
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), new THREE.MeshBasicMaterial({ color }))
    m.position.copy(pos).add(new THREE.Vector3(rand(-0.2, 0.2), rand(0.3, 1.1), rand(-0.2, 0.2)))
    m.userData.v = new THREE.Vector3(rand(-1, 1) * power, rand(1, 2.4) * power * 0.5, rand(-1, 1) * power)
    m.userData.life = rand(0.4, 0.8)
    scene.add(m); particles.push(m)
  }
}
function ring(pos, color) {
  const r = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.42, 22),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false }))
  r.rotation.x = -Math.PI / 2; r.position.set(pos.x, 0.14, pos.z)
  r.userData = { life: 0.5, grow: 3.2 }
  scene.add(r); particles.push(r)
}
function spawnProjectile(from, to, color, onHit, speed = 11) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), new THREE.MeshBasicMaterial({ color }))
  m.position.copy(from)
  const trail = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.35, depthWrite: false }))
  m.add(trail)
  scene.add(m)
  projectiles.push({ mesh: m, from: from.clone(), to: to.clone(), t: 0, speed, onHit, color })
}

/* =========================================================
   CAMERA
   ========================================================= */
const _q = new URLSearchParams(location.search)
const CAM_DIR = new THREE.Vector3(0, 1.0, Number(_q.get('pitch') || 0.84)).normalize()
let camZoom = 1
const camTarget = new THREE.Vector3(0, 0.15, 0)
const camDesired = new THREE.Vector3()

function stageSize() {
  const el = $('stage')
  const r = el ? el.getBoundingClientRect() : { width: innerWidth, height: innerHeight }
  return { w: Math.max(120, r.width), h: Math.max(120, r.height) }
}

function safeArea() {
  const st = stageSize()
  const th = $('hud').offsetHeight || 44
  const bh = $('bottom').offsetHeight || 96
  const safeH = Math.max(90, st.h - th - bh)
  return { w: st.w, h: st.h, th, bh, safeH, safeCY: th + safeH / 2 }
}

function applyShift(s) {
  const ndcTarget = 1 - (2 * s.safeCY) / s.h
  camera.projectionMatrix.elements[9] = -ndcTarget
}

/* project the arena's corners and solve for the distance that frames it */
const FIT_POINTS = [
  [-HALF_X, 0.1, -HALF_Z], [HALF_X, 0.1, -HALF_Z], [-HALF_X, 0.1, HALF_Z], [HALF_X, 0.1, HALF_Z],
  [0, 0.1, HALF_Z], [0, 0.1, -HALF_Z],
  [-CRYSTAL_X, 3.4, 0], [CRYSTAL_X, 3.4, 0], [0, 3.2, 0]
].map((p) => new THREE.Vector3(p[0], p[1], p[2]))

function computeCameraFit(zoom = 1) {
  const s = safeArea()
  camera.aspect = s.w / s.h
  const limY = (s.safeH / s.h) / zoom
  const limX = 1 / zoom
  const v = new THREE.Vector3()
  let dist = 14
  for (let it = 0; it < 9; it++) {
    camera.position.copy(CAM_DIR).multiplyScalar(dist)
    camera.lookAt(camTarget)
    camera.updateProjectionMatrix()
    applyShift(s)
    let mx = 0, my = 0
    for (const p of FIT_POINTS) {
      v.copy(p).project(camera)
      mx = Math.max(mx, Math.abs(v.x)); my = Math.max(my, Math.abs(v.y))
    }
    const k = Math.max(mx / (limX * 0.95), my / (limY * 0.95))
    if (Math.abs(k - 1) < 0.01) break
    dist *= k
  }
  camDesired.copy(CAM_DIR).multiplyScalar(dist)
  return { s, dist }
}

function fitCamera() {
  const { s } = computeCameraFit(camZoom)
  camera.position.copy(camDesired)
  camera.lookAt(camTarget)
  camera.updateProjectionMatrix()
  applyShift(s)
}

let camKey = ''
function updateCamera(dt) {
  const st0 = stageSize()
  const key = camZoom + '|' + Math.round(st0.w) + 'x' + Math.round(st0.h) + '|' + ($('hud').offsetHeight) + '|' + ($('bottom').offsetHeight)
  if (key !== camKey) {
    camKey = key
    const { s } = computeCameraFit(camZoom)
    camera.position.copy(camDesired)
    camera.lookAt(camTarget)
    camera.updateProjectionMatrix()
    applyShift(s)
    return
  }
  const s = safeArea()
  const k = 1 - Math.pow(0.0008, dt)
  camera.position.lerp(camDesired, k)
  if (shake.t > 0) {
    camera.position.x += rand(-1, 1) * shake.mag
    camera.position.y += rand(-1, 1) * shake.mag
  }
  camera.lookAt(camTarget)
  if (camera.aspect !== s.w / s.h) {
    camera.aspect = s.w / s.h
    camera.updateProjectionMatrix()
  }
  applyShift(s)
}

/* =========================================================
   GAME STATE
   ========================================================= */
const G = {
  phase: 'menu', round: 1, rounds: ROUNDS,
  pCrystal: CRYSTAL_HP, eCrystal: CRYSTAL_HP,
  bench: [], placed: [], enemyPlaced: [],
  spins: 4, nudges: 2, spells: { heal: 1, thunder: 1, freeze: 1 },
  coins: 0, dmgBuff: 1, eDmgBuff: 1,
  timer: 0, combatTime: 0, playerHero: 'blaze', enemyHero: 'volt',
  selected: -1, result: null, riskOpen: false
}
window.__G = G

let grid = genGrid()
let paidWin = new Set()
let spinning = false
let selectedCol = null

/* =========================================================
   SLOT UI
   ========================================================= */
const SVG = {
  sword: '<svg viewBox="0 0 24 24"><path d="M4.5 3.5l2 .6 11 11-2.2 2.2-11-11z" fill="#e9ecef" stroke="#2b2140" stroke-width="1.4" stroke-linejoin="round"/><path d="M6 15.5l2.5 2.5-3 3-2.5-2.5z" fill="#8b5e3c" stroke="#2b2140" stroke-width="1.3"/></svg>',
  shield: '<svg viewBox="0 0 24 24"><path d="M12 2.5l7.5 2.8v6.2c0 4.6-3.1 8.4-7.5 9.8-4.4-1.4-7.5-5.2-7.5-9.8V5.3z" fill="#4dabf7" stroke="#12314f" stroke-width="1.5"/><path d="M12 6.5l4 1.6v3.6c0 2.6-1.7 4.9-4 5.8-2.3-.9-4-3.2-4-5.8V8.1z" fill="#a5d8ff"/></svg>',
  bow: '<svg viewBox="0 0 24 24"><path d="M6 3c6 2 9 6 9 9s-3 7-9 9" fill="none" stroke="#8b5e3c" stroke-width="2.4" stroke-linecap="round"/><path d="M6 3v18" stroke="#adb5bd" stroke-width="1.1"/><path d="M7 12h13" stroke="#495057" stroke-width="1.6"/><path d="M20 12l-3.2-1.8v3.6z" fill="#495057"/></svg>',
  orb: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7.5" fill="#b197fc" stroke="#4b2f8f" stroke-width="1.5"/><circle cx="9.6" cy="9.4" r="2.2" fill="#e5dbff" opacity=".85"/></svg>',
  skull: '<svg viewBox="0 0 24 24"><path d="M12 2.6c4.6 0 8 3.2 8 7.6 0 2.7-1.4 4.6-3.2 5.8v3.2c0 1-.8 1.8-1.8 1.8h-6c-1 0-1.8-.8-1.8-1.8v-3.2C5.4 14.8 4 12.9 4 10.2c0-4.4 3.4-7.6 8-7.6z" fill="#f1f3f5" stroke="#2b2140" stroke-width="1.4"/><circle cx="9" cy="10" r="2" fill="#2b2140"/><circle cx="15" cy="10" r="2" fill="#2b2140"/></svg>',
  prism: '<svg viewBox="0 0 24 24"><path d="M12 2l9 10-9 10-9-10z" fill="#66d9e8" stroke="#0b4f5a" stroke-width="1.4"/><path d="M12 2v20" stroke="#0b4f5a" stroke-width="1" opacity=".5"/></svg>',
  coin: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="#ffd43b" stroke="#a07400" stroke-width="1.6"/><circle cx="12" cy="12" r="5.6" fill="none" stroke="#f7b500" stroke-width="1.4"/><path d="M12 8.6v6.8M9.6 10h3.4a1.7 1.7 0 010 3.4H9.6" fill="none" stroke="#a07400" stroke-width="1.3"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5-5.9-3.2-5.9 3.2 1.2-6.5L2.5 9.5l6.6-.9z" fill="#ffe066" stroke="#a17f00" stroke-width="1.3"/></svg>',
  potion: '<svg viewBox="0 0 24 24"><path d="M10 2.5h4v3.2l3.2 6.2c1.3 2.5-.5 5.6-3.4 5.6H10c-2.9 0-4.7-3.1-3.4-5.6L10 5.7z" fill="#63e6be" stroke="#0b6b50" stroke-width="1.4"/><circle cx="12" cy="14.4" r="1.5" fill="#fff" opacity=".7"/></svg>',
  joker: '<svg viewBox="0 0 24 24"><rect x="2.6" y="4.4" width="12.8" height="16" rx="2.4" fill="#fff" stroke="#2b2140" stroke-width="1.4" transform="rotate(-9 9 12)"/><path d="M17 8l2 4 2-4" fill="#ff8fab"/><text x="8.4" y="16.6" font-size="10" font-weight="bold" fill="#e64980">J</text></svg>',
  crown: '<svg viewBox="0 0 24 24"><path d="M3 7.5l4 3.5 5-6 5 6 4-3.5-2 10.5H5z" fill="#ffd43b" stroke="#8a6100" stroke-width="1.4" stroke-linejoin="round"/><circle cx="7" cy="19" r="1.3" fill="#ff6b81"/><circle cx="17" cy="19" r="1.3" fill="#63e6be"/></svg>'
}
const iconSvg = (name) => SVG[name] || ''

function buildReelDOM() {
  const wrap = $('reels')
  wrap.innerHTML = ''
  for (let r = 0; r < 3; r++) {
    for (let row = 0; row < 3; row++) {
      const el = document.createElement('div')
      el.className = 'cell'
      el.dataset.col = r; el.dataset.row = row
      el.innerHTML = iconSvg(SYMBOLS[grid[r * 3 + row]].icon)
      wrap.appendChild(el)
    }
  }
}

function renderReels(winCells = new Set(), paid = new Set()) {
  const cells = $('reels').children
  for (let i = 0; i < cells.length; i++) {
    const el = cells[i]
    const sym = SYMBOLS[grid[i]]
    el.innerHTML = iconSvg(sym.icon)
    el.classList.toggle('win', winCells.has(i))
    el.classList.toggle('paid', winCells.has(i) && paid.has(i))
  }
}

/* =========================================================
   HUD / HAND
   ========================================================= */
function updateHUD() {
  const pPct = clamp(G.pCrystal / CRYSTAL_HP, 0, 1) * 100
  const ePct = clamp(G.eCrystal / CRYSTAL_HP, 0, 1) * 100
  $('pBar').style.width = pPct + '%'
  $('eBar').style.width = ePct + '%'
  $('pCry').textContent = fa(Math.round(pPct)) + '٪'
  $('eCry').textContent = fa(Math.round(ePct)) + '٪'
  $('roundChip').textContent = fa(G.round) + '/' + fa(G.rounds)
  const pt = $('phaseTag')
  if (pt) pt.textContent = G.phase === 'plan' ? 'چیدمان' : G.phase === 'resolve' ? 'نبرد…' : G.phase === 'roundEnd' ? 'ارتقا' : ''
  const cc = $('coinsChip'); if (cc) cc.textContent = fa(G.coins)
  const sc = $('spinsChip'); if (sc) sc.textContent = fa(G.spins)
  const nc = $('nudgesChip'); if (nc) nc.textContent = fa(G.nudges)
  const sp = $('spellChip'); if (sp) sp.textContent = fa(G.spells.heal + G.spells.thunder + G.spells.freeze)

  $('spinCnt').textContent = fa(G.spins)
  $('nudgeCnt').textContent = fa(G.nudges)
  $('spinBtn').disabled = G.phase !== 'plan' || spinning
  $('nudgeBtn').disabled = G.phase !== 'plan' || spinning || G.nudges <= 0
  $('riskBtn').disabled = G.phase !== 'plan' || spinning || !G.riskOpen
  $('riskBtn').style.opacity = G.riskOpen ? 1 : 0.4
  const hero = HERO[G.playerHero]
  $('pAva').textContent = hero.emoji
  $('pName').textContent = hero.name
  for (const k of Object.keys(G.spells)) {
    const el = document.querySelector(`[data-spell="${k}"]`)
    if (el) el.classList.toggle('off', G.spells[k] <= 0)
  }
}

let bannerTimer = null
function banner(title, sub = '', ms = 1300) {
  const el = $('banner')
  el.querySelector('b').textContent = title
  el.querySelector('span').textContent = sub
  el.classList.add('on')
  clearTimeout(bannerTimer)
  bannerTimer = setTimeout(() => el.classList.remove('on'), ms)
}
const setPhaseTag = (t) => { $('phaseTag').textContent = t }

function renderBench() {
  const el = $('bench')
  if (!G.bench.length) {
    el.innerHTML = '<span class="empty">هنوز سربازی نداری — اسپین بزن</span>'
    return
  }
  el.innerHTML = G.bench.map((b, i) => {
    const u = UNIT[b.type]
    const icon = Object.values(SYMBOLS).find((s) => s.unit === b.type && s.kind === 'unit')
    return `<div class="chipCard ${G.selected === i ? 'sel' : ''}" data-bench="${i}">
      ${b.star > 1 ? `<span class="st">${'★'.repeat(b.star)}</span>` : ''}
      ${icon ? iconSvg(icon.icon) : ''}
      <span style="font-size:8px;line-height:1;opacity:.85">${u.name}</span>
    </div>`
  }).join('')
  el.scrollLeft = 0
}

/* =========================================================
   SPIN & REWARDS
   ========================================================= */
function doSpin() {
  if (G.phase !== 'plan' || spinning) return
  if (G.spins <= 0 && G.coins < 40) { banner('اسپین تمام شد', '۴۰ سکه لازم است', 1100); return }
  if (G.spins > 0) G.spins--
  else { G.coins -= 40; }
  spinning = true
  G.riskOpen = false
  paidWin = new Set()
  sfx.spin()
  updateHUD()
  $('reels').classList.add('spinning')
  const final = genGrid()
  let ticks = 0
  const iv = setInterval(() => {
    for (let i = 0; i < 9; i++) grid[i] = Object.keys(SYMBOLS)[Math.floor(Math.random() * Object.keys(SYMBOLS).length)]
    renderReels()
    if (++ticks >= 10) {
      clearInterval(iv)
      grid = final
      spinning = false
      $('reels').classList.remove('spinning')
      settle()
    }
  }, 55)
}

function settle() {
  const { wins, pairs, winCells, scatter } = evalGrid(grid)
  renderReels(winCells)
  if (!wins.length) { banner('بدون خط', 'شانس بعدی', 900); updateHUD(); return }
  sfx.land()

  const before = G.bench.length
  const gained = []
  const unitCount = {}
  for (const w of wins) {
    const def = SYMBOLS[w.sym]
    if (w.sym === 'joker' || def.kind === 'unit') {
      const type = w.sym === 'joker' ? 'prism' : def.unit
      unitCount[type] = (unitCount[type] || 0) + 1
    } else if (def.kind === 'coin') {
      G.coins += 18; gained.push({ coin: 18 })
    } else if (def.kind === 'buff') {
      G.dmgBuff += 0.06; gained.push({ text: 'دمیج +' })
    } else if (def.kind === 'energy') {
      G.spins += 1; gained.push({ text: '+اسپین' })
    }
  }
  for (const type of Object.keys(unitCount)) {
    const n = unitCount[type]
    const star = Math.min(3, n)
    if (G.bench.length < MAX_BENCH) { G.bench.push({ type, star }); gained.push({ type, star }) }
  }
  if (pairs.length) { const c = pairs.length * 4; G.coins += c; gained.push({ coin: c }) }
  if (scatter.coinBonus) { G.coins += scatter.coinBonus; gained.push({ coin: scatter.coinBonus }) }
  if (scatter.jackpot) {
    if (G.bench.length < MAX_BENCH) G.bench.push({ type: 'prism', star: 3 })
    banner('JACKPOT!', '۴ جوکر — پریزم ★۳', 1900)
    sfx.jackpot(); addShake(0.3, 0.5)
  } else if (wins.length >= 3) {
    banner('خط بزرگ!', fa(wins.length) + ' خط برد', 1300); sfx.jackpot()
  } else {
    const names = [...new Set(gained.filter((g) => g.type).map((g) => UNIT[g.type].name))].join(' + ')
    const coin = gained.reduce((a, g) => a + (g.coin || 0), 0)
    banner('خط!', names || (coin ? '+' + fa(coin) + ' سکه' : 'پاداش گرفتی'), 1200)
  }
  G.lastGain = { from: before, items: gained }
  G.riskOpen = true
  renderBench(); updateHUD()
}

function nudge() {
  if (G.phase !== 'plan' || G.nudges <= 0 || spinning) return
  const col = selectedCol == null ? Math.floor(Math.random() * 3) : selectedCol
  const a = grid[col * 3], b = grid[col * 3 + 1], c = grid[col * 3 + 2]
  grid[col * 3] = c; grid[col * 3 + 1] = a; grid[col * 3 + 2] = b
  G.nudges--
  selectedCol = null
  document.querySelectorAll('.cell').forEach((el) => { el.style.outline = 'none' })
  renderReels()
  sfx.land()
  setTimeout(() => {
    const { wins, winCells, scatter } = evalGrid(grid)
    renderReels(winCells)
    if (wins.length) settle()
    else { updateHUD(); banner('بدون خط', '', 700) }
    void scatter
  }, 200)
  updateHUD()
}

function risk() {
  if (!G.riskOpen || spinning) return
  G.riskOpen = false
  const g = G.lastGain
  if (!g) { updateHUD(); return }
  const win = Math.random() < 0.55
  if (win) {
    for (const it of g.items) {
      if (it.type && G.bench.length < MAX_BENCH) G.bench.push({ ...it })
      if (it.coin) G.coins += it.coin
    }
    banner('RISK برنده!', 'جایزه دو برابر شد', 1400)
    sfx.jackpot(); addShake(0.16, 0.25)
  } else {
    G.bench.length = Math.min(G.bench.length, g.from)
    for (const it of g.items) if (it.coin) G.coins -= it.coin
    G.bench.length = Math.max(0, G.bench.length)
    banner('RISK باخت', 'جایزه سوخت!', 1200)
    beep(150, 0.25, 'sawtooth', 0.05)
  }
  G.lastGain = null
  renderBench(); updateHUD()
}

/* =========================================================
   PLACEMENT
   ========================================================= */
function selectBench(i) {
  G.selected = G.selected === i ? -1 : i
  renderBench()
}

function placeAt(c, l) {
  if (G.phase !== 'plan') return
  const occupied = G.placed.find((p) => p.team === 0 && p.c === c && p.l === l)
  if (G.selected < 0) {
    if (occupied && occupied.type !== 'hero') {
      const u = units.find((x) => x.team === 0 && x.cell.c === c && x.cell.l === l && !x.isHero)
      if (u) { removeUnit(u); G.placed = G.placed.filter((p) => p !== occupied); G.bench.push({ type: occupied.type, star: occupied.star }); renderBench(); sfx.land() }
    }
    return
  }
  if (occupied) return
  const item = G.bench.splice(G.selected, 1)[0]
  G.selected = -1
  G.placed.push({ team: 0, c, l, type: item.type, star: item.star })
  spawnUnit(0, item.type, c, l, item.star)
  ring(new THREE.Vector3(cellX(0, c), 0, laneZ(l)), 0x63e6be)
  renderBench(); sfx.land()
}

function removeUnit(u) {
  scene.remove(u.mesh)
  if (u.bar && u.bar.el) u.bar.el.remove()
  const i = units.indexOf(u)
  if (i >= 0) units.splice(i, 1)
}

/* =========================================================
   SPELLS
   ========================================================= */
function castSpell(kind) {
  if (G.spells[kind] <= 0) return
  if (G.phase !== 'plan' && G.phase !== 'resolve') return
  G.spells[kind] = 0
  if (kind === 'heal') {
    for (const u of units) if (u.team === 0 && u.alive) {
      const amt = Math.round(u.maxHp * 0.35)
      u.hp = Math.min(u.maxHp, u.hp + amt)
      popText(u.mesh.position, '+' + amt, '#63e6be', 0.8)
      ring(u.mesh.position, 0x63e6be)
    }
    banner('درمان', 'سربازها جان گرفتند', 1100)
  } else if (kind === 'thunder') {
    addShake(0.3, 0.45); sfx.boom()
    for (const u of units) if (u.team === 1 && u.alive) {
      damageUnit(u, 26, null); burst(u.mesh.position, 0x74c0fc, 8, 3)
    }
    banner('صاعقه', 'به همه‌ی دشمنان ۲۶ آسیب', 1100)
  } else if (kind === 'freeze') {
    for (const u of units) if (u.team === 1 && u.alive) { u.slowT = 6; popText(u.mesh.position, '❄', '#74c0fc', 0.8) }
    banner('انجماد', 'دشمنان کند شدند', 1100)
  }
  sfx.spell()
  for (const u of units) {
    if (u.team !== 0 || !u.alive) continue
    if (u.anim && u.anim.actions['Spellcast_Raise']) {
      playClip(u.anim, 'Spellcast_Raise', 0.08, true)
      u.animState = 'attack'
      u.atkAnimT = 0.75
    }
  }
  sfx.land(); updateHUD()
}

/* =========================================================
   ROUND FLOW
   ========================================================= */
function startMatch() {
  G.round = 1; G.pCrystal = CRYSTAL_HP; G.eCrystal = CRYSTAL_HP
  G.coins = 0; G.dmgBuff = 1; G.eDmgBuff = 1
  G.spells = { heal: 1, thunder: 1, freeze: 1 }
  G.playerHero = SAVE.heroId
  G.enemyHero = pick(Object.keys(HERO).filter((k) => k !== G.playerHero))
  $('battle').classList.add('on')
  $('eAva').textContent = '👹'
  $('eName').textContent = 'حریف'
  startPlanning()
  // The battle container was hidden at boot, so resize the renderer after revealing it.
  onResize()
}

function startPlanning() {
  G.phase = 'plan'
  G.timer = PLAN_TIME
  G.spins = 4; G.nudges = 2
  G.bench = []; G.selected = -1; G.riskOpen = false; G.lastGain = null
  G.placed = G.placed.filter((p) => p.team === 1)
  for (const u of [...units]) if (u.team === 0) removeUnit(u)
  G.placed = G.placed.filter((p) => p.team === 1)

  grid = genGrid(); paidWin = new Set()
  buildReelDOM()
  renderBench()
  G.placed.push({ team: 0, c: 2, l: 2, type: 'hero', star: 1 })
  spawnUnit(0, 'hero', 2, 2, 1, true, G.playerHero)
  botPlan()
  updateHUD(); renderBench()
  $('readyBtn').classList.remove('hide')
  $('bottom').classList.remove('dim')
  setPhaseTag('چیدمان — اسپین بزن')
  banner('راند ' + fa(G.round), 'اسپین بزن و سربازها را بچین', 1500)
  camZoom = 1
  fitCamera()
}

function botPlan() {
  for (const u of [...units]) if (u.team === 1) removeUnit(u)
  G.placed = G.placed.filter((p) => p.team === 0)
  const difficulty = [0.55, 0.8, 1.0][G.round - 1] || 1
  const count = Math.round(2 + difficulty * 3)
  G.placed.push({ team: 1, c: 0, l: 2, type: 'hero', star: 1 })
  const eh = spawnUnit(1, 'hero', 0, 2, 1, true, G.enemyHero)
  eh.mesh.visible = false

  const cells = []
  for (let c = 0; c < COLS; c++) for (let l = 0; l < LANES; l++) {
    if (c === 0 && l === 2) continue
    cells.push({ c, l })
  }
  // enemy prefers the front half
  cells.sort((a, b) => (b.c - a.c) + rand(-1.4, 1.4))
  const types = ['sword', 'shield', 'archer', 'mage', 'bomber', 'prism']
  for (let i = 0; i < count && i < cells.length; i++) {
    const cell = cells[i]
    const t = pick(types)
    const star = Math.random() < 0.22 * difficulty ? 2 : 1
    G.placed.push({ team: 1, c: cell.c, l: cell.l, type: t, star })
    const u = spawnUnit(1, t, cell.c, cell.l, star)
    u.mesh.visible = false
  }
}

function autoPlaceBench() {
  const free = []
  for (let c = 0; c < COLS; c++) for (let l = 0; l < LANES; l++) {
    if (!G.placed.some((p) => p.team === 0 && p.c === c && p.l === l)) free.push({ c, l })
  }
  free.sort((a, b) => (b.c - a.c) + rand(-1, 1))
  while (G.bench.length && free.length) {
    const cell = free.pop()
    const item = G.bench.shift()
    G.placed.push({ team: 0, c: cell.c, l: cell.l, type: item.type, star: item.star })
    spawnUnit(0, item.type, cell.c, cell.l, item.star)
  }
  G.bench = []; G.selected = -1
}

function ready() {
  if (G.phase !== 'plan') return
  autoPlaceBench()
  renderBench()
  G.phase = 'resolve'
  G.riskOpen = false
  $('readyBtn').classList.add('hide')
  $('bottom').classList.add('dim')
  setPhaseTag('نبرد!')
  for (const u of units) {
    if (u.team === 1) u.mesh.visible = true
    u.buff = u.team === 0 ? G.dmgBuff : G.eDmgBuff
  }
  banner('نبرد!', 'راند ' + fa(G.round), 1100)
  addShake(0.18, 0.3)
  G.combatTime = COMBAT_TIME
  camZoom = 1.05
  updateHUD()
}

function endRound() {
  G.phase = 'roundEnd'
  if (G.pCrystal <= 0 || G.eCrystal <= 0 || G.round >= G.rounds) { finishMatch(); return }
  G.round++
  showUpgrades()
}

const MID_UPGRADES = [
  { ic: '⚡', name: 'اسپین اضافه', desc: 'هر راند ۴ اسپین', apply: () => { G.spins += 1; G.extraSpin = true } },
  { ic: '⚔️', name: 'تیزی سلاح', desc: 'همه‌ی سربازها +۱۵٪ دمیج', apply: () => { G.dmgBuff += 0.15 } },
  { ic: '💎', name: 'کریستال مقاوم', desc: 'کریستال تو +۳۵ جان', apply: () => { G.pCrystal = Math.min(CRYSTAL_HP + 60, G.pCrystal + 35) } },
  { ic: '🃏', name: 'شانس بیشتر', desc: '+۲ ناج', apply: () => { G.nudges += 2 } },
  { ic: '🪙', name: 'کیسه سکه', desc: '+۶۰ سکه', apply: () => { G.coins += 60 } },
  { ic: '🩸', name: 'زخم کاری', desc: 'آسیب به کریستال +۲۰٪', apply: () => { G.crystalDmg = (G.crystalDmg || 1) * 1.2 } },
  { ic: '🔮', name: 'طلسم تازه', desc: 'همه‌ی طلسم‌ها پر می‌شوند', apply: () => { G.spells = { heal: 1, thunder: 1, freeze: 1 } } }
]

function showUpgrades() {
  const cards = [...MID_UPGRADES].sort(() => Math.random() - 0.5).slice(0, 3)
  $('upSub').textContent = 'راند ' + fa(G.round) + ' — یک کارت انتخاب کن'
  $('upCards').innerHTML = cards.map((c, i) =>
    `<div class="upCard" data-up="${i}"><div class="ic2">${c.ic}</div><b>${c.name}</b><span>${c.desc}</span></div>`).join('')
  $('upCards').querySelectorAll('.upCard').forEach((el) => {
    el.onclick = () => {
      cards[Number(el.dataset.up)].apply()
      $('upScreen').classList.remove('on')
      startPlanning()
    }
  })
  setTimeout(() => $('upScreen').classList.add('on'), 500)
}

function finishMatch() {
  G.phase = 'over'
  const draw = G.pCrystal === G.eCrystal
  const win = !draw && (G.eCrystal <= 0 || G.pCrystal > G.eCrystal)
  const rp = draw ? 6 : win ? 25 + Math.min(10, Math.round(Math.abs(G.pCrystal - G.eCrystal) / 25)) : -12
  const coins = win ? 60 : draw ? 30 : 18
  SAVE.rp = Math.max(0, SAVE.rp + rp)
  SAVE.coins += coins
  SAVE.games++
  if (win) SAVE.wins++
  SAVE.xp += win ? 70 : 30
  while (SAVE.xp >= SAVE.level * 100) { SAVE.xp -= SAVE.level * 100; SAVE.level++ }
  saveGame()
  $('battle').classList.remove('on')
  $('resEmoji').textContent = draw ? '🤝' : win ? '🏆' : '💀'
  $('resTitle').textContent = draw ? 'مساوی' : win ? 'پیروزی!' : 'شکست'
  $('resSub').textContent = `${win ? '+' : ''}${fa(rp)} RP · 🪙 ${fa(coins)} سکه · کریستال تو ${fa(Math.round(G.pCrystal))} از ${fa(Math.round(G.eCrystal))}`
  $('resList').innerHTML = `
    <div class="resRow ${win ? 'win' : ''}"><span>${HERO[G.playerHero].emoji} ${HERO[G.playerHero].name}</span><span>${fa(Math.round(G.pCrystal))} از ${fa(CRYSTAL_HP)}</span></div>
    <div class="resRow"><span>👹 حریف</span><span>${fa(Math.round(G.eCrystal))} از ${fa(CRYSTAL_HP)}</span></div>
    <div class="resRow"><span>⭐ لول</span><span>${fa(SAVE.level)}</span></div>
    <div class="resRow"><span>🏅 RP</span><span>${fa(SAVE.rp)}</span></div>`
  $('resultScreen').classList.add('on')
  if (win) { sfx.win(); confetti() } else beep(160, 0.3, 'sawtooth', 0.05)
  renderHome()
}

function confetti() {
  const colors = [0xffd93d, 0xff5a8a, 0x4ecdc4, 0xa78bfa]
  for (let i = 0; i < 50; i++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.14), new THREE.MeshBasicMaterial({ color: pick(colors) }))
    m.position.set(rand(-7, 7), rand(6, 12), rand(-3, 3))
    m.userData.v = new THREE.Vector3(rand(-1.5, 1.5), rand(-1, 1), rand(-1.5, 1.5))
    m.userData.life = rand(1.8, 3)
    scene.add(m); particles.push(m)
  }
}

/* =========================================================
   COMBAT
   ========================================================= */
const crystalPos = (team) => new THREE.Vector3(team === 0 ? -CRYSTAL_X : CRYSTAL_X, 0.8, 0)

function nearestEnemy(u) {
  let best = null, bd = 1e9, bScore = 1e9
  for (const o of units) {
    if (!o.alive || o.team === u.team) continue
    const dx = o.mesh.position.x - u.mesh.position.x
    const dz = o.mesh.position.z - u.mesh.position.z
    const d = Math.hypot(dx, dz)
    // lateral distance costs more, so units keep their lane
    const score = d + Math.abs(dz) * 2.2
    if (score < bScore) { bScore = score; bd = d; best = o }
  }
  return { unit: best, dist: bd }
}

function damageUnit(u, amount, fromPos) {
  if (!u.alive) return
  const dmg = Math.max(2, Math.round(amount - u.armor * 0.6))
  u.hp -= dmg
  u.flash = 0.12
  popText(u.mesh.position, dmg, u.team === 0 ? '#ffb3c1' : '#ffe8a3', dmg > 24 ? 1.05 : 0.85)
  burst(u.mesh.position, u.team === 0 ? 0x63e6be : 0xff8fa3, 3, 2)
  if (u.hp <= 0) {
    u.alive = false
    burst(u.mesh.position, 0xffd43b, 12, 3.6)
    addShake(0.08, 0.12)
    u.deathT = 0
  }
  void fromPos
}

function damageCrystal(team, amount) {
  if (team === 0) G.pCrystal = Math.max(0, G.pCrystal - amount)
  else G.eCrystal = Math.max(0, G.eCrystal - amount)
  const c = crystals[team]
  if (c) {
    popText(c.position, '-' + Math.round(amount), '#ffd43b', 1)
    burst(c.position.clone().setY(1.4), 0xffd43b, 6, 3)
    addShake(0.16, 0.14)
  }
  updateHUD()
}

function tryAttack(u, target) {
  if (u.atkTimer > 0) return
  u.atkTimer = u.atk
  u.atkAnimT = 0.55
  const from = u.mesh.position.clone()
  if (u.isCrystal) return

  const crit = Math.random() < u.crit
  const raw = u.dmg * (u.buff || 1) * (crit ? 1.7 : 1)
  const cryMul = u.team === 0 ? (G.crystalDmg || 1) : 1

  // face target
  const tp = target.isCrystal ? target.pos : target.mesh.position
  u.mesh.rotation.y = Math.atan2(tp.x - from.x, tp.z - from.z)

  if (u.suicide) {
    sfx.boom(); addShake(0.26, 0.28)
    burst(u.mesh.position, 0xff922b, 18, 5)
    for (const o of units) {
      if (!o.alive || o.team === u.team) continue
      if (o.mesh.position.distanceTo(u.mesh.position) < 2.0) damageUnit(o, raw)
    }
    if (target.isCrystal) damageCrystal(target.team, raw * 0.5)
    u.alive = false; u.hp = 0
    burst(u.mesh.position, 0x2b2140, 8, 3)
    return
  }

  if (u.range > 1.6) {
    spawnProjectile(from.clone().setY(1.2), target.isCrystal ? target.pos : target.mesh.position.clone().setY(0.9),
      u.team === 0 ? 0x63e6be : 0xff8fa3, () => {
        if (target.isCrystal) { damageCrystal(target.team, raw * cryMul); return }
        if (!target.alive) return
        damageUnit(target, raw)
        if (crit) popText(target.mesh.position, 'CRIT!', '#ffd43b', 0.9)
        if (u.aoe) for (const o of units) {
          if (!o.alive || o.team === u.team || o === target) continue
          if (o.mesh.position.distanceTo(target.mesh.position) < u.aoe) damageUnit(o, raw * 0.55)
        }
      })
    beep(520, 0.04, 'triangle', 0.02)
  } else {
    u.lungeT = 0.12
    sfx.hit()
    if (target.isCrystal) damageCrystal(target.team, raw * cryMul)
    else {
      damageUnit(target, raw)
      if (crit) popText(target.mesh.position, 'CRIT!', '#ffd43b', 0.9)
    }
  }
}

let simAcc = 0
function simulate(dt) {
  simAcc += dt
  const step = 1 / 60
  let guard = 0
  while (simAcc >= step && guard++ < 12) { simAcc -= step; stepSim(step) }
}

function stepSim(h) {
  for (const u of units) {
    if (!u.alive) continue
    u.atkTimer = Math.max(0, u.atkTimer - h)
    if (u.slowT > 0) u.slowT -= h
    if (u.flash > 0) u.flash -= h
    if (u.lungeT > 0) u.lungeT -= h

    const pos = u.mesh.position
    const { unit: foe, dist } = nearestEnemy(u)
    const laneZHome = laneZ(u.cell ? u.cell.l : 2)
    const sameLane = foe && Math.abs(foe.mesh.position.z - pos.z) < TILE_Z * 1.15
    const engage = foe && (dist < u.range + 0.42 || (sameLane && dist < u.range + 2.6))

    if (engage && dist <= u.range + 0.42) {
      u.moving = false
      tryAttack(u, foe)
    } else {
      let gx, gz
      if (engage) { gx = foe.mesh.position.x; gz = foe.mesh.position.z }
      else {
        const cry = crystalPos(u.team === 0 ? 1 : 0)
        const dzCry = Math.abs(cry.x - pos.x)
        if (dzCry < u.range + 1.25) { u.moving = false; tryAttack(u, { isCrystal: true, team: u.team === 0 ? 1 : 0, pos: cry }); continue }
        gx = cry.x; gz = laneZHome
      }
      const dx = gx - pos.x, dzGoal = gz - pos.z
      const dd = Math.hypot(dx, dzGoal) || 1
      const speedMul = u.slowT > 0 ? 0.45 : 1
      const stepLen = u.spd * speedMul * h
      pos.x += (dx / dd) * stepLen
      pos.z += (dzGoal / dd) * stepLen * 0.55
      pos.z += (laneZHome - pos.z) * 0.012
      u.moving = true
      u.mesh.rotation.y = Math.atan2(dx * 0.6, dzGoal * 0.6 || 0.001) || 0
    }

    // separation
    for (const o of units) {
      if (o === u || !o.alive) continue
      const ox = pos.x - o.mesh.position.x, oz = pos.z - o.mesh.position.z
      const dd = ox * ox + oz * oz
      if (dd < 1.18 && dd > 0.0001) {
        const dd2 = Math.sqrt(dd)
        const push = (1.18 - dd2) * 0.09
        pos.x += (ox / dd2) * push
        pos.z += (oz / dd2) * push
      }
    }
    pos.x = clamp(pos.x, -CRYSTAL_X + 0.5, CRYSTAL_X - 0.5)
    pos.z = clamp(pos.z, -3.4, 3.4)
  }
}

/* ---------- per-frame visual updates ---------- */
function updateEffects(dt) {
  // floaters
  for (let i = floaters.length - 1; i >= 0; i--) {
    const f = floaters[i]
    f.userData.life -= dt
    f.position.y += f.userData.vy * dt
    f.material.opacity = clamp(f.userData.life * 1.6, 0, 1)
    if (f.userData.life <= 0) { scene.remove(f); floaters.splice(i, 1) }
  }
  // particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i]
    p.userData.life -= dt
    if (p.userData.v) {
      p.userData.v.y -= 9 * dt
      p.position.addScaledVector(p.userData.v, dt)
      p.rotation.x += dt * 6; p.rotation.y += dt * 4
    }
    if (p.userData.grow) {
      const s = 1 + (0.5 - p.userData.life) * p.userData.grow
      p.scale.set(s, s, s)
      p.material.opacity = clamp(p.userData.life * 2, 0, 1)
    }
    if (p.userData.life <= 0) { scene.remove(p); particles.splice(i, 1) }
  }
  // projectiles
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const pr = projectiles[i]
    const total = pr.from.distanceTo(pr.to) / pr.speed
    pr.t += dt
    const k = clamp(pr.t / Math.max(0.05, total), 0, 1)
    pr.mesh.position.lerpVectors(pr.from, pr.to, k)
    pr.mesh.position.y += Math.sin(k * Math.PI) * 0.5
    if (k >= 1) {
      if (pr.onHit) pr.onHit()
      burst(pr.to, pr.color, 5, 2)
      scene.remove(pr.mesh)
      projectiles.splice(i, 1)
    }
  }
  // units: bob, flash, death
  const t = performance.now() / 1000
  for (const u of units) {
    if (u.mixer) {
      if (!u.alive) {
        if (u.animState !== 'dead') { playClip(u.anim, 'Death_A', 0.1, true); u.animState = 'dead' }
      } else if (u.atkAnimT > 0) {
        if (u.animState !== 'attack') { playClip(u.anim, u.cfg.attack, 0.05, true); u.animState = 'attack' }
        u.atkAnimT -= dt
      } else if (u.moving) {
        if (u.animState !== 'walk') { playClip(u.anim, u.cfg.walk, 0.16); u.animState = 'walk' }
      } else if (u.animState !== 'idle') { playClip(u.anim, u.cfg.idle, 0.2); u.animState = 'idle' }
      u.mixer.update(dt)
    }
    if (!u.alive) {
      if (!u.mixer && u.deathT != null && u.deathT < 0.4) {
        u.deathT += dt
        const k = 1 - u.deathT / 0.4
        u.mesh.scale.setScalar(Math.max(0.01, k) * u.deathScale)
        u.mesh.rotation.z = (1 - k) * 1.2
        if (u.deathT >= 0.4) u.mesh.visible = false
      }
      continue
    }
    const bob = Math.sin(t * 7 + u.mesh.userData.phase) * (u.moving ? 0.055 : 0.02)
    u.mesh.position.y = Math.max(0, bob)
    const flash = u.flash > 0 ? 1.5 : 1
    u.mesh.traverse((o) => { if (o.isMesh && o.material && o.material.emissive && o.material !== OUTLINE_MAT) o.material.emissiveIntensity = (o.material.userData?.baseEm ?? 0) + (flash - 1) })
    if (u.lungeT > 0) u.mesh.position.y += 0.05
    const wp = u.mesh.userData.weaponMesh
    if (wp && wp.userData.spark) wp.userData.spark.material.color.setHex(Math.random() > 0.5 ? 0xffa94d : 0xffd43b)
  }
}

function animateFlames(dt) {
  const t = performance.now() / 1000
  boardGroup.traverse((o) => {
    if (o.userData && o.userData.flame) {
      const s = 1 + Math.sin(t * 9 + o.userData.seed) * 0.18
      o.scale.set(1, s, 1)
      o.position.y = 1.68 + Math.sin(t * 11 + o.userData.seed) * 0.04
    }
    if (o.userData && o.userData.spin) o.rotation.y += dt * o.userData.spin
  })
  for (const c of crystals) {
    if (!c) continue
    c.userData.gem.rotation.y += dt * 0.7
    c.userData.gem.position.y = 1.85 + Math.sin(t * 1.6 + (c.userData.team ? 2 : 0)) * 0.13
    c.userData.ring.rotation.z += dt * 0.6
  }
}

/* =========================================================
   META SCREENS
   ========================================================= */
function renderHome() {
  $('heroStrip').innerHTML = Object.entries(HERO).map(([id, h]) => `
    <div class="hCard ${SAVE.heroId === id ? 'sel' : ''}" data-hero="${id}">
      <div class="av" style="font-size:0">${portrait(id, 34)}</div><div class="nm">${h.name}</div>
      <div class="lv">${h.desc}</div>
    </div>`).join('')
  const h = HERO[SAVE.heroId]
  $('hpEmoji').innerHTML = portrait(SAVE.heroId, 132)
  $('hpName').textContent = h.name
  $('hpDesc').textContent = h.desc
  $('hpLv').textContent = fa(SAVE.level)
  $('hpXp').textContent = fa(SAVE.xp) + '/' + fa(SAVE.level * 100)
  $('hpXpBar').style.width = Math.round((SAVE.xp / (SAVE.level * 100)) * 100) + '%'
  $('hRp').textContent = fa(SAVE.rp)
  $('hCoins').textContent = fa(SAVE.coins)
  $('heroStrip').querySelectorAll('[data-hero]').forEach((el) => {
    el.onclick = () => { SAVE.heroId = el.dataset.hero; saveGame(); renderHome() }
  })
}

function heroCard(id, withStats = true) {
  const h = HERO[id], st = heroStats(id)
  const sel = SAVE.heroId === id
  return `<div class="card" style="padding:12px;min-width:190px;flex:1;${sel ? 'border-color:var(--gold)' : ''}">
    <div style="display:flex;align-items:center;gap:8px"><div style="font-size:30px">${h.emoji}</div>
      <div><div style="font-weight:800">${h.name}</div><div style="font-size:11px;color:#c6b3ea">${h.desc}</div></div></div>
    ${withStats ? `<div style="margin-top:8px;font-size:11.5px;line-height:1.9;color:#d8cbf2">
      ❤️ جان <b>${fa(st.hp)}</b> · ⚔️ دمیج <b>${fa(st.dmg)}</b><br/>
      💨 سرعت <b>${fa(st.spd.toFixed(1))}</b> · 🎯 برد <b>${fa(st.range.toFixed(1))}</b><br/>
      🍀 بحرانی <b>${fa(Math.round(st.crit * 100))}٪</b></div>` : ''}
    <button class="navBtn" style="margin-top:8px;${sel ? 'background:rgba(255,217,61,.25);border-color:var(--gold)' : ''}" data-pickhero="${id}">
      ${sel ? '✓ انتخاب‌شده' : 'انتخاب'}</button>
  </div>`
}

function renderHeroes() {
  $('heroList').innerHTML = Object.keys(HERO).map((id) => heroCard(id)).join('')
  $('heroList').querySelectorAll('[data-pickhero]').forEach((el) => {
    el.onclick = () => { SAVE.heroId = el.dataset.pickhero; saveGame(); renderHeroes(); renderHome() }
  })
}

function renderUpgrade() {
  $('upCoins').textContent = fa(SAVE.coins)
  $('upgHeroPick').innerHTML = Object.entries(HERO).map(([id, h]) =>
    `<button class="opt ${SAVE.heroId === id ? 'sel' : ''}" data-uphero="${id}">${h.emoji} ${h.name}</button>`).join('')
  $('upgHeroPick').querySelectorAll('[data-uphero]').forEach((el) => {
    el.onclick = () => { SAVE.heroId = el.dataset.uphero; saveGame(); renderUpgrade() }
  })
  const up = SAVE.heroes[SAVE.heroId].up
  const st = heroStats(SAVE.heroId)
  const sum = $('upgSum')
  if (sum) sum.innerHTML = `<span>❤️ ${fa(st.hp)}</span><span>⚔️ ${fa(st.dmg)}</span><span>💨 ${fa(st.spd.toFixed(1))}</span><span>🍀 ${fa(Math.round(st.crit * 100))}٪</span>`
  $('tracks').innerHTML = TRACKS.map((t) => {
    const lvl = up[t.key]
    const cost = upCost(lvl)
    const maxed = lvl >= UPGRADE_MAX
    return `<div class="track">
      <div class="tt"><span>${t.ic} ${t.name} <small style="color:#c6b3ea">Lv ${fa(lvl)}</small></span><span style="color:#c6b3ea;font-size:11px">${t.per}</span></div>
      <div class="pips">${Array.from({ length: UPGRADE_MAX }, (_, i) => `<div class="pip ${i < lvl ? 'on' : ''}"></div>`).join('')}</div>
      <button class="upBtn" ${maxed || SAVE.coins < cost ? 'disabled' : ''} data-up="${t.key}">
        ${maxed ? 'حداکثر' : `ارتقا · 🪙 ${fa(cost)}`}</button>
    </div>`
  }).join('')
  $('tracks').querySelectorAll('[data-up]').forEach((el) => {
    el.onclick = () => {
      const key = el.dataset.up
      const lvl = SAVE.heroes[SAVE.heroId].up[key]
      const cost = upCost(lvl)
      if (lvl >= UPGRADE_MAX || SAVE.coins < cost) return
      SAVE.coins -= cost
      SAVE.heroes[SAVE.heroId].up[key]++
      saveGame(); sfx.coin(); renderUpgrade(); renderHome()
    }
  })
}

function renderCustom() {
  $('custHeroPick').innerHTML = Object.entries(HERO).map(([id, h]) =>
    `<button class="opt ${SAVE.heroId === id ? 'sel' : ''}" data-custhero="${id}">${h.emoji} ${h.name}</button>`).join('')
  $('custHeroPick').querySelectorAll('[data-custhero]').forEach((el) => {
    el.onclick = () => { SAVE.heroId = el.dataset.custhero; saveGame(); renderCustom(); renderHome() }
  })
  const skin = SAVE.heroes[SAVE.heroId].skin
  const hex = (n) => '#' + n.toString(16).padStart(6, '0')
  $('swBody').innerHTML = BODY_COLORS.map((c) =>
    `<button class="sw ${skin.body === c ? 'sel' : ''}" style="background:${hex(c)}" data-body="${c}"></button>`).join('')
  $('swHair').innerHTML = HAIR_COLORS.map((c) =>
    `<button class="sw ${skin.hair === c ? 'sel' : ''}" style="background:${hex(c)}" data-hair="${c}"></button>`).join('')
  $('swAcc').innerHTML = ACCESSORIES.map((a) =>
    `<button class="opt ${skin.acc === a.key ? 'sel' : ''}" data-acc="${a.key}">${a.ic}</button>`).join('')
  $('swBody').querySelectorAll('[data-body]').forEach((el) => {
    el.onclick = () => { skin.body = Number(el.dataset.body); saveGame(); renderCustom() }
  })
  $('swHair').querySelectorAll('[data-hair]').forEach((el) => {
    el.onclick = () => { skin.hair = Number(el.dataset.hair); saveGame(); renderCustom() }
  })
  $('swAcc').querySelectorAll('[data-acc]').forEach((el) => {
    el.onclick = () => { skin.acc = el.dataset.acc; saveGame(); renderCustom() }
  })
}

/* =========================================================
   INPUT
   ========================================================= */
const ray = new THREE.Raycaster()
const ndc = new THREE.Vector2()
const canvas = renderer.domElement

canvas.addEventListener('pointerdown', (e) => {
  if (G.phase !== 'plan') return
  const r = canvas.getBoundingClientRect()
  ndc.x = ((e.clientX - r.left) / r.width) * 2 - 1
  ndc.y = -((e.clientY - r.top) / r.height) * 2 + 1
  ray.setFromCamera(ndc, camera)
  const hits = ray.intersectObjects(cellMeshes, false)
  if (hits.length) {
    const { team, c, l } = hits[0].object.userData.cell
    if (team === 0) placeAt(c, l)
  }
})

$('bench').addEventListener('click', (e) => {
  const card = e.target.closest('[data-bench]')
  if (card) selectBench(Number(card.dataset.bench))
})
$('reels').addEventListener('click', (e) => {
  const cell = e.target.closest('.cell')
  if (!cell || spinning) return
  selectedCol = selectedCol === Number(cell.dataset.col) ? null : Number(cell.dataset.col)
  document.querySelectorAll('.cell').forEach((el) => {
    el.style.outline = Number(el.dataset.col) === selectedCol ? '2px solid #63e6be' : 'none'
  })
})
$('spinBtn').onclick = doSpin
$('lever').onclick = () => {
  const lv = $('lever')
  lv.classList.add('pull')
  setTimeout(() => lv.classList.remove('pull'), 260)
  doSpin()
}
$('nudgeBtn').onclick = nudge
$('riskBtn').onclick = risk
$('readyBtn').onclick = ready
document.querySelectorAll('[data-spell]').forEach((el) => { el.onclick = () => castSpell(el.dataset.spell) })

$('playBtn').onclick = async () => {
  try {
    if (document.documentElement.requestFullscreen && !document.fullscreenElement) await document.documentElement.requestFullscreen()
    if (screen.orientation && screen.orientation.lock) await screen.orientation.lock('landscape')
  } catch (e) { /* not supported — rotate card handles it */ }
  $('homeScreen').classList.remove('on')
  checkOrientation()
  startMatch()
}
$('navHeroes').onclick = () => { renderHeroes(); $('heroScreen').classList.add('on') }
$('navUpg').onclick = () => { renderUpgrade(); $('upgScreen').classList.add('on') }
$('navCustom').onclick = () => { renderCustom(); $('customScreen').classList.add('on') }
$('navHow').onclick = () => $('howScreen').classList.add('on')
document.querySelectorAll('[data-close]').forEach((el) => {
  el.onclick = (e) => e.target.closest('.screen').classList.remove('on')
})
$('againBtn').onclick = () => { $('resultScreen').classList.remove('on'); startMatch() }
$('homeBtn').onclick = () => {
  $('resultScreen').classList.remove('on')
  resetToMenu()
}
$('rotSkip').onclick = () => { $('rotate').classList.remove('on'); document.body.dataset.rotSkip = '1'; fitCamera() }

function resetToMenu() {
  G.phase = 'menu'
  $('battle').classList.remove('on')
  for (const u of [...units]) removeUnit(u)
  G.placed = []; G.bench = []
  camZoom = 1
  renderHome()
  $('homeScreen').classList.add('on')
}

addEventListener('keydown', (e) => {
  if (e.code === 'Space') { e.preventDefault(); doSpin() }
  if (e.code === 'Enter') ready()
  if (e.code === 'KeyN') nudge()
  if (e.code === 'KeyR') risk()
})

function checkOrientation() {
  const portrait = innerHeight > innerWidth * 1.08
  const active = G.phase !== 'menu'
  $('rotate').classList.toggle('on', portrait && active && document.body.dataset.rotSkip !== '1')
}

function onResize() {
  const st = stageSize()
  renderer.setSize(st.w, st.h, false)
  fitCamera()
  checkOrientation()
}
addEventListener('resize', onResize)
addEventListener('orientationchange', () => setTimeout(onResize, 250))

/* =========================================================
   BOOT
   ========================================================= */
buildArena()
crystals[0] = buildCrystal(0)
crystals[1] = buildCrystal(1)
const _st0 = stageSize()
renderer.setSize(_st0.w, _st0.h, false)

const clock = new THREE.Clock()
let timerBarAcc = 0
let lastPhase = 'menu'

function animate() {
  requestAnimationFrame(animate)
  const dt = Math.min(0.06, clock.getDelta())

  if (G.phase !== lastPhase) { lastPhase = G.phase; checkOrientation() }
  if (G.phase === 'plan') {
    G.timer -= dt
    timerBarAcc += dt
    if (timerBarAcc > 0.1) {
      timerBarAcc = 0
      const pct = clamp(G.timer / PLAN_TIME, 0, 1)
      $('timerFill').style.width = (pct * 100) + '%'
      $('timerFill').style.background = pct < 0.25 ? 'linear-gradient(90deg,#ff5c8a,#ff922b)' : ''
    }
    if (G.timer <= 0) ready()
  }
  if (G.phase === 'resolve') {
    simulate(dt)
    G.combatTime -= dt
    $('timerFill').style.width = Math.max(0, (G.combatTime / COMBAT_TIME) * 100) + '%'
    if (G.combatTime <= 0 || G.pCrystal <= 0 || G.eCrystal <= 0) endRound()
  }
  if (shake.t > 0) shake.t -= dt
  updateCamera(dt)
  updateBars()
  updateEffects(dt)
  animateFlames(dt)
  renderer.render(scene, camera)
}

renderHome()
buildReelDOM()
onResize()
animate()
Promise.all([loadModels(), loadProps()]).then(() => decorateArena())

/* mute toggle in the cabinet header */
;(function () {
  const head = document.querySelector('.cabHead')
  if (!head) return
  const b = document.createElement('button')
  b.id = 'muteBtn'
  b.className = 'sBtn'
  b.title = 'صدا'
  b.style.cssText = 'margin-inline-start:auto;width:26px;height:26px;display:grid;place-items:center;padding:0'
  b.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15"><path d="M4 9h3l4-4v14l-4-4H4z" fill="#fff" stroke="#4b2f8f" stroke-width="1.4" stroke-linejoin="round"/><path class="wv" d="M15 8.5a5 5 0 010 7M17.6 6a8.5 8.5 0 010 12" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg>'
  b.onclick = (e) => { e.stopPropagation(); toggleAudio() }
  head.appendChild(b)
})()

/* debug hooks for the smoke tests */
window.__game = {
  placeAt, selectBench, ready, doSpin, nudge, risk, castSpell, startMatch, startPlanning, G, SAVE,
  renderHeroes, renderUpgrade, renderCustom, resetToMenu,
  giveUnits: (n = 6) => { const t = ['sword','shield','archer','mage','bomber','prism']; for (let i = 0; i < n; i++) G.bench.push({ type: t[i % t.length], star: 1 + (i % 2) }); renderBench() },
  box: () => { const u = units.find(x => x.mixer); if (!u) return 'no model unit'; const b = new THREE.Box3().setFromObject(u.mesh); const sz = b.getSize(new THREE.Vector3()); return { size: [sz.x.toFixed(2), sz.y.toFixed(2), sz.z.toFixed(2)], minY: b.min.y.toFixed(2), pos: [u.mesh.position.x.toFixed(2), u.mesh.position.y.toFixed(2), u.mesh.position.z.toFixed(2)], visible: u.mesh.visible } },
  modelStatus: (key) => ({ loaded: !!MODELS[key], animations: MODELS[key]?.animations?.length || 0 }),
  modelBounds: (heroKey) => {
    const u = units.find((x) => x.isHero && x.heroKey === heroKey && x.anim)
    if (!u) return null
    const bounds = new THREE.Box3().setFromObject(u.mesh)
    const size = bounds.getSize(new THREE.Vector3())
    return { modelKey: u.cfg.key, animated: !!u.mixer, size: [size.x, size.y, size.z].map((n) => Number(n.toFixed(2))), minY: Number(bounds.min.y.toFixed(2)), maxY: Number(bounds.max.y.toFixed(2)) }
  },
  toggleAudio, unitsDump: () => units.map((u) => ({ t: u.team, ty: u.type, heroKey: u.isHero ? u.heroKey : null, modelKey: u.cfg.key, modelLoaded: !!u.anim, animated: !!u.mixer, x: +u.mesh.position.x.toFixed(2), z: +u.mesh.position.z.toFixed(2), hp: Math.round(u.hp), al: u.alive, vis: u.mesh.visible, ln: u.cell && u.cell.l })),
  fast: (sec) => { const n = Math.round(sec * 60); for (let i = 0; i < n; i++) stepSim(1 / 60) }, setHero: (id) => { SAVE.heroId = id; saveGame(); renderHome() }
}
