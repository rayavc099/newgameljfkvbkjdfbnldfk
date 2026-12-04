/* =========================================================
   SlotBrawl browser prototype — local round-based duel vs bot
   Landscape arena · 3×3 slot · hero meta (upgrade + customise)
   ========================================================= */
import '@fontsource-variable/vazirmatn/wght.css'
import './game-ui.css'
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { clone as skeletonClone } from 'three/addons/utils/SkeletonUtils.js'
import { createBlazeRig, poseBlaze } from './blaze-rig.js'
import { SYMBOLS, LINES, genGrid, evalGrid } from './slot.js'
import { OnlineClient } from './online-client.js'

/* ---------- helpers ---------- */
const $ = (id) => document.getElementById(id)
const fa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d])
const rand = (a, b) => a + Math.random() * (b - a)
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const smooth = (v) => { const t = clamp(v, 0, 1); return t * t * (3 - 2 * t) }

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
  blaze: { name: 'Blaze',  desc: 'دمیج بالا',      hp: 155, dmg: 27, spd: 1.90, range: 1.15, atk: 0.85, color: 0xff6b6b, hair: 0xffa94d },
  volt:  { name: 'Volt',   desc: 'سرعت و شوک',     hp: 125, dmg: 19, spd: 2.55, range: 1.10, atk: 0.70, color: 0x4dabf7, hair: 0xffd43b },
  bruno: { name: 'Bruno',  desc: 'جان بالا',       hp: 235, dmg: 17, spd: 1.35, range: 1.10, atk: 1.15, color: 0x51cf66, hair: 0x8b5e3c }
}

// Role labels summarize real base stats; they do not imply unimplemented abilities.
const HERO_ROSTER_PROFILE = Object.freeze({
  blaze: { filter: 'assault', role: 'مهاجم', focus: 'بیشترین دمیج پایه', accent: '#f3ae72', icon: 'sword' },
  volt: { filter: 'speed', role: 'پیشتاز', focus: 'بیشترین سرعت حرکت پایه', accent: '#73d7e8', icon: 'bolt' },
  bruno: { filter: 'defense', role: 'نگهبان', focus: 'بیشترین جان پایه', accent: '#96d99b', icon: 'shield' }
})

// Original inline SVG paths keep interface iconography consistent and independent of emoji fonts.
const UI_ICON_PATHS = Object.freeze({
  heart: '<path d="M20.6 9.1c0 5-8.6 10.2-8.6 10.2S3.4 14.1 3.4 9.1A4.6 4.6 0 0 1 12 6.8a4.6 4.6 0 0 1 8.6 2.3Z" fill="currentColor" stroke="none"/>',
  sword: '<path d="m5 4 15 15m-6-15 6 6m-3-4 3-3M4 20l5-5m-4-3 7 7"/>',
  bolt: '<path d="m13.2 2.5-8 10.2h5.9l-.5 8.8 8.2-12h-6.1z" fill="currentColor" stroke="none"/>',
  gem: '<path d="m5 4 14 0 3 5-10 12L2 9zM2 9h20M9 4 7 9m8-5 2 5m-8 0 3 12 3-12"/>',
  wind: '<path d="M3 7h11a2.5 2.5 0 1 0-2.5-2.5M3 12h16a2.5 2.5 0 1 0-2.5 2.5M3 17h9"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/><path d="M12 2v3m10 7h-3M12 22v-3M2 12h3"/>',
  shield: '<path d="M12 2.5 20 5v6.3c0 4.5-3.3 8.3-8 10.2-4.7-1.9-8-5.7-8-10.2V5z"/><path d="m8.5 12 2.2 2.2 4.8-5"/>',
  crown: '<path d="m3 7 4.5 4 4.5-6 4.5 6L21 7l-2 11H5zM6 21h12"/>',
  horns: '<path d="M5 14C3.5 9 4 5 2 3c4.5.2 7.3 2.4 8.3 6M19 14c1.5-5 1-9 3-11-4.5.2-7.3 2.4-8.3 6M5 14c1.2 4 3.7 6.5 7 6.5s5.8-2.5 7-6.5"/>',
  band: '<path d="M3 8.5c6 2 12 2 18 0v6c-6-2-12-2-18 0zM5 9 4 6m15 3 1-3"/>',
  hat: '<path d="M4 18h16M6 17l2-9h8l2 9M8 8l4-5 4 5"/>',
  remove: '<circle cx="12" cy="12" r="9"/><path d="m6 18 12-12"/>',
  check: '<path d="m4.5 12.5 5 5L20 7"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  coin: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5c-.8-.8-1.9-1.2-3.5-1.2-1.9 0-3.2.9-3.2 2.2s1.2 2 3.2 2.4 3.2 1.1 3.2 2.5-1.3 2.4-3.2 2.4c-1.6 0-2.9-.5-3.8-1.5M12 5.5v13"/>',
  card: '<rect x="4" y="3" width="14" height="18" rx="2" transform="rotate(-7 4 3)"/><path d="m14 9 2 2 2-2m-4 5h4"/>',
  wound: '<path d="M12 2.5S5.5 10 5.5 14.5a6.5 6.5 0 0 0 13 0C18.5 10 12 2.5 12 2.5Z"/><path d="m12 10-2 3h3l-1 4 3-5h-3z"/>',
  spell: '<path d="M4 5.5c3.2-1.3 5.9-.8 8 1v14c-2.1-1.8-4.8-2.3-8-1zM20 5.5c-3.2-1.3-5.9-.8-8 1v14c2.1-1.8 4.8-2.3 8-1z"/><path d="M7 9h2m-2 3h2m6-3h2m-2 3h2"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4m-4 1v4m-4 3h8m-7-3h6"/>',
  tie: '<path d="M7 5h10v4a5 5 0 0 1-10 0zM9 13l-2 7h10l-2-7m-6 0 3 4 3-4"/>',
  skull: '<path d="M12 3a8 8 0 0 0-5 14.2V20h10v-2.8A8 8 0 0 0 12 3Z"/><circle cx="9" cy="11" r="1.7"/><circle cx="15" cy="11" r="1.7"/><path d="M10 17v3m4-3v3"/>',
  search: '<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/>',
  arrow: '<path d="M19 12H5m6 6-6-6 6-6"/>',
  spark: '<path d="m12 2 2.3 7.7L22 12l-7.7 2.3L12 22l-2.3-7.7L2 12l7.7-2.3z"/>'
})
const uiIcon = (name, className = '') => `<svg class="uiIcon ${className}" viewBox="0 0 24 24" focusable="false" aria-hidden="true">${UI_ICON_PATHS[name] || UI_ICON_PATHS.spark}</svg>`

const UPGRADE_MAX = 6
const TRACKS = [
  { key: 'hp',   icon: 'heart', name: 'جان',    per: '+۸٪ جان' },
  { key: 'dmg',  icon: 'sword', name: 'دمیج',   per: '+۷٪ دمیج' },
  { key: 'spd',  icon: 'wind', name: 'سرعت',   per: '+۳٪ سرعت' },
  { key: 'luck', icon: 'target', name: 'شانس',   per: '+۲٪ بحرانی' }
]
const upCost = (lvl) => Math.round(55 * Math.pow(1.55, lvl))

const COIN_PACKS = Object.freeze([
  { id: 'coin-pouch', title: 'کیسهٔ کوچک', badge: 'شروع ماجراجویی', coins: 300, bonus: 0 },
  { id: 'coin-crate', title: 'صندوق جنگی', badge: 'انتخاب محبوب', coins: 850, bonus: 100 },
  { id: 'coin-vault', title: 'خزانهٔ آرنا', badge: 'بستهٔ پیشنهادی', coins: 1900, bonus: 350, featured: true },
  { id: 'coin-royal', title: 'گنجینهٔ قهرمان', badge: 'برای نبردهای بیشتر', coins: 4200, bonus: 900 }
])

const BODY_COLORS = [0xff6b6b, 0x4dabf7, 0x51cf66, 0xffd43b, 0xb197fc, 0xff8fab, 0x63e6be, 0xff922b]
const HAIR_COLORS = [0x2b2140, 0x8a5a3b, 0xffa94d, 0xffd43b, 0xe64980, 0x63e6be, 0xffffff, 0x6b2242]
const ACCESSORIES = [
  { key: 'crown', icon: 'crown', label: 'تاج' }, { key: 'horns', icon: 'horns', label: 'شاخ' },
  { key: 'band', icon: 'band', label: 'سربند' }, { key: 'hat', icon: 'hat', label: 'کلاه' },
  { key: 'none', icon: 'remove', label: 'بدون' }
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

// Set VITE_ONLINE_ENDPOINT at build time or window.SLOTBRAWL_ONLINE_ENDPOINT before main.js.
// No server URL is bundled in the public GitHub Pages build by default.
const ONLINE_ENDPOINT = String(import.meta.env.VITE_ONLINE_ENDPOINT || window.SLOTBRAWL_ONLINE_ENDPOINT || '').trim()
const onlineClient = new OnlineClient(ONLINE_ENDPOINT)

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
  const lobbyButton = document.getElementById('lobbyAudioBtn')
  if (b) b.classList.toggle('off', !audioOn)
  if (lobbyButton) {
    lobbyButton.classList.toggle('off', !audioOn)
    lobbyButton.setAttribute('aria-pressed', String(audioOn))
    lobbyButton.setAttribute('aria-label', audioOn ? 'خاموش کردن صدا' : 'روشن کردن صدا')
  }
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
$('battle').classList.add('lobby-mode')
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2))
renderer.setClearColor(0x000000, 0)
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
$('app').appendChild(renderer.domElement)

const scene = new THREE.Scene()
scene.background = null
scene.fog = new THREE.Fog(0x15152b, 38, 82)

const camera = new THREE.PerspectiveCamera(Number(new URLSearchParams(location.search).get('fov') || 36), 16 / 9, 0.1, 300)

const key = new THREE.DirectionalLight(0xffedda, 2.9)
key.position.set(-6, 16, 9)
key.castShadow = true
key.shadow.mapSize.set(1024, 1024)
key.shadow.camera.left = -14; key.shadow.camera.right = 14
key.shadow.camera.top = 12; key.shadow.camera.bottom = -12
key.shadow.camera.far = 46
key.shadow.bias = -0.0012
scene.add(key)
const rim = new THREE.DirectionalLight(0x9174ff, 1.18)
rim.position.set(7, 8, -12); scene.add(rim)
scene.add(new THREE.HemisphereLight(0xe3ddff, 0x171224, 1.18))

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

function roundedDeckShape(halfWidth, halfDepth, radius) {
  const shape = new THREE.Shape()
  shape.moveTo(-halfWidth + radius, -halfDepth)
  shape.lineTo(halfWidth - radius, -halfDepth)
  shape.quadraticCurveTo(halfWidth, -halfDepth, halfWidth, -halfDepth + radius)
  shape.lineTo(halfWidth, halfDepth - radius)
  shape.quadraticCurveTo(halfWidth, halfDepth, halfWidth - radius, halfDepth)
  shape.lineTo(-halfWidth + radius, halfDepth)
  shape.quadraticCurveTo(-halfWidth, halfDepth, -halfWidth, halfDepth - radius)
  shape.lineTo(-halfWidth, -halfDepth + radius)
  shape.quadraticCurveTo(-halfWidth, -halfDepth, -halfWidth + radius, -halfDepth)
  return shape
}

function addArenaPlate(halfWidth, halfDepth, depth, topY, material, bevelSize = 0.06, bevelThickness = 0.05) {
  const geometry = new THREE.ExtrudeGeometry(roundedDeckShape(halfWidth, halfDepth, Math.min(0.72, halfDepth * 0.16)), {
    depth, steps: 1, curveSegments: 5, bevelEnabled: true, bevelSegments: 3,
    bevelSize, bevelThickness
  })
  geometry.rotateX(-Math.PI / 2)
  geometry.computeBoundingBox()
  const plate = new THREE.Mesh(geometry, material)
  plate.position.y = topY - geometry.boundingBox.max.y
  plate.castShadow = true
  plate.receiveShadow = true
  boardGroup.add(plate)
  return plate
}

function buildArena() {
  const deckGold = new THREE.MeshStandardMaterial({ color: 0xd3a74e, metalness: 0.82, roughness: 0.24, emissive: 0x694214, emissiveIntensity: 0.24 })
  const deckObsidian = new THREE.MeshStandardMaterial({ color: 0x181627, metalness: 0.62, roughness: 0.35 })
  const deckInset = new THREE.MeshStandardMaterial({ color: 0x101422, metalness: 0.42, roughness: 0.52 })
  const centerMetal = new THREE.MeshStandardMaterial({ color: 0x29283b, metalness: 0.72, roughness: 0.3 })

  // The battlefield is now a single ceremonial dais: a dark cut-stone body, brass reveal and an obsidian crown.
  addArenaPlate(HALF_X + 1.0, HALF_Z + 0.86, 0.62, -0.26, deckObsidian, 0.18, 0.12)
  addArenaPlate(HALF_X + 0.77, HALF_Z + 0.62, 0.21, -0.035, deckGold, 0.085, 0.04)
  addArenaPlate(HALF_X + 0.52, HALF_Z + 0.38, 0.14, 0.065, deckInset, 0.07, 0.03)

  // Two spectral circuits frame each side of the formation. Their color reads before the unit icons do.
  const zoneAccent = [0x41e3d0, 0xff557b]
  const zoneGlow = [0x166c72, 0x842641]
  const zoneFace = [0x12464f, 0x512237]
  const zoneRim = [0x1c9290, 0xad355a]
  const tileShellGeo = new RoundedBoxGeometry(TILE_X * 0.96, 0.14, TILE_Z * 0.92, 4, 0.065)
  const tileFaceGeo = new RoundedBoxGeometry(TILE_X * 0.79, 0.024, TILE_Z * 0.74, 4, 0.04)
  const tileShellMat = zoneRim.map((color, i) => new THREE.MeshStandardMaterial({
    color, metalness: 0.72, roughness: 0.27, emissive: zoneGlow[i], emissiveIntensity: 0.38
  }))
  const tileFaceMat = zoneFace.map((color, i) => new THREE.MeshStandardMaterial({
    color, metalness: 0.42, roughness: 0.3, emissive: zoneGlow[i], emissiveIntensity: 0.28
  }))
  const fieldGlowMat = zoneGlow.map((color) => new THREE.MeshBasicMaterial({
    color, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false, toneMapped: false
  }))
  const frameMat = zoneAccent.map((color) => new THREE.MeshStandardMaterial({
    color, metalness: 0.66, roughness: 0.26, emissive: color, emissiveIntensity: 0.28
  }))
  const pipGeo = new THREE.OctahedronGeometry(0.042, 0)
  const pipMat = zoneAccent.map((color) => new THREE.MeshBasicMaterial({ color, toneMapped: false }))

  for (let team = 0; team < 2; team++) {
    const centerX = team === 0 ? -4.86 : 4.86
    const zone = new THREE.Mesh(new THREE.PlaneGeometry(COLS * TILE_X + 0.42, LANES * TILE_Z + 0.42), fieldGlowMat[team])
    zone.rotation.x = -Math.PI / 2
    zone.position.set(centerX, 0.073, 0)
    boardGroup.add(zone)

    // Framed territory rails give each formation a clear, architectural boundary.
    const halfW = COLS * TILE_X / 2 + 0.28
    const halfD = LANES * TILE_Z / 2 + 0.27
    const railY = 0.115
    for (const z of [-halfD, halfD]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2, 0.055, 0.075), frameMat[team])
      rail.position.set(centerX, railY, z)
      rail.castShadow = true
      boardGroup.add(rail)
    }
    for (const x of [-halfW, halfW]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.055, halfD * 2), frameMat[team])
      rail.position.set(centerX + x, railY, 0)
      rail.castShadow = true
      boardGroup.add(rail)
    }

    for (let c = 0; c < COLS; c++) {
      for (let l = 0; l < LANES; l++) {
        const x = cellX(team, c)
        const z = laneZ(l)
        const tile = new THREE.Mesh(tileShellGeo, tileShellMat[team])
        tile.position.set(x, 0.075, z)
        tile.castShadow = true
        tile.receiveShadow = true
        tile.userData = { cell: { team, c, l }, kind: 'tile' }
        boardGroup.add(tile)
        cellMeshes.push(tile)

        const face = new THREE.Mesh(tileFaceGeo, tileFaceMat[team])
        face.position.set(x, 0.157, z)
        face.receiveShadow = true
        boardGroup.add(face)

        // Tiny paired lamps are built into the forward lip of every cell, like a live tactical console.
        for (const side of [-1, 1]) {
          const pip = new THREE.Mesh(pipGeo, pipMat[team])
          pip.position.set(x + side * 0.53, 0.171, z + TILE_Z * 0.34)
          boardGroup.add(pip)
        }
      }
    }
  }

  // A narrow, machined rift between teams: warm gold spine with five floating lane locks.
  const channel = new THREE.Mesh(new RoundedBoxGeometry(0.52, 0.22, LANES * TILE_Z + 0.45, 4, 0.09), centerMetal)
  channel.position.set(0, 0.104, 0)
  channel.castShadow = true
  boardGroup.add(channel)
  const seam = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.025, LANES * TILE_Z + 0.15),
    new THREE.MeshBasicMaterial({ color: 0xffd77a, toneMapped: false }))
  seam.position.set(0, 0.227, 0)
  boardGroup.add(seam)
  for (let lane = 0; lane < LANES; lane++) {
    const z = laneZ(lane)
    const lock = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.20, 0.06, 8), deckGold)
    lock.position.set(0, 0.25, z)
    boardGroup.add(lock)
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0),
      new THREE.MeshBasicMaterial({ color: 0xfff1bd, toneMapped: false }))
    core.position.set(0, 0.315, z)
    core.userData.spin = lane % 2 ? -0.55 : 0.55
    boardGroup.add(core)
  }

  // A continuous outer circuit and corner studs bind the two territories into one board.
  const outerRail = new THREE.MeshStandardMaterial({ color: 0xb88c44, metalness: 0.82, roughness: 0.25, emissive: 0x694214, emissiveIntensity: 0.2 })
  for (const z of [-HALF_Z - 0.08, HALF_Z + 0.08]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(HALF_X * 2 + 0.56, 0.07, 0.085), outerRail)
    rail.position.set(0, 0.115, z)
    boardGroup.add(rail)
  }
  for (const x of [-HALF_X - 0.08, HALF_X + 0.08]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.07, HALF_Z * 2 - 0.2), outerRail)
    rail.position.set(x, 0.115, 0)
    boardGroup.add(rail)
  }
  const cornerStudGeo = new THREE.OctahedronGeometry(0.22, 0)
  for (const team of [0, 1]) {
    const x = team === 0 ? -HALF_X + 0.15 : HALF_X - 0.15
    const studMat = new THREE.MeshStandardMaterial({ color: zoneAccent[team], emissive: zoneAccent[team], emissiveIntensity: 0.45, roughness: 0.24, metalness: 0.35 })
    for (const z of [-HALF_Z + 0.12, HALF_Z - 0.12]) {
      const stud = new THREE.Mesh(cornerStudGeo, studMat)
      stud.position.set(x, 0.24, z)
      stud.rotation.set(0.3, Math.PI / 4, 0.2)
      boardGroup.add(stud)
    }
  }

  // Two thin elliptic halos under the dais replace the scattered floating debris with a composed silhouette.
  const haloGold = new THREE.Mesh(new THREE.TorusGeometry(HALF_X + 1.0, 0.075, 8, 112),
    new THREE.MeshBasicMaterial({ color: 0xe4b85c, transparent: true, opacity: 0.62, toneMapped: false }))
  haloGold.rotation.x = Math.PI / 2
  haloGold.scale.y = 0.52
  haloGold.position.y = -0.18
  boardGroup.add(haloGold)
  const haloViolet = new THREE.Mesh(new THREE.TorusGeometry(HALF_X + 1.42, 0.035, 6, 112),
    new THREE.MeshBasicMaterial({ color: 0x9274ff, transparent: true, opacity: 0.38, toneMapped: false }))
  haloViolet.rotation.x = Math.PI / 2
  haloViolet.scale.y = 0.52
  haloViolet.position.y = -0.30
  haloViolet.userData.spin = 0.018
  boardGroup.add(haloViolet)

  // A distant tournament gate gives the stonework a focal point and makes the whole scene intentional.
  const gate = new THREE.Mesh(new THREE.TorusGeometry(4.65, 0.07, 8, 96),
    new THREE.MeshBasicMaterial({ color: 0x7159d9, transparent: true, opacity: 0.3, depthWrite: false, toneMapped: false }))
  gate.position.set(0, 3.15, -HALF_Z - 4.0)
  gate.scale.set(1.28, 1, 1)
  boardGroup.add(gate)
  const innerGate = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.028, 6, 96),
    new THREE.MeshBasicMaterial({ color: 0x48d8c8, transparent: true, opacity: 0.2, depthWrite: false, toneMapped: false }))
  innerGate.position.copy(gate.position)
  innerGate.scale.copy(gate.scale).multiplyScalar(0.91)
  boardGroup.add(innerGate)
}


/* ---------- crystals ---------- */
function buildCrystal(team) {
  const g = new THREE.Group()
  const color = team === 0 ? 0x62d9c3 : 0xff7188
  const stone = team === 0 ? 0x244644 : 0x50323d
  const metal = new THREE.MeshStandardMaterial({ color: 0x85724f, metalness: 0.78, roughness: 0.32, emissive: 0x342513, emissiveIntensity: 0.16 })
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(1.34, 1.58, 0.38, 10),
    new THREE.MeshStandardMaterial({ color: stone, metalness: 0.48, roughness: 0.42 }))
  foot.position.y = 0.19; foot.castShadow = true; g.add(foot)
  const lowerBand = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.055, 8, 32), metal)
  lowerBand.rotation.x = Math.PI / 2; lowerBand.position.y = 0.36; g.add(lowerBand)
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.28, 0.20, 10), metal)
  crown.position.y = 0.46; crown.castShadow = true; g.add(crown)
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.065, 8, 32),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.76, toneMapped: false }))
  ring.rotation.x = Math.PI / 2; ring.position.y = 0.61; g.add(ring)

  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.79, 0),
    new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.58, roughness: 0.13, metalness: 0.18, flatShading: true }))
  gem.scale.y = 1.68; gem.position.y = 1.56; gem.castShadow = true
  const gemLight = new THREE.PointLight(color, 1.0, 7.5, 2); gemLight.position.set(0, 1.75, 0); g.add(gemLight)
  addOutline(gem, 1.08); g.add(gem)
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.38, 4.6, 12, 1, true),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.045, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }))
  beam.position.y = 3.25; g.add(beam)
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
  const rig = key === 'blaze' && !animations.length ? createBlazeRig(root) : null
  const modelRoot = rig?.root || root
  const mixer = animations.length ? new THREE.AnimationMixer(modelRoot) : null
  const actions = {}
  if (mixer) {
    for (const clip of animations) actions[clip.name] = mixer.clipAction(clip)
  }
  return { root: modelRoot, mixer, actions, current: null, rig, modelKey: key }
}

function playClip(inst, name, fade = 0.18, once = false, restart = false, timeScale = 1) {
  const next = inst?.actions?.[name]
  if (!next) return false
  if (inst.current === next && !restart) return true
  const prev = inst.current
  if (prev === next) next.stop()
  else if (prev) prev.fadeOut(fade)
  next.reset()
  next.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, once ? 1 : Infinity)
  next.clampWhenFinished = once
  next.enabled = true
  next.paused = false
  next.setEffectiveTimeScale(timeScale)
  next.setEffectiveWeight(1)
  next.fadeIn(fade).play()
  inst.current = next
  return true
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
  o.traverse((m) => {
    if (!m.isMesh) return
    m.castShadow = true
    m.receiveShadow = true
    const tint = name === 'wall' ? 0x9995bd : name === 'pillar' || name === 'column' ? 0xa89aa9 : null
    m.material = Array.isArray(m.material) ? m.material.map((material) => material.clone()) : m.material.clone()
    const materials = Array.isArray(m.material) ? m.material : [m.material]
    for (const material of materials) {
      material.roughness = name === 'wall' ? 0.78 : 0.84
      material.metalness = name === 'banner_blue' || name === 'banner_red' ? 0.08 : 0.12
      if (tint && material.color) material.color.setHex(tint)
      if (name === 'wall' && material.emissive) { material.emissive.setHex(0x211a45); material.emissiveIntensity = 0.13 }
    }
  })
  boardGroup.add(o)
  return o
}

function decorateArena() {
  if (boardGroup.userData.decorated || !PROPS.wall) return
  boardGroup.userData.decorated = true
  const FZ = -HALF_Z, BZ = HALF_Z

  // A continuous low backdrop gives the arena a composed silhouette without broken wall seams.
  for (let i = -3; i <= 3; i++) prop('wall', i * 3.2, -0.45, FZ - 2.1, 0, 0.82)

  // Four corner pylons and paired team banners frame the board like a tournament court.
  for (const sx of [-1, 1]) {
    prop('pillar', sx * 10.45, -0.2, BZ + 0.52, 0, 0.58)
    prop('pillar', sx * 10.45, -0.35, FZ - 0.55, 0, 0.62)
  }
  prop('banner_blue', -5.6, 0.72, FZ - 1.72, 0, 0.69)
  prop('banner_red', 5.6, 0.72, FZ - 1.72, 0, 0.69)
  prop('banner_blue', -9.0, 0.62, FZ - 1.72, 0, 0.54)
  prop('banner_red', 9.0, 0.62, FZ - 1.72, 0, 0.54)

  // Three pairs of low braziers add warm pools of light instead of a crowded torch wall.
  for (const x of [-7.0, 0, 7.0]) {
    for (const z of [FZ - 0.08, BZ + 0.08]) {
      prop('torch_lit', x, -0.03, z, 0, 0.68)
      const glow = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0xf1b66c, transparent: true, opacity: 0.09, depthWrite: false, toneMapped: false }))
      glow.position.set(x, 1.12, z)
      glow.userData.flame = true; glow.userData.seed = Math.random() * 6
      boardGroup.add(glow)
    }
  }
  const tealLamp = new THREE.PointLight(0x64cdbb, 0.6, 12, 2); tealLamp.position.set(-5.4, 2.5, FZ - 0.5); boardGroup.add(tealLamp)
  const roseLamp = new THREE.PointLight(0xd46f82, 0.6, 12, 2); roseLamp.position.set(5.4, 2.5, FZ - 0.5); boardGroup.add(roseLamp)

  // Low end-posts finish the promenade; the playable camera edge stays unobstructed.
  prop('column', -HALF_X + 0.16, -0.08, FZ + 0.38, 0, 0.76)
  prop('column', HALF_X - 0.16, -0.08, FZ + 0.38, 0, 0.76)
}

/* unit type → model + clip set */
const UNIT_MODEL = {
  sword:  { key: 'knight',    walk: 'Walking_A', idle: 'Idle', attack: '1H_Melee_Attack_Slice_Diagonal', style: 'slash', duration: 0.58 },
  shield: { key: 'knight',    walk: 'Walking_B', idle: 'Blocking', attack: 'Block_Attack', style: 'shield', duration: 0.68 },
  archer: { key: 'rogue',     walk: 'Walking_A', idle: 'Idle', attack: '1H_Ranged_Shoot', style: 'ranged', duration: 0.52 },
  mage:   { key: 'mage',      walk: 'Walking_A', idle: 'Idle', attack: 'Spellcast_Shoot', style: 'magic', duration: 0.74 },
  bomber: { key: 'hooded',    walk: 'Running_A', idle: 'Idle', attack: 'Throw', style: 'throw', duration: 0.62 },
  prism:  { key: 'barbarian', walk: 'Walking_A', idle: '2H_Melee_Idle', attack: '2H_Melee_Attack_Chop', style: 'heavy', duration: 0.78 }
}
const HERO_MODEL = {
  // Blaze is auto-rigged at runtime for a signature flame slash, hit recoil and fall.
  blaze:  { key: 'blaze', scale: 0.90, walk: '', idle: '', attack: '', style: 'flame', duration: 0.82 },
  volt:   { key: 'rogue', walk: 'Running_A', idle: 'Idle', attack: 'Dualwield_Melee_Attack_Slice', style: 'dual', duration: 0.58 },
  bruno:  { key: 'knight', walk: 'Walking_A', idle: 'Blocking', attack: 'Block_Attack', style: 'shield', duration: 0.68 }
}

function animationAudit() {
  const missing = []
  for (const [type, cfg] of Object.entries(UNIT_MODEL)) {
    const model = MODELS[cfg.key]
    if (!model) { missing.push(`${type}: model ${cfg.key} not loaded`); continue }
    const required = [cfg.idle, cfg.walk, cfg.attack, ...(cfg.key === 'blaze' ? [] : ['Hit_A', 'Hit_B', 'Death_A']), ...(type === 'shield' ? ['Block_Hit'] : [])]
    for (const clip of required) {
      if (clip && !model.animations.some((animation) => animation.name === clip)) missing.push(`${type}: missing clip ${clip}`)
    }
  }
  for (const [hero, cfg] of Object.entries(HERO_MODEL)) {
    const model = MODELS[cfg.key]
    if (!model) { missing.push(`${hero}: model ${cfg.key} not loaded`); continue }
    const required = [cfg.idle, cfg.walk, cfg.attack, ...(cfg.key === 'blaze' ? [] : ['Hit_A', 'Hit_B', 'Death_A']), ...(hero === 'bruno' ? ['Block_Hit'] : [])]
    for (const clip of required) {
      if (clip && !model.animations.some((animation) => animation.name === clip)) missing.push(`${hero}: missing clip ${clip}`)
    }
  }
  return missing
}

function hitClipFor(unit) {
  const actions = unit.anim?.actions || {}
  if ((unit.type === 'shield' || unit.heroKey === 'bruno') && actions.Block_Hit) return 'Block_Hit'
  const preferred = unit.hitCount % 2 === 0 ? 'Hit_A' : 'Hit_B'
  return actions[preferred] ? preferred : (actions.Hit_A ? 'Hit_A' : 'Hit_B')
}

function attackReleasePoint(unit) {
  if (unit.attackStyle === 'magic' || unit.attackStyle === 'ranged' || unit.attackStyle === 'throw') return 0.40
  if (unit.attackStyle === 'heavy' || unit.attackStyle === 'shield') return 0.38
  return unit.attackStyle === 'flame' ? 0.34 : 0.32
}

function startAttackAnimation(unit, pendingAttack = null) {
  const action = unit.anim?.actions?.[unit.cfg.attack]
  const clipDuration = action?.getClip?.().duration || 0
  const duration = clamp(unit.cfg.duration || unit.atkAnimDuration || 0.62, 0.42, 1.1)
  unit.atkAnimDuration = duration
  unit.atkAnimT = duration
  unit.pendingAttack = pendingAttack
  unit.attackReleased = !pendingAttack
  unit.attackReleaseAt = attackReleasePoint(unit)
  unit.hitClipActive = false
  unit.attackSerial++
  if (action) {
    playClip(unit.anim, unit.cfg.attack, 0.07, true, true, clipDuration / duration || 1)
  }
  unit.animState = 'attack'
}

function spawnAttackArc(unit) {
  const parent = unit.visualRoot || unit.mesh
  const style = unit.attackStyle
  const flame = style === 'flame'
  const color = flame ? 0xff6a1a : unit.team === 0 ? 0x63e6be : 0xff4f7d
  const core = flame ? 0xffe47a : unit.team === 0 ? 0xe5fff8 : 0xffdce5
  const modelHeight = unit.rig?.height || (unit.isHero ? 2.4 : 2.0)
  const ranged = style === 'magic' || style === 'ranged' || style === 'throw'
  const lifetime = flame ? 0.42 : 0.32
  const effect = new THREE.Group()
  effect.position.set(modelHeight * 0.20, modelHeight * 0.67, modelHeight * 0.30)
  effect.rotation.z = flame ? -0.98 : -0.72
  effect.userData = { life: lifetime, duration: lifetime, baseRotation: effect.rotation.z, style, unit }

  const glowMaterial = (hex, opacity = 0.9, wireframe = false) => new THREE.MeshBasicMaterial({
    color: hex, transparent: true, opacity, wireframe, side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, toneMapped: false
  })
  if (ranged) {
    const auraMat = glowMaterial(color, 0.7, true)
    const aura = new THREE.Mesh(new THREE.IcosahedronGeometry(modelHeight * 0.20, 1), auraMat)
    aura.position.set(0, 0, modelHeight * 0.17)
    aura.userData.baseOpacity = auraMat.opacity
    effect.add(aura)
    const pulseMat = glowMaterial(core, 0.95)
    const pulse = new THREE.Mesh(new THREE.IcosahedronGeometry(modelHeight * 0.12, 1), pulseMat)
    pulse.position.copy(aura.position)
    pulse.userData.baseOpacity = pulseMat.opacity
    effect.add(pulse)
  } else {
    const layers = flame ? [
      { radius: 0.47, tube: 0.040, color },
      { radius: 0.39, tube: 0.026, color: core, rotation: 0.08 },
      { radius: 0.57, tube: 0.016, color: 0xffffd0, rotation: -0.06 }
    ] : style === 'dual' ? [
      { radius: 0.43, tube: 0.034, color, rotation: -0.14 },
      { radius: 0.41, tube: 0.022, color: core, rotation: 0.82 }
    ] : [
      { radius: style === 'heavy' ? 0.52 : 0.44, tube: 0.034, color },
      { radius: style === 'heavy' ? 0.40 : 0.32, tube: 0.020, color: core, rotation: 0.10 }
    ]
    for (const layer of layers) {
      const material = glowMaterial(layer.color, 0.96)
      const arc = new THREE.Mesh(new THREE.TorusGeometry(modelHeight * layer.radius, modelHeight * layer.tube, 8, 32, Math.PI * 1.18), material)
      arc.rotation.z = layer.rotation || 0
      arc.position.z = modelHeight * (layer.radius > 0.5 ? 0.12 : 0.16)
      arc.userData.baseOpacity = material.opacity
      effect.add(arc)
    }
    const sparkMaterial = glowMaterial(core, 0.96)
    const spark = new THREE.Mesh(new THREE.OctahedronGeometry(modelHeight * 0.075, 0), sparkMaterial)
    spark.position.set(modelHeight * 0.35, modelHeight * 0.10, modelHeight * 0.20)
    spark.userData.baseOpacity = sparkMaterial.opacity
    effect.add(spark)
  }
  effect.traverse((object) => { if (object.isMesh) object.renderOrder = 5 })
  parent.add(effect)
  attackEffects.push(effect)
}

function releaseAttack(unit) {
  const attack = unit.pendingAttack
  if (!attack || !unit.alive) return
  unit.pendingAttack = null
  unit.attackReleased = true
  spawnAttackArc(unit)

  const { target, raw, cryMul, crit } = attack
  const from = unit.mesh.position.clone()
  if (unit.suicide) {
    sfx.boom(); addShake(0.26, 0.28)
    burst(unit.mesh.position, 0xff922b, 18, 5)
    for (const other of units) {
      if (!other.alive || other.team === unit.team) continue
      if (other.mesh.position.distanceTo(unit.mesh.position) < 2.0) damageUnit(other, raw, from)
    }
    if (target.isCrystal) damageCrystal(target.team, raw * 0.5)
    unit.hp = 0
    killUnit(unit, 0.46)
    burst(unit.mesh.position, 0x2b2140, 8, 3)
    return
  }

  if (unit.range > 1.6) {
    const muzzle = from.clone().setY(1.2)
    const destination = target.isCrystal ? target.pos : target.mesh.position.clone().setY(0.9)
    spawnProjectile(muzzle, destination, unit.team === 0 ? 0x63e6be : 0xff8fa3, () => {
      if (target.isCrystal) { damageCrystal(target.team, raw * cryMul); return }
      if (!target.alive) return
      damageUnit(target, raw, from)
      if (crit) popText(target.mesh.position, 'CRIT!', '#ffd43b', 0.9)
      if (unit.aoe) for (const other of units) {
        if (!other.alive || other.team === unit.team || other === target) continue
        if (other.mesh.position.distanceTo(target.mesh.position) < unit.aoe) damageUnit(other, raw * 0.55, from)
      }
    })
    beep(520, 0.04, 'triangle', 0.02)
  } else {
    unit.lungeT = 0.14
    sfx.hit()
    if (target.isCrystal) damageCrystal(target.team, raw * cryMul)
    else if (target.alive) {
      damageUnit(target, raw, from)
      if (crit) popText(target.mesh.position, 'CRIT!', '#ffd43b', 0.9)
    }
  }
}

function disposeAttackEffect(effect) {
  effect.parent?.remove(effect)
  effect.traverse((object) => {
    object.geometry?.dispose()
    if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose())
    else object.material?.dispose()
  })
}

function updateAttackEffects(dt) {
  for (let i = attackEffects.length - 1; i >= 0; i--) {
    const effect = attackEffects[i]
    const state = effect.userData
    state.life -= dt
    const progress = clamp(1 - state.life / state.duration, 0, 1)
    effect.rotation.z = state.baseRotation + progress * (state.style === 'flame' ? 2.8 : 1.9)
    const scale = 0.72 + progress * 0.58
    effect.scale.set(scale, scale, 0.8 + progress * 0.45)
    effect.traverse((object) => {
      if (object.isMesh && object.material) object.material.opacity = object.userData.baseOpacity * (1 - progress) * (0.78 + Math.sin(progress * Math.PI) * 0.22)
    })
    if (state.life <= 0) {
      disposeAttackEffect(effect)
      attackEffects.splice(i, 1)
    }
  }
}

function applyUnitPose(unit, time) {
  const root = unit.visualRoot
  const rest = unit.visualRest
  const phase = unit.mesh.userData.phase || 0
  const attackProgress = unit.atkAnimT > 0 ? clamp(1 - unit.atkAnimT / unit.atkAnimDuration, 0, 1) : null
  const hitProgress = unit.hitT > 0 ? clamp(1 - unit.hitT / unit.hitDuration, 0, 1) : null
  const deathProgress = !unit.alive && unit.deathT != null ? clamp(unit.deathT / (unit.deathDuration || 0.55), 0, 1) : null
  const moving = unit.moving && unit.alive
  const cycle = time * (moving ? 10 : 1.9) + phase
  let pitch = moving ? 0.075 : Math.sin(cycle) * 0.018
  let roll = moving ? Math.sin(cycle) * 0.035 : 0
  let twist = moving ? Math.sin(cycle) * 0.045 : 0
  let advance = moving ? 0.025 + Math.sin(cycle) * 0.018 : 0
  let scale = 1 + Math.sin(cycle * 0.5) * 0.006

  if (attackProgress != null) {
    const windup = 1 - smooth(attackProgress / 0.27)
    const strike = Math.sin(Math.PI * smooth((attackProgress - 0.18) / 0.56))
    const recover = smooth((attackProgress - 0.68) / 0.32)
    const impact = unit.attackStyle === 'heavy' || unit.attackStyle === 'flame' ? 1.25 : 1
    pitch += -0.12 * windup + 0.27 * strike * impact - 0.035 * recover
    roll += (unit.attackStyle === 'dual' ? 0.22 : 0.12) * strike * (unit.team === 0 ? 1 : -1)
    twist += (unit.attackStyle === 'dual' ? 0.34 : 0.2) * strike
    advance += -0.045 * windup + 0.21 * strike * impact
    scale += 0.035 * strike * impact
  }
  if (hitProgress != null) {
    const recoil = Math.sin(Math.PI * hitProgress)
    pitch -= 0.23 * recoil
    roll += unit.hitSide * 0.19 * recoil
    twist -= unit.hitSide * 0.12 * recoil
    advance -= 0.065 * recoil
  }
  if (deathProgress != null) {
    const fall = smooth(deathProgress)
    pitch -= 0.34 * fall
    roll += 1.12 * fall * (unit.hitSide || 1)
    advance -= 0.09 * fall
    scale *= 1 - 0.12 * fall
  }

  if (root === unit.mesh) {
    root.rotation.x = rest.rotation.x + pitch
    root.rotation.z = rest.rotation.z + roll
    root.scale.copy(rest.scale).multiplyScalar(scale)
  } else {
    root.position.copy(rest.position)
    root.position.y -= deathProgress == null ? 0 : smooth(deathProgress) * 0.055
    root.position.z += advance
    root.rotation.set(rest.rotation.x + pitch, rest.rotation.y + twist, rest.rotation.z + roll)
    root.scale.copy(rest.scale).multiplyScalar(scale)
  }

  if (unit.rig) {
    poseBlaze(unit.rig, {
      time,
      phase,
      moving,
      attackProgress,
      hitProgress,
      hitSide: unit.hitSide,
      deathProgress
    })
  }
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
const attackEffects = []
let crystals = [null, null]
let lobbyShowcaseUnit = null
let lobbyPodium = null
let lobbyPodiumRing = null

const WEAPON_OF = { sword: 'sword', shield: 'shield', archer: 'bow', mage: 'staff', bomber: 'bomb', prism: 'sword' }

function spawnUnit(team, type, c, l, star = 1, isHero = false, heroKey = 'blaze') {
  const def = isHero ? HERO[heroKey] : UNIT[type]
  const skin = isHero ? SAVE.heroes[heroKey].skin : null
  let bodyColor = isHero ? skin.body : def.color
  if (!isHero && team === 1) bodyColor = new THREE.Color(def.color).lerp(new THREE.Color(0xc2255c), 0.34).getHex()
  const cfg = isHero ? (HERO_MODEL[heroKey] || HERO_MODEL.blaze) : (UNIT_MODEL[type] || UNIT_MODEL.sword)
  const inst = instantiateModel(cfg.key, team)
  let mesh
  let visualRoot
  let mixer = null, anim = null
  if (inst) {
    mesh = new THREE.Group()
    mesh.userData = { phase: Math.random() * Math.PI * 2 }
    const s = isHero ? (cfg.scale ?? 0.62) : (def.big ? 0.56 : 0.50)
    inst.root.scale.setScalar(s)
    mesh.add(inst.root)
    visualRoot = inst.root
    mixer = inst.mixer
    anim = inst
    playClip(inst, cfg.idle || 'Idle', 0)
  } else {
    const characterScale = isHero ? 1.52 : (def.big ? 1.30 : 1.02)
    const character = makeChibi({
      bodyColor,
      hair: isHero ? skin.hair : (team === 0 ? 0x8a5a3b : 0x6b2242),
      acc: isHero ? skin.acc : (type === 'mage' ? 'hat' : 'none'),
      scale: characterScale,
      weapon: WEAPON_OF[type] || 'sword',
      team, hero: isHero
    })
    mesh = new THREE.Group()
    mesh.userData = { phase: character.userData.phase, weaponMesh: character.userData.weaponMesh }
    mesh.add(character)
    visualRoot = character
  }
  visualRoot = visualRoot || mesh
  if (mesh.userData.phase == null) mesh.userData.phase = Math.random() * Math.PI * 2
  const visualRest = { position: visualRoot.position.clone(), rotation: visualRoot.rotation.clone(), scale: visualRoot.scale.clone() }

  const starMul = 1 + 0.34 * (star - 1)
  let hp = def.hp, dmg = def.dmg, spd = def.spd, range = def.range, atk = def.atk, crit = 0.1
  if (isHero) {
    const st = heroStats(heroKey)
    hp = st.hp; dmg = st.dmg; spd = st.spd; range = st.range; atk = st.atk; crit = st.crit
  }
  const unit = {
    team, type: isHero ? 'hero' : type, isHero, heroKey,
    mesh, star, mixer, anim, cfg, modelKey: inst?.modelKey || null, visualRoot, visualRest, rig: inst?.rig || null,
    attackStyle: cfg.style || (isHero ? heroKey : type), atkAnimDuration: cfg.duration || 0.62,
    animState: 'idle', atkAnimT: 0, attackSerial: 0, attackReleaseAt: 0, attackReleased: true, pendingAttack: null,
    hitT: 0, hitDuration: 0, hitSide: 1, hitCount: 0, hitClip: 'Hit_A', hitClipActive: false,
    deathT: null, deathDuration: 0.55,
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

function ensureLobbyPodium() {
  if (lobbyPodium) return
  const stage = new THREE.Group()
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x172534, metalness: 0.78, roughness: 0.28, emissive: 0x06131c, emissiveIntensity: 0.42 })
  const goldEdge = new THREE.MeshStandardMaterial({ color: 0xd6ad66, metalness: 0.8, roughness: 0.24, emissive: 0x68431e, emissiveIntensity: 0.22 })
  const top = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.48, 0.22, 48), darkMetal)
  top.position.y = -0.08
  top.castShadow = true
  top.receiveShadow = true
  stage.add(top)
  const lip = new THREE.Mesh(new THREE.TorusGeometry(1.29, 0.052, 8, 48), goldEdge)
  lip.rotation.x = Math.PI / 2
  lip.position.y = 0.035
  stage.add(lip)
  const circuit = new THREE.Mesh(new THREE.TorusGeometry(0.94, 0.025, 6, 48),
    new THREE.MeshBasicMaterial({ color: 0x55d8cb, transparent: true, opacity: 0.7, toneMapped: false }))
  circuit.rotation.x = Math.PI / 2
  circuit.position.y = 0.045
  stage.add(circuit)
  lobbyPodiumRing = new THREE.Group()
  for (let i = 0; i < 4; i++) {
    const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0),
      new THREE.MeshBasicMaterial({ color: i % 2 ? 0xe5bd72 : 0x55d8cb, toneMapped: false }))
    const angle = (i / 4) * Math.PI * 2
    shard.position.set(Math.cos(angle) * 1.54, 0.03, Math.sin(angle) * 1.1)
    shard.scale.set(0.68, 1.25, 0.68)
    lobbyPodiumRing.add(shard)
  }
  stage.add(lobbyPodiumRing)
  stage.position.set(0, 0, 0)
  scene.add(stage)
  lobbyPodium = stage
}

function placeLobbyShowcase() {
  if (!lobbyShowcaseUnit) return
  ensureLobbyPodium()
  const { w, h } = stageSize()
  const portraitLayout = w / h < 0.78
  const x = portraitLayout ? 0 : 2.35
  const z = portraitLayout ? 0.3 : 0.12
  lobbyShowcaseUnit.mesh.position.set(x, 0, z)
  lobbyShowcaseUnit.mesh.rotation.set(0, portraitLayout ? 0 : 0.12, 0)
  lobbyShowcaseUnit.mesh.scale.setScalar(portraitLayout ? 1.28 : 1.9)
  lobbyPodium.position.set(x, 0, z)
  lobbyPodium.scale.setScalar(portraitLayout ? 0.74 : 1)
}

function refreshLobbyShowcase(heroId = SAVE.heroId) {
  if (G.phase !== 'menu' || !$('battle').classList.contains('lobby-mode')) return
  if (lobbyShowcaseUnit) removeUnit(lobbyShowcaseUnit)
  lobbyShowcaseUnit = spawnUnit(0, 'hero', 2, 2, 1, true, heroId)
  lobbyShowcaseUnit.mesh.userData.lobbyShowcase = true
  lobbyShowcaseUnit.moving = false
  if (lobbyShowcaseUnit.anim) playClip(lobbyShowcaseUnit.anim, lobbyShowcaseUnit.cfg.idle || 'Idle', 0)
  ensureLobbyPodium()
  placeLobbyShowcase()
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
const CAM_DIR = new THREE.Vector3(0, 1.14, Number(_q.get('pitch') || 0.72)).normalize()
let camZoom = 1
const camTarget = new THREE.Vector3(0, 0.15, 0)
const camDesired = new THREE.Vector3()

function stageSize() {
  const el = $('stage')
  const r = el ? el.getBoundingClientRect() : { width: innerWidth, height: innerHeight }
  return { w: Math.max(120, r.width), h: Math.max(120, r.height) }
}

function isLobbyView() {
  return $('battle').classList.contains('lobby-mode')
}

function safeArea() {
  const st = stageSize()
  if (isLobbyView()) return { w: st.w, h: st.h, th: 0, bh: 0, safeH: st.h, safeCY: st.h / 2 }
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
  [-HALF_X - 0.9, 0.12, -HALF_Z - 0.72], [HALF_X + 0.9, 0.12, -HALF_Z - 0.72],
  [-HALF_X - 0.9, 0.12, HALF_Z + 0.72], [HALF_X + 0.9, 0.12, HALF_Z + 0.72],
  [0, 0.12, HALF_Z + 0.72], [0, 0.12, -HALF_Z - 0.72],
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

function fitLobbyCamera() {
  const { w, h } = stageSize()
  const portraitLayout = w / h < 0.78
  camera.aspect = w / h
  camera.position.set(portraitLayout ? 0 : 0.05, portraitLayout ? 3.75 : 4.35, portraitLayout ? 10.8 : 13.4)
  camTarget.set(0, portraitLayout ? 1.4 : 1.88, 0)
  camera.lookAt(camTarget)
  camera.updateProjectionMatrix()
  camDesired.copy(camera.position)
  camKey = ''
}

function fitCamera() {
  if (isLobbyView()) {
    fitLobbyCamera()
    placeLobbyShowcase()
    return
  }
  const { s } = computeCameraFit(camZoom)
  camera.position.copy(camDesired)
  camera.lookAt(camTarget)
  camera.updateProjectionMatrix()
  applyShift(s)
}

let camKey = ''
function updateCamera(dt) {
  if (isLobbyView()) return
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
  coins: 0, dmgBuff: 1, eDmgBuff: 1, crystalDmg: 1, extraSpin: false,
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
  const hero = HERO[G.playerHero]
  $('pAva').innerHTML = portrait(G.playerHero, 34)
  $('eAva').innerHTML = portrait(G.enemyHero, 34)
  $('pName').textContent = hero.name
  for (const k of Object.keys(G.spells)) {
    const el = document.querySelector(`[data-spell="${k}"]`)
    if (el) {
      el.classList.toggle('off', G.spells[k] <= 0)
      el.disabled = G.spells[k] <= 0
    }
  }
  const timer = $('timerLabel')
  if (timer) timer.textContent = fa(Math.max(0, Math.ceil(G.phase === 'plan' ? G.timer : G.combatTime || 0))) + ' ثانیه'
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
  const count = $('benchCount')
  if (count) count.textContent = fa(G.bench.length)
  if (!G.bench.length) {
    el.innerHTML = '<span class="empty">هنوز سربازی نداری — اسپین بزن</span>'
    return
  }
  el.innerHTML = G.bench.map((b, i) => {
    const u = UNIT[b.type]
    const icon = Object.values(SYMBOLS).find((s) => s.unit === b.type && s.kind === 'unit')
    return `<div class="chipCard ${G.selected === i ? 'sel' : ''}" data-bench="${i}">
      ${b.star > 1 ? `<span class="st" title="رتبه ${fa(b.star)}">${fa(b.star)}</span>` : ''}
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
  G.lastGain = null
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

function snapshotSpinState() {
  return {
    bench: G.bench.map((item) => ({ ...item })),
    coins: G.coins,
    dmgBuff: G.dmgBuff,
    spins: G.spins
  }
}

function applySpinReward(reward, multiplier = 1) {
  if (reward.kind === 'unit') {
    let added = false
    for (let i = 0; i < multiplier && G.bench.length < MAX_BENCH; i++) {
      G.bench.push({ type: reward.unitType, star: reward.star })
      added = true
    }
    return added
  }
  if (reward.kind === 'coins') G.coins += reward.amount * multiplier
  else if (reward.kind === 'damage') G.dmgBuff += reward.amount * multiplier
  else if (reward.kind === 'spins') G.spins += reward.amount * multiplier
  return true
}

function settle() {
  const { wins, pairs, winCells, scatter } = evalGrid(grid)
  renderReels(winCells)
  const snapshot = snapshotSpinState()
  const rewards = []
  const unitCount = {}

  for (const win of wins) {
    const def = SYMBOLS[win.sym]
    if (win.sym === 'joker' || def.kind === 'unit') {
      const type = win.sym === 'joker' ? 'prism' : def.unit
      unitCount[type] = (unitCount[type] || 0) + 1
    } else if (def.kind === 'coin') {
      rewards.push({ kind: 'coins', amount: 18 })
    } else if (def.kind === 'buff') {
      rewards.push({ kind: 'damage', amount: 0.06 })
    } else if (def.kind === 'energy') {
      rewards.push({ kind: 'spins', amount: 1 })
    }
  }
  for (const [unitType, count] of Object.entries(unitCount)) {
    rewards.push({ kind: 'unit', unitType, star: Math.min(3, count) })
  }
  if (pairs.length) rewards.push({ kind: 'coins', amount: pairs.length * 4 })
  if (scatter.coinBonus) rewards.push({ kind: 'coins', amount: scatter.coinBonus })
  if (scatter.jackpot) rewards.push({ kind: 'unit', unitType: 'prism', star: 3 })

  const accepted = rewards.filter((reward) => applySpinReward(reward))
  if (accepted.length) sfx.land()

  const coinTotal = accepted.filter((reward) => reward.kind === 'coins').reduce((sum, reward) => sum + reward.amount, 0)
  const unitNames = [...new Set(accepted.filter((reward) => reward.kind === 'unit').map((reward) => UNIT[reward.unitType].name))]
  const rewardSummary = [
    ...unitNames,
    coinTotal ? `+${fa(coinTotal)} سکه` : '',
    accepted.some((reward) => reward.kind === 'damage') ? 'دمیج بیشتر' : '',
    accepted.some((reward) => reward.kind === 'spins') ? 'اسپین اضافه' : ''
  ].filter(Boolean).join(' · ')

  if (scatter.jackpot) {
    banner('JACKPOT!', accepted.some((reward) => reward.kind === 'unit' && reward.unitType === 'prism') ? '۴ جوکر — پریزم رتبه ۳' : '۴ جوکر — صف نیروها پر است', 1900)
    sfx.jackpot(); addShake(0.3, 0.5)
  } else if (wins.length >= 3) {
    banner('خط بزرگ!', fa(wins.length) + ' خط برد', 1300); sfx.jackpot()
  } else if (accepted.length) {
    banner(wins.length ? 'خط!' : 'پاداش پراکنده', rewardSummary || 'پاداش گرفتی', 1200)
  } else {
    banner('بدون پاداش', G.bench.length >= MAX_BENCH ? 'صف نیروها پر است' : 'شانس بعدی', 1000)
  }

  G.lastGain = accepted.length ? { snapshot, rewards: accepted } : null
  G.riskOpen = Boolean(G.lastGain)
  renderBench(); updateHUD()
}

function nudge() {
  if (G.phase !== 'plan' || G.nudges <= 0 || spinning) return
  G.riskOpen = false
  G.lastGain = null
  const col = selectedCol == null ? Math.floor(Math.random() * 3) : selectedCol
  const a = grid[col * 3], b = grid[col * 3 + 1], c = grid[col * 3 + 2]
  grid[col * 3] = c; grid[col * 3 + 1] = a; grid[col * 3 + 2] = b
  G.nudges--
  selectedCol = null
  document.querySelectorAll('.cell').forEach((el) => el.classList.remove('chosen'))
  renderReels()
  sfx.land()
  setTimeout(() => {
    const { winCells } = evalGrid(grid)
    renderReels(winCells)
    settle()
  }, 200)
  updateHUD()
}

function risk() {
  if (!G.riskOpen || spinning) return
  G.riskOpen = false
  const pending = G.lastGain
  G.lastGain = null
  if (!pending) { updateHUD(); return }
  const won = Math.random() < 0.55
  if (won) {
    for (const reward of pending.rewards) applySpinReward(reward)
    banner('RISK برنده!', 'جایزه دو برابر شد', 1400)
    sfx.jackpot(); addShake(0.16, 0.25)
  } else {
    G.bench = pending.snapshot.bench.map((item) => ({ ...item }))
    G.coins = pending.snapshot.coins
    G.dmgBuff = pending.snapshot.dmgBuff
    G.spins = pending.snapshot.spins
    banner('RISK باخت', 'پاداش اسپین از دست رفت', 1200)
    beep(150, 0.25, 'sawtooth', 0.05)
  }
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
  if (u === lobbyShowcaseUnit) lobbyShowcaseUnit = null
  u.pendingAttack = null
  for (let i = attackEffects.length - 1; i >= 0; i--) {
    if (attackEffects[i].userData.unit === u) {
      disposeAttackEffect(attackEffects[i])
      attackEffects.splice(i, 1)
    }
  }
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
    for (const u of units) if (u.team === 1 && u.alive) { u.slowT = 6; popText(u.mesh.position, 'کند', '#74c0fc', 0.8) }
    banner('انجماد', 'دشمنان کند شدند', 1100)
  }
  sfx.spell()
  for (const u of units) {
    if (u.team !== 0 || !u.alive) continue
    if (u.anim && u.anim.actions['Spellcast_Raise']) {
      const action = u.anim.actions['Spellcast_Raise']
      const duration = 0.75
      playClip(u.anim, 'Spellcast_Raise', 0.08, true, true, action.getClip().duration / duration || 1)
      u.animState = 'attack'
      u.atkAnimDuration = duration
      u.atkAnimT = duration
      u.pendingAttack = null
      u.attackReleased = true
      u.hitClipActive = false
    }
  }
  sfx.land(); updateHUD()
}

/* =========================================================
   ROUND FLOW
   ========================================================= */
function enterLobbyScene() {
  const battle = $('battle')
  battle.classList.remove('on')
  battle.classList.add('lobby-mode')
  renderer.setClearColor(0x000000, 0)
  scene.background = null
  boardGroup.visible = false
  for (const crystal of crystals) if (crystal) crystal.visible = false
  if (lobbyPodium) lobbyPodium.visible = true
}

function enterBattleScene() {
  const battle = $('battle')
  battle.classList.remove('lobby-mode')
  renderer.setClearColor(0x090b18, 1)
  scene.background = new THREE.Color(0x090b18)
  boardGroup.visible = true
  for (const crystal of crystals) if (crystal) crystal.visible = true
  if (lobbyPodium) lobbyPodium.visible = false
}

function startMatch() {
  G.round = 1; G.pCrystal = CRYSTAL_HP; G.eCrystal = CRYSTAL_HP
  G.coins = 0; G.dmgBuff = 1; G.eDmgBuff = 1; G.crystalDmg = 1
  G.extraSpin = false
  G.riskOpen = false; G.lastGain = null
  G.spells = { heal: 1, thunder: 1, freeze: 1 }
  G.playerHero = SAVE.heroId
  G.enemyHero = pick(Object.keys(HERO).filter((k) => k !== G.playerHero))
  enterBattleScene()
  $('battle').classList.add('on')
  $('eAva').innerHTML = portrait(G.enemyHero, 34)
  $('eName').textContent = 'حریف'
  startPlanning()
  // The battle container was hidden at boot, so resize the renderer after revealing it.
  onResize()
}

function startPlanning() {
  G.phase = 'plan'
  G.timer = PLAN_TIME
  G.spins = 4 + (G.extraSpin ? 1 : 0); G.nudges = 2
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
  { icon: 'bolt', name: 'اسپین اضافه', desc: 'از راند بعد، ۱ اسپین بیشتر', apply: () => { G.extraSpin = true } },
  { icon: 'sword', name: 'تیزی سلاح', desc: 'همه‌ی سربازها +۱۵٪ دمیج', apply: () => { G.dmgBuff += 0.15 } },
  { icon: 'gem', name: 'کریستال مقاوم', desc: 'کریستال تو +۳۵ جان', apply: () => { G.pCrystal = Math.min(CRYSTAL_HP + 60, G.pCrystal + 35) } },
  { icon: 'card', name: 'شانس بیشتر', desc: '+۲ نَج', apply: () => { G.nudges += 2 } },
  { icon: 'coin', name: 'کیسه سکه', desc: '+۶۰ سکه', apply: () => { G.coins += 60 } },
  { icon: 'wound', name: 'زخم کاری', desc: 'آسیب به کریستال +۲۰٪', apply: () => { G.crystalDmg = (G.crystalDmg || 1) * 1.2 } },
  { icon: 'spell', name: 'طلسم تازه', desc: 'همه‌ی طلسم‌ها پر می‌شوند', apply: () => { G.spells = { heal: 1, thunder: 1, freeze: 1 } } }
]

function showUpgrades() {
  const cards = [...MID_UPGRADES].sort(() => Math.random() - 0.5).slice(0, 3)
  $('upSub').textContent = 'راند ' + fa(G.round) + ' — یک کارت انتخاب کن'
  $('upCards').innerHTML = cards.map((c, i) =>
    `<div class="upCard" data-up="${i}"><div class="ic2">${uiIcon(c.icon)}</div><b>${c.name}</b><span>${c.desc}</span></div>`).join('')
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
  const draw = Math.abs(G.pCrystal - G.eCrystal) < 0.001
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
  $('resultMark').innerHTML = uiIcon(draw ? 'tie' : win ? 'trophy' : 'skull', 'resultIcon')
  $('resTitle').textContent = draw ? 'مساوی' : win ? 'پیروزی!' : 'شکست'
  $('resSub').innerHTML = `${win ? '+' : ''}${fa(rp)} RP <span class="resultRewardIcon">${uiIcon('coin')}</span> ${fa(coins)} سکه · کریستال تو ${fa(Math.round(G.pCrystal))} از ${fa(Math.round(G.eCrystal))}`
  $('resList').innerHTML = `
    <div class="resRow ${win ? 'win' : ''}"><span class="resultFighter"><span class="resultHeroPortrait">${portrait(G.playerHero, 24)}</span>${HERO[G.playerHero].name}</span><span>${fa(Math.round(G.pCrystal))} از ${fa(CRYSTAL_HP)}</span></div>
    <div class="resRow"><span class="resultFighter"><span class="resultHeroPortrait">${portrait(G.enemyHero, 24)}</span>حریف</span><span>${fa(Math.round(G.eCrystal))} از ${fa(CRYSTAL_HP)}</span></div>
    <div class="resRow"><span class="resultLabel">${uiIcon('trophy')} لول</span><span>${fa(SAVE.level)}</span></div>
    <div class="resRow"><span class="resultLabel">${uiIcon('spark')} RP</span><span>${fa(SAVE.rp)}</span></div>`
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

function killUnit(u, durationOverride = null) {
  if (!u.alive) return
  u.alive = false
  u.hp = 0
  u.moving = false
  u.pendingAttack = null
  u.atkAnimT = 0
  u.hitT = 0
  u.hitClipActive = false
  u.deathT = 0
  const deathAction = u.anim?.actions?.Death_A
  const clipDuration = deathAction?.getClip?.().duration || 0
  u.deathDuration = durationOverride || (clipDuration ? clamp(clipDuration, 0.55, 1.35) : 0.58)
  if (deathAction) playClip(u.anim, 'Death_A', 0.06, true, true, clipDuration / u.deathDuration || 1)
  u.animState = 'dead'
}

function startHitAnimation(u, fromPos) {
  u.hitCount++
  const preferredSide = u.hitCount % 2 ? 1 : -1
  if (fromPos?.isVector3) {
    const incoming = fromPos.clone().sub(u.mesh.position).applyAxisAngle(new THREE.Vector3(0, 1, 0), -u.mesh.rotation.y)
    u.hitSide = Math.sign(incoming.x) || preferredSide
  } else u.hitSide = preferredSide

  const interruptedAttack = u.atkAnimT > 0
  u.hitClip = hitClipFor(u)
  const hitAction = u.anim?.actions?.[u.hitClip]
  const clipDuration = hitAction?.getClip?.().duration || 0
  u.hitDuration = hitAction ? clamp(clipDuration * 0.55, 0.30, 0.52) : 0.36
  u.hitT = u.hitDuration
  u.hitClipActive = false
  if (!interruptedAttack && hitAction) {
    playClip(u.anim, u.hitClip, 0.035, true, true, clipDuration / u.hitDuration || 1)
    u.hitClipActive = true
    u.animState = 'hit'
  }
}

function damageUnit(u, amount, fromPos = null) {
  if (!u.alive) return
  const dmg = Math.max(2, Math.round(amount - u.armor * 0.6))
  u.hp = Math.max(0, u.hp - dmg)
  u.flash = 0.14
  popText(u.mesh.position, dmg, u.team === 0 ? '#ffb3c1' : '#ffe8a3', dmg > 24 ? 1.05 : 0.85)
  burst(u.mesh.position, u.team === 0 ? 0x63e6be : 0xff8fa3, 3, 2)
  if (u.hp <= 0) {
    killUnit(u)
    burst(u.mesh.position, 0xffd43b, 12, 3.6)
    addShake(0.08, 0.12)
  } else startHitAnimation(u, fromPos)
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
  if (u.atkTimer > 0 || !u.alive) return
  u.atkTimer = u.atk
  const from = u.mesh.position.clone()
  const tp = target.isCrystal ? target.pos : target.mesh.position
  u.mesh.rotation.y = Math.atan2(tp.x - from.x, tp.z - from.z)

  const crit = Math.random() < u.crit
  const raw = u.dmg * (u.buff || 1) * (crit ? 1.7 : 1)
  const cryMul = u.team === 0 ? (G.crystalDmg || 1) : 1
  startAttackAnimation(u, { target, raw, cryMul, crit })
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
function updateUnitAnimation(unit, dt, time) {
  if (!unit.alive) {
    if (unit.deathT >= unit.deathDuration) { unit.mesh.visible = false; return }
    unit.deathT = Math.min(unit.deathDuration, (unit.deathT || 0) + dt)
    if (unit.mixer) unit.mixer.update(dt)
    applyUnitPose(unit, time)
    if (unit.deathT >= unit.deathDuration) unit.mesh.visible = false
    return
  }

  unit.atkAnimT = Math.max(0, unit.atkAnimT - dt)
  unit.hitT = Math.max(0, unit.hitT - dt)
  if (unit.pendingAttack && !unit.attackReleased) {
    const progress = clamp(1 - unit.atkAnimT / unit.atkAnimDuration, 0, 1)
    if (progress >= unit.attackReleaseAt) releaseAttack(unit)
  }

  if (unit.mixer) {
    if (unit.hitClipActive && unit.hitT > 0) {
      unit.animState = 'hit'
    } else if (unit.atkAnimT > 0) {
      if (unit.animState !== 'attack') {
        playClip(unit.anim, unit.cfg.attack, 0.06, true)
        unit.animState = 'attack'
      }
    } else {
      unit.hitClipActive = false
      const nextState = unit.moving ? 'walk' : 'idle'
      if (unit.animState !== nextState) {
        const clip = unit.moving ? unit.cfg.walk : unit.cfg.idle
        playClip(unit.anim, clip, 0.16)
        unit.animState = nextState
      }
    }
    unit.mixer.update(dt)
  } else if (unit.hitT <= 0 && unit.atkAnimT <= 0) {
    unit.animState = unit.moving ? 'walk' : 'idle'
  }

  applyUnitPose(unit, time)
}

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
  // units: locomotion, attack release, hit reaction and death pose
  const t = performance.now() / 1000
  for (const u of units) {
    updateUnitAnimation(u, dt, t)
    if (!u.alive) continue
    const bob = Math.sin(t * 7 + u.mesh.userData.phase) * (u.moving ? 0.055 : 0.02)
    u.mesh.position.y = Math.max(0, bob)
    const flash = u.flash > 0 ? 1.5 : 1
    u.mesh.traverse((o) => { if (o.isMesh && o.material && o.material.emissive && o.material !== OUTLINE_MAT) o.material.emissiveIntensity = (o.material.userData?.baseEm ?? 0) + (flash - 1) })
    if (u.lungeT > 0) u.mesh.position.y += 0.05
    const wp = u.mesh.userData.weaponMesh
    if (wp && wp.userData.spark) wp.userData.spark.material.color.setHex(Math.random() > 0.5 ? 0xffa94d : 0xffd43b)
  }
  updateAttackEffects(dt)
}

function animateFlames(dt) {
  const t = performance.now() / 1000
  if (lobbyPodiumRing) lobbyPodiumRing.rotation.y += dt * 0.22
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
    c.userData.gem.position.y = 1.56 + Math.sin(t * 1.6 + (c.userData.team ? 2 : 0)) * 0.12
    c.userData.ring.rotation.z += dt * 0.6
  }
}

/* =========================================================
   META SCREENS
   ========================================================= */
function renderHome() {
  $('heroStrip').innerHTML = Object.entries(HERO).map(([id, h]) => `
    <button class="hCard ${SAVE.heroId === id ? 'sel' : ''}" data-hero="${id}" type="button" aria-pressed="${SAVE.heroId === id}" aria-label="انتخاب ${h.name}">
      <span class="av" aria-hidden="true">${portrait(id, 42)}</span>
      <span class="heroCardCopy"><span class="nm">${h.name}</span><span class="lv">${h.desc}</span></span>
      <span class="heroCardCheck" aria-hidden="true">${SAVE.heroId === id ? uiIcon('check') : ''}</span>
    </button>`).join('')
  const h = HERO[SAVE.heroId]
  $('hpEmoji').innerHTML = portrait(SAVE.heroId, 42)
  $('homeHeroAvatar').innerHTML = portrait(SAVE.heroId, 72)
  $('hpName').textContent = h.name
  $('hpDesc').textContent = h.desc
  $('hpLv').textContent = fa(SAVE.level)
  $('hpXp').textContent = fa(SAVE.xp) + '/' + fa(SAVE.level * 100)
  $('hpXpBar').style.width = Math.round((SAVE.xp / (SAVE.level * 100)) * 100) + '%'
  $('hRp').textContent = fa(SAVE.rp)
  $('hCoins').textContent = fa(SAVE.coins)
  if ($('storeCoinBalance')) $('storeCoinBalance').textContent = fa(SAVE.coins)
  refreshLobbyShowcase(SAVE.heroId)
  $('heroStrip').querySelectorAll('[data-hero]').forEach((el) => {
    el.onclick = () => {
      if (SAVE.heroId === el.dataset.hero) return
      SAVE.heroId = el.dataset.hero
      saveGame()
      renderHome()
      sfx.click()
    }
  })
}

function requestCoinPurchase(packId) {
  const pack = COIN_PACKS.find((item) => item.id === packId)
  if (!pack) return false
  const detail = Object.freeze({
    packId: pack.id,
    baseCoins: pack.coins,
    bonusCoins: pack.bonus,
    totalCoins: pack.coins + pack.bonus,
    currency: 'ARENA_COIN'
  })
  // Integration hook: a payment adapter may listen for this event and call its own backend.
  // The client never grants coins; the server must verify a purchase before updating the wallet.
  const event = new CustomEvent('slotbrawl:checkout-request', { detail, cancelable: true })
  const unhandled = window.dispatchEvent(event)
  if (unhandled) banner('درگاه پرداخت وصل نیست', 'این بسته فقط پیش‌نمایش است؛ خریدی انجام نشد و سکه‌ای اضافه نشد.', 2200)
  return !unhandled
}

function renderStore() {
  $('storeCoinBalance').textContent = fa(SAVE.coins)
  $('storePacks').innerHTML = COIN_PACKS.map((pack) => {
    const total = pack.coins + pack.bonus
    return `<article class="coinPack ${pack.featured ? 'recommended' : ''}">
      <span class="packBadge">${pack.badge}</span>
      <div class="packTitle">${pack.title}</div>
      <div class="packCoins"><span class="coinEmblem" aria-hidden="true">${uiIcon('coin')}</span><b>${fa(pack.coins)}</b></div>
      <div class="packTotal">${fa(total)} سکه در مجموع</div>
      <div class="packBonus">${pack.bonus ? `+ ${fa(pack.bonus)} سکهٔ هدیه` : 'بستهٔ پایه'}</div>
      <div class="packPrice">قیمت پس از اتصال درگاه</div>
      <button class="buyPackBtn" type="button" data-buy-pack="${pack.id}">خرید سکه</button>
    </article>`
  }).join('')
  $('storePacks').querySelectorAll('[data-buy-pack]').forEach((button) => {
    button.onclick = () => requestCoinPurchase(button.dataset.buyPack)
  })
}

// Public bridge for a future payment adapter. Checkout requests are notifications only;
// this API intentionally does not modify SAVE.coins or claim a transaction succeeded.
window.SlotBrawlStore = Object.freeze({
  getPackages: () => COIN_PACKS.map((pack) => ({ ...pack, totalCoins: pack.coins + pack.bonus })),
  requestCheckout: requestCoinPurchase
})

let quickMatchActive = false

function setOnlineStatus(status, message = '') {
  const statusNode = $('onlineStatus')
  const label = $('onlineStatusText')
  const launchState = $('onlineLaunchState')
  if (!statusNode || !label) return
  const labels = {
    offline: ONLINE_ENDPOINT ? 'آمادهٔ اتصال به سرور' : 'سرور آنلاین پیکربندی نشده',
    ready: 'آمادهٔ اتصال به سرور',
    connecting: 'در حال اتصال به سرور…',
    connected: 'به سرور متصل شد',
    error: 'اتصال به سرور برقرار نشد'
  }
  statusNode.classList.remove('isReady', 'isConnecting', 'isError')
  if (status === 'ready' || status === 'connected') statusNode.classList.add('isReady')
  if (status === 'connecting') statusNode.classList.add('isConnecting')
  if (status === 'error') statusNode.classList.add('isError')
  label.textContent = message || labels[status] || labels.offline
  if (launchState) {
    const configured = Boolean(ONLINE_ENDPOINT)
    const connected = status === 'connected'
    launchState.classList.toggle('isReady', connected || status === 'ready')
    const launchLabel = !configured ? 'سرور لازم است' : connected ? 'متصل' : status === 'connecting' ? 'در حال اتصال' : status === 'error' ? 'خطای اتصال' : 'آمادهٔ اتصال'
    launchState.innerHTML = `<i></i> ${launchLabel}`
  }
}

function setQuickMatchActive(active) {
  quickMatchActive = active
  const button = $('quickMatchBtn')
  if (!button) return
  button.classList.toggle('searching', active)
  $('quickMatchLabel').textContent = active ? 'لغو جست‌وجو' : 'جست‌وجوی حریف'
  $('quickMatchHint').textContent = active ? 'برای خروج از صف ضربه بزن' : 'ورود به صف بازی آنلاین'
}

onlineClient.addEventListener('status', (event) => {
  setOnlineStatus(event.detail.status, event.detail.message)
})
onlineClient.addEventListener('message', (event) => {
  const message = event.detail || {}
  if (message.type === 'queue:waiting') {
    setQuickMatchActive(true)
    banner('در صف جست‌وجو', 'منتظر پاسخ سرور هستیم', 1500)
  } else if (message.type === 'queue:cancelled') {
    setQuickMatchActive(false)
    banner('جست‌وجو متوقف شد', '', 1100)
  } else if (message.type === 'queue:matched' || message.type === 'match:found') {
    setQuickMatchActive(false)
    banner('حریف پیدا شد', 'اتصال نبرد آنلاین هنوز به صحنهٔ بازی متصل نشده است.', 2600)
  } else if (message.type === 'room:created' || message.type === 'room:joined') {
    const code = String(message.roomCode || message.code || '').toUpperCase()
    if (code) $('roomCode').value = code
    banner(message.type === 'room:created' ? 'اتاق ساخته شد' : 'به اتاق پیوستی', code ? `کد اتاق: ${code}` : 'پاسخ اتاق از سرور دریافت شد', 2400)
  } else if (message.type === 'room:error' || message.type === 'queue:error' || message.type === 'error') {
    setQuickMatchActive(false)
    banner('درخواست آنلاین ناموفق بود', String(message.message || 'پاسخ خطا از سرور دریافت شد'), 2200)
  }
})
onlineClient.setEndpoint(ONLINE_ENDPOINT)

async function connectOnline() {
  if (!ONLINE_ENDPOINT) {
    setOnlineStatus('offline')
    banner('سرور آنلاین تنظیم نشده', 'برای اتصال، VITE_ONLINE_ENDPOINT را به آدرس WebSocket سرور تنظیم کن.', 2400)
    return false
  }
  try {
    await onlineClient.connect()
    return true
  } catch (error) {
    setOnlineStatus('error', 'اتصال ناموفق است؛ آدرس و وضعیت سرور را بررسی کن')
    banner('اتصال آنلاین ناموفق', 'سرور پاسخ نداد یا آدرس WebSocket معتبر نیست.', 2200)
    return false
  }
}

async function quickMatch() {
  if (quickMatchActive) {
    if (onlineClient.cancelMatchmaking()) {
      setQuickMatchActive(false)
      banner('از صف خارج شدی', 'جست‌وجوی حریف لغو شد', 1300)
    }
    return
  }
  if (!await connectOnline()) return
  if (onlineClient.quickMatch(SAVE.heroId)) {
    setQuickMatchActive(true)
    banner('درخواست صف ارسال شد', 'منتظر پاسخ سرور آنلاین هستیم', 1600)
  }
}

async function createOnlineRoom() {
  if (!await connectOnline()) return
  if (onlineClient.createRoom(SAVE.heroId)) banner('درخواست ساخت اتاق ارسال شد', 'کد اتاق پس از پاسخ سرور نمایش داده می‌شود.', 1800)
}

async function joinOnlineRoom() {
  const code = $('roomCode').value.trim().toUpperCase()
  if (!/^[A-Z0-9-]{4,12}$/.test(code)) {
    $('roomCode').focus()
    banner('کد اتاق معتبر نیست', 'کد باید ۴ تا ۱۲ حرف یا عدد باشد.', 1800)
    return
  }
  if (!await connectOnline()) return
  try {
    if (onlineClient.joinRoom(code, SAVE.heroId)) banner('درخواست پیوستن ارسال شد', `در انتظار تأیید اتاق ${code}`, 1700)
  } catch (error) {
    banner('کد اتاق معتبر نیست', 'کد باید ۴ تا ۱۲ حرف یا عدد باشد.', 1800)
  }
}

let heroPreviewId = SAVE.heroId
let heroRoleFilter = 'all'
let heroSearchQuery = ''

function renderHeroDetail() {
  const id = HERO[heroPreviewId] ? heroPreviewId : SAVE.heroId
  const hero = HERO[id]
  const profile = HERO_ROSTER_PROFILE[id]
  const stats = heroStats(id)
  const isActive = id === SAVE.heroId
  const heroIndex = Object.keys(HERO).indexOf(id) + 1
  const statRows = [
    { key: 'hp', icon: 'heart', label: 'جان', value: stats.hp, max: 360, text: fa(stats.hp) },
    { key: 'dmg', icon: 'sword', label: 'دمیج', value: stats.dmg, max: 42, text: fa(stats.dmg) },
    { key: 'spd', icon: 'wind', label: 'سرعت حرکت', value: stats.spd, max: 3.3, text: fa(stats.spd.toFixed(1)) },
    { key: 'crit', icon: 'target', label: 'بحرانی', value: stats.crit * 100, max: 22, text: fa(Math.round(stats.crit * 100)) + '٪' }
  ]

  $('heroDetailAvatar').innerHTML = portrait(id, 176)
  $('heroDetailRole').textContent = profile.role
  $('heroDetailName').textContent = hero.name
  $('heroDetailDesc').textContent = hero.desc
  $('heroDetailFocus').textContent = profile.focus
  $('heroDetailNumber').innerHTML = `${fa(String(heroIndex).padStart(2, '0'))}<span>/${fa(String(Object.keys(HERO).length).padStart(2, '0'))}</span>`
  $('heroInfoPanel').style.setProperty('--hero-accent', profile.accent)
  $('heroActivePill').classList.toggle('isPreview', !isActive)
  $('heroActivePill').innerHTML = `<i></i>${isActive ? 'قهرمان فعال' : 'پیش‌نمایش'}`
  $('heroConfirmBtn').disabled = isActive
  $('heroConfirmLabel').textContent = isActive ? 'قهرمان فعال' : 'انتخاب برای نبرد'
  $('heroConfirmHint').textContent = isActive ? 'برای نبرد بعدی آماده است' : 'این قهرمان را فعال کن'
  $('heroSelectionNote').textContent = isActive ? 'آمار با ارتقاهای ذخیره‌شده محاسبه شده است.' : 'پس از انتخاب، قهرمان در لابی و نبرد بعدی عوض می‌شود.'
  $('heroCombatStats').innerHTML = statRows.map((stat) => `
    <div class="heroStatItem" data-stat="${stat.key}">
      <span class="heroStatIcon" aria-hidden="true">${uiIcon(stat.icon)}</span>
      <span class="heroStatCopy"><b>${stat.label}</b><small>${stat.text}</small></span>
      <span class="heroStatBar" aria-hidden="true"><i style="width:${Math.round(clamp(stat.value / stat.max, 0, 1) * 100)}%"></i></span>
    </div>`).join('')
}

function renderHeroGrid() {
  const query = heroSearchQuery.trim().toLocaleLowerCase()
  const visibleHeroes = Object.keys(HERO).filter((id) => {
    const hero = HERO[id]
    const profile = HERO_ROSTER_PROFILE[id]
    const matchesRole = heroRoleFilter === 'all' || profile.filter === heroRoleFilter
    const searchText = `${hero.name} ${hero.desc} ${profile.role} ${profile.focus}`.toLocaleLowerCase()
    return matchesRole && (!query || searchText.includes(query))
  })
  $('heroVisibleCount').textContent = fa(String(visibleHeroes.length).padStart(2, '0'))
  $('heroRosterCount').textContent = fa(String(Object.keys(HERO).length).padStart(2, '0'))
  $('heroList').innerHTML = visibleHeroes.length ? visibleHeroes.map((id) => {
    const hero = HERO[id]
    const profile = HERO_ROSTER_PROFILE[id]
    const stats = heroStats(id)
    const preview = heroPreviewId === id
    const active = SAVE.heroId === id
    return `<button class="heroRosterCard ${preview ? 'isPreview' : ''} ${active ? 'isActive' : ''}" type="button"
      data-pickhero="${id}" aria-pressed="${preview}" style="--hero-accent:${profile.accent}">
      <span class="heroCardMeta"><span class="heroCardRole"><i>${uiIcon(profile.icon)}</i>${profile.role}</span><span class="heroCardActive">${active ? 'فعال' : ''}</span></span>
      <span class="heroCardPortrait"><span class="heroCardPortraitHalo"></span><span class="heroCardPortraitFace">${portrait(id, 112)}</span><i class="heroCardCorner heroCardCornerTl"></i><i class="heroCardCorner heroCardCornerBr"></i></span>
      <span class="heroCardInfo"><span class="heroCardName">${hero.name}</span><span class="heroCardDesc">${hero.desc}</span></span>
      <span class="heroCardStatline"><span>${uiIcon('heart')} ${fa(stats.hp)}</span><i></i><span>${uiIcon('sword')} ${fa(stats.dmg)}</span></span>
      <span class="heroCardSelectMark" aria-hidden="true">${uiIcon('check')}</span>
    </button>`
  }).join('') : `<div class="heroRosterEmpty"><span aria-hidden="true">${uiIcon('search')}</span><b>قهرمانی پیدا نشد</b><small>عبارت جست‌وجو یا فیلتر را تغییر بده.</small></div>`
}

function renderHeroes() {
  heroPreviewId = SAVE.heroId
  heroRoleFilter = 'all'
  heroSearchQuery = ''
  $('heroSearch').value = ''
  $('heroRoleFilters').querySelectorAll('[data-role-filter]').forEach((button) => {
    const active = button.dataset.roleFilter === 'all'
    button.classList.toggle('isActive', active)
    button.setAttribute('aria-pressed', String(active))
  })
  renderHeroDetail()
  renderHeroGrid()
}

function updateHeroPreview(id) {
  if (!HERO[id] || heroPreviewId === id) return
  heroPreviewId = id
  renderHeroDetail()
  $('heroList').querySelectorAll('[data-pickhero]').forEach((button) => {
    const active = button.dataset.pickhero === id
    button.classList.toggle('isPreview', active)
    button.setAttribute('aria-pressed', String(active))
  })
  refreshLobbyShowcase(id)
  sfx.click()
}

function restoreHeroPreview() {
  heroPreviewId = SAVE.heroId
  renderHeroDetail()
  $('heroList').querySelectorAll('[data-pickhero]').forEach((button) => {
    const active = button.dataset.pickhero === heroPreviewId
    button.classList.toggle('isPreview', active)
    button.setAttribute('aria-pressed', String(active))
  })
  refreshLobbyShowcase(SAVE.heroId)
}

function confirmHeroPreview() {
  if (!HERO[heroPreviewId] || heroPreviewId === SAVE.heroId) return
  SAVE.heroId = heroPreviewId
  saveGame()
  renderHome()
  $('heroScreen').classList.remove('on')
  sfx.click()
}

function renderUpgrade() {
  $('upCoins').textContent = fa(SAVE.coins)
  $('upgHeroPick').innerHTML = Object.entries(HERO).map(([id, h]) =>
    `<button class="opt ${SAVE.heroId === id ? 'sel' : ''}" data-uphero="${id}"><span class="optPortrait">${portrait(id, 24)}</span>${h.name}</button>`).join('')
  $('upgHeroPick').querySelectorAll('[data-uphero]').forEach((el) => {
    el.onclick = () => { SAVE.heroId = el.dataset.uphero; saveGame(); renderUpgrade() }
  })
  const up = SAVE.heroes[SAVE.heroId].up
  const st = heroStats(SAVE.heroId)
  const sum = $('upgSum')
  if (sum) sum.innerHTML = `<span>${uiIcon('heart')} ${fa(st.hp)}</span><span>${uiIcon('sword')} ${fa(st.dmg)}</span><span>${uiIcon('wind')} ${fa(st.spd.toFixed(1))}</span><span>${uiIcon('target')} ${fa(Math.round(st.crit * 100))}٪</span>`
  $('tracks').innerHTML = TRACKS.map((t) => {
    const lvl = up[t.key]
    const cost = upCost(lvl)
    const maxed = lvl >= UPGRADE_MAX
    return `<div class="track">
      <div class="tt"><span class="trackName">${uiIcon(t.icon)} ${t.name} <small style="color:#c6b3ea">Lv ${fa(lvl)}</small></span><span style="color:#c6b3ea;font-size:11px">${t.per}</span></div>
      <div class="pips">${Array.from({ length: UPGRADE_MAX }, (_, i) => `<div class="pip ${i < lvl ? 'on' : ''}"></div>`).join('')}</div>
      <button class="upBtn" ${maxed || SAVE.coins < cost ? 'disabled' : ''} data-up="${t.key}">
        ${maxed ? 'حداکثر' : `ارتقا · ${uiIcon('coin')} ${fa(cost)}`}</button>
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
    `<button class="opt ${SAVE.heroId === id ? 'sel' : ''}" data-custhero="${id}"><span class="optPortrait">${portrait(id, 24)}</span>${h.name}</button>`).join('')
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
    `<button class="opt accessoryOpt ${skin.acc === a.key ? 'sel' : ''}" type="button" data-acc="${a.key}" aria-label="${a.label}" title="${a.label}">${uiIcon(a.icon, 'accessoryGlyph')}<span>${a.label}</span></button>`).join('')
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
  document.querySelectorAll('.cell').forEach((el) => el.classList.toggle('chosen', Number(el.dataset.col) === selectedCol))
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
$('onlineBtn').onclick = () => {
  setOnlineStatus(onlineClient.status)
  $('onlineScreen').classList.add('on')
}
$('quickMatchBtn').onclick = quickMatch
$('createRoomBtn').onclick = createOnlineRoom
$('joinRoomBtn').onclick = joinOnlineRoom
$('roomCode').addEventListener('input', (event) => {
  const input = event.target
  const start = input.selectionStart
  input.value = input.value.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 12)
  input.setSelectionRange(start, start)
})
$('heroList').addEventListener('click', (event) => {
  const card = event.target.closest('[data-pickhero]')
  if (card) updateHeroPreview(card.dataset.pickhero)
})
$('heroRoleFilters').addEventListener('click', (event) => {
  const button = event.target.closest('[data-role-filter]')
  if (!button || button.classList.contains('isActive')) return
  heroRoleFilter = button.dataset.roleFilter
  $('heroRoleFilters').querySelectorAll('[data-role-filter]').forEach((item) => {
    const active = item === button
    item.classList.toggle('isActive', active)
    item.setAttribute('aria-pressed', String(active))
  })
  renderHeroGrid()
  sfx.click()
})
$('heroSearch').addEventListener('input', (event) => {
  heroSearchQuery = event.target.value
  renderHeroGrid()
})
$('heroConfirmBtn').onclick = confirmHeroPreview
$('navHeroes').onclick = () => { renderHeroes(); $('heroScreen').classList.add('on') }
$('navUpg').onclick = () => { renderUpgrade(); $('upgScreen').classList.add('on') }
$('navStore').onclick = () => { renderStore(); $('storeScreen').classList.add('on') }
$('navCustom').onclick = () => { renderCustom(); $('customScreen').classList.add('on') }
$('navHow').onclick = () => $('howScreen').classList.add('on')
document.querySelectorAll('[data-close]').forEach((el) => {
  el.onclick = (event) => {
    const screen = event.target.closest('.screen')
    if (screen?.id === 'heroScreen') restoreHeroPreview()
    screen?.classList.remove('on')
  }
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
  enterLobbyScene()
  fitLobbyCamera()
  renderHome()
  $('homeScreen').classList.add('on')
  onResize()
}

addEventListener('keydown', (e) => {
  const target = e.target
  if (e.code === 'Escape') {
    const openScreen = [...document.querySelectorAll('.screen.on')].find((screen) => screen.id !== 'homeScreen')
    if (openScreen?.id === 'heroScreen') restoreHeroPreview()
    if (openScreen) openScreen.classList.remove('on')
    return
  }
  if (target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))) return
  if (G.phase === 'menu' || document.querySelector('.screen.on:not(#homeScreen)')) return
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
enterLobbyScene()
const _st0 = stageSize()
renderer.setSize(_st0.w, _st0.h, false)
fitLobbyCamera()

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
  const timerLabel = $('timerLabel')
  if (timerLabel) timerLabel.textContent = fa(Math.max(0, Math.ceil(G.phase === 'plan' ? G.timer : G.combatTime || 0))) + ' ثانیه'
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
Promise.all([loadModels(), loadProps()]).then(() => {
  const missingClips = animationAudit()
  if (missingClips.length) console.warn('Character animation audit:', missingClips)
  decorateArena()
  if (G.phase === 'menu') renderHome()
})

/* audio toggle lives in the static cabinet header */
const muteButton = $('muteBtn')
if (muteButton) muteButton.onclick = (event) => { event.stopPropagation(); toggleAudio() }
const lobbyAudioButton = $('lobbyAudioBtn')
if (lobbyAudioButton) lobbyAudioButton.onclick = (event) => { event.stopPropagation(); toggleAudio() }

/* debug hooks for the smoke tests */
window.__game = {
  placeAt, selectBench, ready, doSpin, nudge, risk, castSpell, startMatch, startPlanning, G, SAVE,
  renderHeroes, renderUpgrade, renderCustom, resetToMenu,
  giveUnits: (n = 6) => { const t = ['sword','shield','archer','mage','bomber','prism']; for (let i = 0; i < n; i++) G.bench.push({ type: t[i % t.length], star: 1 + (i % 2) }); renderBench() },
  box: () => { const u = units.find(x => x.mixer); if (!u) return 'no model unit'; const b = new THREE.Box3().setFromObject(u.mesh); const sz = b.getSize(new THREE.Vector3()); return { size: [sz.x.toFixed(2), sz.y.toFixed(2), sz.z.toFixed(2)], minY: b.min.y.toFixed(2), pos: [u.mesh.position.x.toFixed(2), u.mesh.position.y.toFixed(2), u.mesh.position.z.toFixed(2)], visible: u.mesh.visible } },
  modelStatus: (key) => ({ loaded: !!MODELS[key], animations: MODELS[key]?.animations?.length || 0 }),
  animationAudit,
  attackVfxCount: () => attackEffects.length,
  modelBounds: (heroKey) => {
    const u = units.find((x) => x.isHero && x.heroKey === heroKey && x.anim)
    if (!u) return null
    const bounds = new THREE.Box3().setFromObject(u.mesh)
    const size = bounds.getSize(new THREE.Vector3())
    return { modelKey: u.modelKey || u.cfg.key, animated: !!u.mixer, rigged: !!u.rig, size: [size.x, size.y, size.z].map((n) => Number(n.toFixed(2))), minY: Number(bounds.min.y.toFixed(2)), maxY: Number(bounds.max.y.toFixed(2)) }
  },
  toggleAudio, unitsDump: () => units.map((u) => ({
    t: u.team, ty: u.type, heroKey: u.isHero ? u.heroKey : null,
    modelKey: u.modelKey || u.cfg.key, modelLoaded: !!u.anim, animated: !!u.mixer, rigged: !!u.rig,
    attackStyle: u.attackStyle, animState: u.animState, attackSerial: u.attackSerial,
    attackProgress: u.atkAnimT > 0 ? +(1 - u.atkAnimT / u.atkAnimDuration).toFixed(2) : null,
    attackQueued: !!u.pendingAttack, hitProgress: u.hitT > 0 ? +(1 - u.hitT / u.hitDuration).toFixed(2) : null,
    deathProgress: !u.alive ? +(u.deathT / u.deathDuration).toFixed(2) : null,
    x: +u.mesh.position.x.toFixed(2), z: +u.mesh.position.z.toFixed(2), hp: Math.round(u.hp), al: u.alive, vis: u.mesh.visible, ln: u.cell && u.cell.l
  })),
  fast: (sec) => { const n = Math.round(sec * 60); for (let i = 0; i < n; i++) stepSim(1 / 60) }, setHero: (id) => { SAVE.heroId = id; saveGame(); renderHome() }
}
