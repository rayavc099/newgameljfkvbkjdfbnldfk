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
const SCREEN_FOCUSABLE = 'a[href],button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex]:not([tabindex="-1"])'
const screenReturnFocus = new WeakMap()
const screenContainers = () => [...document.querySelectorAll('.screen'), ...document.querySelectorAll('#rotate')]
const topActiveScreen = (screens = screenContainers()) => screens.reduce((top, screen) => {
  if (!screen.classList.contains('on')) return top
  const zIndex = Number.parseInt(getComputedStyle(screen).zIndex, 10) || 0
  return !top || zIndex >= top.zIndex ? { element: screen, zIndex } : top
}, null)?.element || null
const isFocusable = (element) => element instanceof HTMLElement && element.isConnected &&
  !element.matches(':disabled') && !element.closest('[inert]') && element.getClientRects().length > 0
const screenFocusables = (screen) => [...screen.querySelectorAll(SCREEN_FOCUSABLE)].filter(isFocusable)
const captureControlFocus = (container, attributes) => {
  const selector = attributes.map((attribute) => `${container} [data-${attribute}]`).join(',')
  const control = document.activeElement?.closest(selector)
  const attribute = attributes.find((key) => control?.hasAttribute(`data-${key}`))
  return attribute ? { attribute, value: control.dataset[attribute] } : null
}
const restoreControlFocus = (container, key) => {
  if (!key) return
  const target = [...document.querySelectorAll(`${container} [data-${key.attribute}]`)]
    .find((element) => element.dataset[key.attribute] === key.value)
  const screen = document.querySelector(container)
  const focusTarget = isFocusable(target) ? target : screen && screenFocusables(screen)[0]
  focusTarget?.focus({ preventScroll: true })
}
let activeScreen = topActiveScreen()
function syncScreenInert() {
  const screens = [...document.querySelectorAll('.screen')]
  const rotate = $('rotate')
  const nextScreen = topActiveScreen([...screens, ...(rotate ? [rotate] : [])])
  const previousScreen = activeScreen
  const changing = nextScreen !== previousScreen
  const returnTarget = changing && previousScreen ? screenReturnFocus.get(previousScreen) : null
  const currentFocus = document.activeElement
  if (changing && nextScreen && currentFocus !== document.body && !nextScreen.contains(currentFocus) && isFocusable(currentFocus)) {
    screenReturnFocus.set(nextScreen, currentFocus)
  }
  for (const screen of screens) screen.inert = screen !== nextScreen
  if (rotate) rotate.inert = Boolean(nextScreen && rotate !== nextScreen)
  const battle = $('battle')
  if (battle) battle.inert = Boolean(nextScreen)
  for (const trigger of document.querySelectorAll('[aria-controls]')) {
    const controlled = $(trigger.getAttribute('aria-controls'))
    if (controlled?.classList.contains('screen')) trigger.setAttribute('aria-expanded', String(controlled === nextScreen))
  }
  if (!changing) return
  activeScreen = nextScreen
  if (nextScreen) {
    const target = returnTarget && nextScreen.contains(returnTarget) && isFocusable(returnTarget)
      ? returnTarget
      : screenFocusables(nextScreen)[0]
    if (target) target.focus({ preventScroll: true })
  } else {
    const target = isFocusable(returnTarget) ? returnTarget : G.phase === 'plan' ? $('spinBtn') : returnTarget
    if (isFocusable(target)) target.focus({ preventScroll: true })
  }
}
const screenInertObserver = new MutationObserver(syncScreenInert)
for (const screen of screenContainers()) {
  screenInertObserver.observe(screen, { attributes: true, attributeFilter: ['class'] })
}
syncScreenInert()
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
const SPIN_COST = 40
const RISK_WIN_CHANCE = 0.55
const SPELL_LABELS = Object.freeze({ heal: 'درمان', thunder: 'صاعقه', freeze: 'انجماد' })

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

/* ---------- SVG hero portrait (original, customizable, distinct per fighter) ---------- */
function portrait(id, size = 96) {
  const sk = SAVE.heroes[id].skin
  const hex = (n) => '#' + Number(n).toString(16).padStart(6, '0')
  const body = hex(sk.body), hair = hex(sk.hair)
  const accent = HERO_ROSTER_PROFILE[id]?.accent || '#b59af1'
  const variants = {
    blaze: {
      bodyShape: '<path d="M20 96c1-12 7-19 17-22l8-3h10l8 3c10 3 16 10 17 22z"',
      outfit: `<path d="m34 76 8-3 8 7 8-7 8 3-4 8-12 5-12-5z" fill="${accent}" opacity=".9"/><path d="m50 79 4 5-4 6-4-6z" fill="#ffe19b" stroke="#70452b" stroke-width="1.3"/>`,
      hairShape: 'M22 54c-4-8-4-19 1-27 3-5 8-8 10-14 2 5 5 7 8 7 0-7 4-13 9-16 1 7 5 11 9 13 4-6 9-8 13-6-1 6 1 10 6 14 5 5 7 13 5 22l-5 12-8-4H31l-6 5z',
      fringe: 'M27 40c4-8 12-12 20-12 4 0 7 1 10 3-2 6-7 10-14 12-6 2-11 1-16 5z',
      faceShape: '<ellipse cx="50" cy="53" rx="24" ry="23"',
      brows: 'M34 43q5-3 11 0m10 0q6-3 11 0',
      eyes: '<circle cx="40" cy="50" r="4.8" fill="#fff" stroke="#241a3d" stroke-width="1.7"/><circle cx="60" cy="50" r="4.8" fill="#fff" stroke="#241a3d" stroke-width="1.7"/><circle cx="40.8" cy="50.5" r="2.3" fill="#241a3d"/><circle cx="60.8" cy="50.5" r="2.3" fill="#241a3d"/><circle cx="38.6" cy="47.6" r="1.1" fill="#fff"/><circle cx="58.6" cy="47.6" r="1.1" fill="#fff"/>',
      mark: '<path d="m31 60 2-2 2 2-2 2z" fill="#ffd166"/><path d="m66 60 2-2 2 2-2 2z" fill="#ffd166"/>'
    },
    volt: {
      bodyShape: '<path d="M17 96c1-12 7-19 16-22l8-3h18l8 3c9 3 15 10 16 22z"',
      outfit: `<path d="M35 76h30l-3 8-12 5-12-5z" fill="#17364f" stroke="#241a3d" stroke-width="1.6"/><path d="m52 75-8 10h6l-3 8 11-13h-7l3-5z" fill="${accent}" stroke="#d8fbff" stroke-width=".7" stroke-linejoin="round"/>`,
      hairShape: 'M23 53 20 40l7 3-3-13 11 7 4-13 9 8 9-13 5 12 13-5-3 12 9 3-5 14-9 7H31z',
      fringe: 'm27 42 10-7 5 2-4 8-12 4z',
      faceShape: '<path d="M28 39q4-12 22-12t22 12l-2 20q-2 13-20 17-18-4-20-17z"',
      brows: 'm34 43 10-3m12 0 10 3',
      eyes: '<circle cx="40" cy="50" r="4.5" fill="#f6feff" stroke="#241a3d" stroke-width="1.8"/><circle cx="60" cy="50" r="4.5" fill="#f6feff" stroke="#241a3d" stroke-width="1.8"/><circle cx="41" cy="50.4" r="2.4" fill="#236b85"/><circle cx="61" cy="50.4" r="2.4" fill="#236b85"/><circle cx="39.8" cy="49.3" r="1" fill="#fff"/><circle cx="59.8" cy="49.3" r="1" fill="#fff"/>',
      mark: '<path d="m71 54-5 7h4l-2 5 7-8h-4l2-4z" fill="#c7fbff" stroke="#267d94" stroke-width=".8" stroke-linejoin="round"/>'
    },
    bruno: {
      bodyShape: '<path d="M13 96c1-13 8-21 19-23l9-3h18l9 3c11 2 18 10 19 23z"',
      outfit: `<path d="M31 77 42 73h16l11 4-5 10-14 7-14-7z" fill="#315e43" stroke="#241a3d" stroke-width="1.7"/><path d="M43 78h14l5 8-12 7-12-7z" fill="${accent}" stroke="#d9efc1" stroke-width="1"/><path d="m50 80 4 5-4 5-4-5z" fill="#f2dc9b"/>`,
      hairShape: 'M21 54c-4-11-2-23 6-30 4-5 11-8 18-8 4-5 12-7 18-3 10 1 17 9 18 19 2 8 0 17-4 23l-9 4-4-11-7-7c-8 5-18 6-28 4l-4 12z',
      fringe: 'M25 39q8-13 21-13 10 0 17 7-7 7-18 8-11 0-20 6z',
      faceShape: '<path d="M26 40q4-13 24-13t24 13l-3 20q-3 14-21 17-18-3-21-17z"',
      brows: 'M33 43q6-5 13-1m8 0q7-4 13 1',
      eyes: '<ellipse cx="40" cy="50" rx="4.8" ry="4.5" fill="#fff" stroke="#241a3d" stroke-width="1.8"/><ellipse cx="60" cy="50" rx="4.8" ry="4.5" fill="#fff" stroke="#241a3d" stroke-width="1.8"/><circle cx="41" cy="50.5" r="2.5" fill="#315e43"/><circle cx="61" cy="50.5" r="2.5" fill="#315e43"/><circle cx="39.8" cy="49.3" r="1" fill="#fff"/><circle cx="59.8" cy="49.3" r="1" fill="#fff"/>',
      mark: '<path d="M30 58q3-3 6 0m28 0q3-3 6 0" fill="none" stroke="#8a5a3b" stroke-width="1.8" stroke-linecap="round"/>'
    }
  }
  const art = variants[id] || variants.blaze
  let acc = ''
  if (sk.acc === 'crown') acc = `<path d="M31 22l7 7 12-13 12 13 7-7-3 12H34z" fill="#ffd93d" stroke="#8a6100" stroke-width="2" stroke-linejoin="round"/><circle cx="38" cy="34" r="2.4" fill="#ff6b81"/><circle cx="62" cy="34" r="2.4" fill="#63e6be"/>`
  else if (sk.acc === 'horns') acc = `<path d="M33 24l-7-11 11 5z" fill="#ffe8d6" stroke="#241a3d" stroke-width="1.8"/><path d="M67 24l7-11-11 5z" fill="#ffe8d6" stroke="#241a3d" stroke-width="1.8"/>`
  else if (sk.acc === 'band') acc = `<path d="M24 33q26-9 52 0l-1 6q-25-8-50 0z" fill="${accent}" stroke="#241a3d" stroke-width="1.4"/><path d="m48 31 4 2-3 3" fill="none" stroke="#f4fcff" stroke-width="1.1" stroke-linecap="round"/>`
  else if (sk.acc === 'hat') acc = `<ellipse cx="50" cy="27" rx="26" ry="5" fill="#5f3dc4"/><path d="M38 27l6-22 12 22z" fill="#7048e8" stroke="#3b2590" stroke-width="1.6"/>`
  return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" style="display:block">
    ${art.bodyShape} fill="${body}" stroke="#241a3d" stroke-width="2.4" stroke-linejoin="round"/>
    ${art.outfit}
    <path d="${art.hairShape}" fill="${hair}" stroke="#241a3d" stroke-width="2.6" stroke-linejoin="round"/>
    ${art.faceShape} fill="#ffd8bd" stroke="#241a3d" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="${art.brows}" fill="none" stroke="#241a3d" stroke-width="2.4" stroke-linecap="round"/>
    ${art.eyes}
    <path d="M44 61q6 5.5 12 0" fill="none" stroke="#241a3d" stroke-width="2.2" stroke-linecap="round"/>
    <ellipse cx="31" cy="58" rx="4.2" ry="2.8" fill="#ffb3c1" opacity=".8"/><ellipse cx="69" cy="58" rx="4.2" ry="2.8" fill="#ffb3c1" opacity=".8"/>
    ${art.mark}${art.fringe} fill="${hair}" stroke="#241a3d" stroke-width="1.8" stroke-linejoin="round"/>
    ${acc}
  </svg>`
}

/* ---------- save ---------- */
const SAVE_KEY = 'slotbrawl_v3'
const HERO_DEFAULT_ACCESSORY = Object.freeze({ blaze: 'crown', volt: 'band', bruno: 'none' })
function defaultSave() {
  const mk = (id) => ({ up: { hp: 0, dmg: 0, spd: 0, luck: 0 }, skin: { body: HERO[id].color, hair: HERO[id].hair, acc: HERO_DEFAULT_ACCESSORY[id] || 'none' } })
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
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.08
$('app').appendChild(renderer.domElement)

const scene = new THREE.Scene()
scene.background = null
scene.fog = new THREE.Fog(0x111821, 42, 96)

const camera = new THREE.PerspectiveCamera(Number(new URLSearchParams(location.search).get('fov') || 36), 16 / 9, 0.1, 300)

/* A small, real Three.js machine shell sits behind the interactive reel glass.
   It is rendered only on resize; reel motion stays in the DOM for crisp input. */
let slotCabinet3D = null
function makeCabinetSignTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 384
  const ctx = canvas.getContext('2d')
  const bg = ctx.createLinearGradient(0, 0, 0, canvas.height)
  bg.addColorStop(0, '#46152e')
  bg.addColorStop(.46, '#171126')
  bg.addColorStop(1, '#090d19')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  const halo = ctx.createRadialGradient(512, 145, 8, 512, 145, 450)
  halo.addColorStop(0, '#8c3ed36e')
  halo.addColorStop(.55, '#39246c40')
  halo.addColorStop(1, '#090d1900')
  ctx.fillStyle = halo
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.strokeStyle = '#f5d788'
  ctx.lineWidth = 13
  ctx.strokeRect(22, 20, canvas.width - 44, canvas.height - 40)
  ctx.strokeStyle = '#ffffff50'
  ctx.lineWidth = 3
  ctx.strokeRect(38, 36, canvas.width - 76, canvas.height - 72)
  // Keep the physical marquee as a lit, blank surface; live DOM lettering sits above it.
  ctx.shadowColor = '#ffcc58'
  ctx.shadowBlur = 22
  ctx.fillStyle = '#ffdf87'
  for (let i = 0; i < 9; i++) {
    const x = 150 + i * 90
    ctx.beginPath()
    ctx.arc(x, 192, i === 4 ? 7 : 4, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.shadowBlur = 0
  ctx.strokeStyle = '#ffe09b88'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(185, 246)
  ctx.lineTo(839, 246)
  ctx.stroke()
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy())
  return texture
}

function createSlotCabinet3D() {
  const host = $('cab')
  const canvas = $('cabinetModel')
  if (!host || !canvas || slotCabinet3D) return
  try {
    const cabinetRenderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' })
    cabinetRenderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5))
    cabinetRenderer.setClearColor(0x000000, 0)
    cabinetRenderer.outputColorSpace = THREE.SRGBColorSpace
    cabinetRenderer.toneMapping = THREE.ACESFilmicToneMapping
    cabinetRenderer.toneMappingExposure = 1.14

    const cabinetScene = new THREE.Scene()
    cabinetScene.background = null
    cabinetScene.add(new THREE.HemisphereLight(0xffe4bd, 0x160c25, 2.0))
    const warmKey = new THREE.DirectionalLight(0xffd58c, 3.2)
    warmKey.position.set(-4.5, 8.5, 8)
    cabinetScene.add(warmKey)
    const violetFill = new THREE.PointLight(0x9b55ff, 16, 15, 2)
    violetFill.position.set(-1.4, 6.4, 3.8)
    cabinetScene.add(violetFill)
    const tealRim = new THREE.PointLight(0x55e0cc, 7, 12, 2)
    tealRim.position.set(3.2, 2.2, -1.5)
    cabinetScene.add(tealRim)

    const materials = {
      shell: new THREE.MeshStandardMaterial({ color: 0x261426, metalness: .68, roughness: .3 }),
      front: new THREE.MeshStandardMaterial({ color: 0x321b35, metalness: .58, roughness: .26 }),
      panel: new THREE.MeshStandardMaterial({ color: 0x171321, metalness: .55, roughness: .24 }),
      brass: new THREE.MeshStandardMaterial({ color: 0xc8974d, metalness: .84, roughness: .22 }),
      paleBrass: new THREE.MeshStandardMaterial({ color: 0xf2d58b, metalness: .7, roughness: .18 }),
      chrome: new THREE.MeshStandardMaterial({ color: 0xb8b4bf, metalness: .9, roughness: .17 }),
      dark: new THREE.MeshStandardMaterial({ color: 0x080b14, metalness: .35, roughness: .2 }),
      red: new THREE.MeshStandardMaterial({ color: 0x9d293d, metalness: .42, roughness: .2, emissive: 0x340710, emissiveIntensity: .48 }),
      teal: new THREE.MeshStandardMaterial({ color: 0x35cdb9, metalness: .32, roughness: .2, emissive: 0x07564d, emissiveIntensity: .65 })
    }
    const cabinet = new THREE.Group()
    cabinet.rotation.y = -.018
    cabinetScene.add(cabinet)
    const rounded = (width, height, depth, material, x, y, z, radius = .07, segments = 5) => {
      const bevel = Math.max(.008, Math.min(radius, width * .44, height * .44, depth * .44))
      const mesh = new THREE.Mesh(new RoundedBoxGeometry(width, height, depth, segments, bevel), material)
      mesh.position.set(x, y, z)
      mesh.castShadow = true
      mesh.receiveShadow = true
      cabinet.add(mesh)
      return mesh
    }

    // Rounded cast shell, inset face plate and metal rails give the object a real side profile.
    rounded(2.62, 7.72, 1.08, materials.shell, 0, 3.86, 0, .19, 7)
    rounded(2.43, 7.5, .15, materials.front, 0, 3.86, .51, .14, 7)
    rounded(2.27, 7.32, .045, materials.panel, 0, 3.86, .61, .1, 6)
    for (const side of [-1, 1]) {
      rounded(.075, 7.02, .075, materials.brass, side * 1.16, 3.86, .67, .03, 4)
      rounded(.022, 6.82, .03, materials.paleBrass, side * 1.16, 3.86, .719, .01, 3)
    }
    rounded(2.4, .18, .13, materials.brass, 0, 7.48, .65, .06, 5)
    rounded(2.36, .16, .13, materials.brass, 0, .25, .65, .06, 5)
    rounded(2.54, .36, 1.18, materials.shell, 0, .16, 0, .1, 5)
    rounded(2.35, .12, .98, materials.brass, 0, .39, .02, .05, 4)

    // Physical marquee backing and a lit, textured sign (the DOM copy remains selectable).
    rounded(2.15, .92, .18, materials.brass, 0, 6.94, .67, .12, 6)
    rounded(2.02, .78, .1, materials.dark, 0, 6.94, .79, .09, 5)
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.92, .68), new THREE.MeshBasicMaterial({ map: makeCabinetSignTexture(), toneMapped: false }))
    sign.position.set(0, 6.94, .85)
    cabinet.add(sign)

    // Recessed, bevelled reel well behind the three live HTML reels.
    rounded(2.18, 2.98, .19, materials.brass, 0, 4.98, .68, .11, 6)
    rounded(2.03, 2.83, .13, materials.dark, 0, 4.98, .81, .09, 6)
    rounded(1.91, 2.68, .045, materials.panel, 0, 4.98, .9, .07, 5)
    const cabinetBulbs = []
    for (let i = 0; i < 11; i++) {
      const x = -1.02 + i * .204
      const bulbMat = new THREE.MeshStandardMaterial({ color: 0xffd775, emissive: i % 2 ? 0x8a4313 : 0xb34a1a, emissiveIntensity: 1.25, metalness: .14, roughness: .16 })
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(.053, 12, 8), bulbMat)
      bulb.position.set(x, 6.52, .83)
      cabinet.add(bulb)
      cabinetBulbs.push(bulbMat)
    }

    // The 3D lever shares the DOM lever's pull rhythm while retaining a physical hinge.
    const leverAssembly = new THREE.Group()
    leverAssembly.position.set(1.13, 4.45, .79)
    cabinet.add(leverAssembly)
    const leverSocket = new THREE.Mesh(new THREE.TorusGeometry(.19, .045, 12, 24), materials.paleBrass)
    leverAssembly.add(leverSocket)
    const leverRod = new THREE.Mesh(new THREE.CylinderGeometry(.035, .048, 1.38, 14), materials.chrome)
    leverRod.position.set(0, .69, -.03)
    leverAssembly.add(leverRod)
    const leverKnob = new THREE.Mesh(new THREE.SphereGeometry(.19, 20, 14), materials.red)
    leverKnob.position.set(0, 1.43, 0)
    leverAssembly.add(leverKnob)
    // Lower speaker grille and coin return give the long cabinet face real hardware detail.
    rounded(1.22, .42, .095, materials.brass, 0, 1.53, .67, .07, 5)
    rounded(1.10, .30, .055, materials.dark, 0, 1.53, .735, .05, 4)
    for (let i = 0; i < 7; i++) {
      const x = -.36 + i * .12
      rounded(.024, .21, .018, materials.paleBrass, x, 1.53, .773, .01, 3)
    }
    rounded(.36, .075, .035, materials.paleBrass, 0, .87, .72, .03, 4)
    rounded(.27, .022, .025, materials.dark, 0, .87, .75, .008, 3)
    for (const x of [-1.07, 1.07]) {
      for (const y of [.64, 1.53, 2.78, 4.05, 5.78, 7.18]) {
        const rivet = new THREE.Mesh(new THREE.SphereGeometry(.032, 12, 8), materials.paleBrass)
        rivet.position.set(x, y, .73)
        cabinet.add(rivet)
      }
    }
    rounded(2.08, 1.22, .13, materials.brass, 0, 2.1, .68, .11, 6)
    rounded(1.96, 1.08, .13, materials.front, 0, 2.1, .78, .08, 5)
    const mainButton = new THREE.Mesh(new THREE.CylinderGeometry(.27, .3, .13, 32), materials.brass)
    mainButton.rotation.x = Math.PI / 2
    mainButton.position.set(-.57, 2.24, .9)
    cabinet.add(mainButton)
    const mainButtonCap = new THREE.Mesh(new THREE.SphereGeometry(.205, 20, 12), materials.red)
    mainButtonCap.position.set(-.57, 2.24, .99)
    cabinet.add(mainButtonCap)
    for (const [x, material] of [[.34, materials.teal], [.91, materials.red]]) {
      const button = new THREE.Mesh(new THREE.CylinderGeometry(.115, .14, .09, 24), materials.brass)
      button.rotation.x = Math.PI / 2
      button.position.set(x, 2.2, .9)
      cabinet.add(button)
      const cap = new THREE.Mesh(new THREE.SphereGeometry(.09, 16, 10), material)
      cap.position.set(x, 2.2, .965)
      cabinet.add(cap)
    }

    const camera3D = new THREE.PerspectiveCamera(38, 1, .1, 40)
    const cabinetMotionPreference = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    let cabinetMotion = 'idle'
    let cabinetMotionFrame = 0
    let cabinetMotionLastRender = 0
    const renderMachineMotion = (now) => {
      if (cabinetMotion === 'idle') return
      const seconds = now / 1000
      const spinning = cabinetMotion === 'machine-spinning' || cabinetMotion === 'machine-nudging'
      const celebrating = ['machine-win', 'machine-jackpot', 'machine-risk-win'].includes(cabinetMotion)
      const losing = ['machine-miss', 'machine-risk-loss'].includes(cabinetMotion)
      if (spinning) {
        const pull = .5 - .5 * Math.cos(seconds * (cabinetMotion === 'machine-spinning' ? 12 : 20))
        leverAssembly.scale.y = 1 - .28 * pull
        cabinetBulbs.forEach((material, index) => {
          material.emissiveIntensity = .4 + 1.8 * (.5 + .5 * Math.sin(seconds * 22 - index * .82))
        })
        violetFill.intensity = 10 + 18 * (.5 + .5 * Math.sin(seconds * 17))
        tealRim.intensity = 4 + 9 * (.5 + .5 * Math.sin(seconds * 14 + .7))
      } else if (celebrating) {
        leverAssembly.scale.y = 1
        const pulse = .5 + .5 * Math.sin(seconds * (cabinetMotion === 'machine-jackpot' ? 15 : 9))
        cabinetBulbs.forEach((material, index) => {
          const chase = .5 + .5 * Math.sin(seconds * 12 - index * .95)
          material.emissiveIntensity = cabinetMotion === 'machine-jackpot' ? 1.2 + 2.6 * chase : 1.1 + 1.9 * Math.max(pulse, chase)
        })
        violetFill.intensity = 15 + 20 * pulse
        tealRim.intensity = 7 + 13 * (1 - pulse)
      } else if (losing) {
        leverAssembly.scale.y = 1
        cabinetBulbs.forEach((material, index) => {
          material.emissiveIntensity = index % 3 === Math.floor(seconds * 3) % 3 ? .95 : .18
        })
        violetFill.intensity = 3
        tealRim.intensity = 1.5
      }
      cabinetRenderer.render(cabinetScene, camera3D)
    }
    const setCabinetMotion = (state = 'idle') => {
      cabinetMotion = state || 'idle'
      if (cabinetMotionFrame) cancelAnimationFrame(cabinetMotionFrame)
      cabinetMotionFrame = 0
      if (cabinetMotion === 'idle' || cabinetMotionPreference?.matches) {
        const celebrating = ['machine-win', 'machine-jackpot', 'machine-risk-win'].includes(cabinetMotion)
        const losing = ['machine-miss', 'machine-risk-loss'].includes(cabinetMotion)
        leverAssembly.scale.y = 1
        cabinetBulbs.forEach((material) => { material.emissiveIntensity = celebrating ? 1.8 : losing ? .42 : 1.25 })
        violetFill.intensity = celebrating ? 24 : losing ? 3 : 16
        tealRim.intensity = celebrating ? 12 : losing ? 2 : 7
        cabinetRenderer.render(cabinetScene, camera3D)
        return
      }
      const animateMachine = (now) => {
        cabinetMotionFrame = 0
        if (cabinetMotion === 'idle') return
        if (now - cabinetMotionLastRender >= 1000 / 24) {
          cabinetMotionLastRender = now
          renderMachineMotion(now)
        }
        cabinetMotionFrame = requestAnimationFrame(animateMachine)
      }
      cabinetMotionLastRender = 0
      cabinetMotionFrame = requestAnimationFrame(animateMachine)
    }
    const resize = () => {
      const rect = host.getBoundingClientRect()
      if (rect.width < 2 || rect.height < 2) return
      const pixelRatio = Math.min(devicePixelRatio || 1, 1.5)
      if (cabinetRenderer.getPixelRatio() !== pixelRatio) cabinetRenderer.setPixelRatio(pixelRatio)
      const aspect = rect.width / rect.height
      const pixelWidth = Math.floor(rect.width * pixelRatio)
      const pixelHeight = Math.floor(rect.height * pixelRatio)
      if (canvas.width === pixelWidth && canvas.height === pixelHeight && Math.abs(camera3D.aspect - aspect) < .001) return
      const verticalFit = clamp(.34 / aspect, .48, 1)
      cabinet.scale.y = verticalFit
      const distance = 12 * verticalFit
      camera3D.aspect = aspect
      camera3D.position.set(2.35 * verticalFit, 4.72 * verticalFit, distance)
      camera3D.lookAt(0, 3.86 * verticalFit, 0)
      camera3D.updateProjectionMatrix()
      cabinetRenderer.setSize(rect.width, rect.height, false)
      cabinetRenderer.render(cabinetScene, camera3D)
    }
    slotCabinet3D = { renderer: cabinetRenderer, scene: cabinetScene, camera: camera3D, group: cabinet, resize, setMotion: setCabinetMotion }
    if ('ResizeObserver' in window) {
      slotCabinet3D.observer = new ResizeObserver(resize)
      slotCabinet3D.observer.observe(host)
    }
    // Keep the model's drawing buffer in lockstep with both layout and visual-viewport changes.
    addEventListener('resize', resize, { passive: true })
    window.visualViewport?.addEventListener('resize', resize, { passive: true })
    addEventListener('orientationchange', () => setTimeout(resize, 320), { passive: true })
    resize()
  } catch (error) {
    canvas.dataset.fallback = 'true'
    host.classList.add('cabinet-3d-fallback')
    console.warn('3D slot cabinet fallback:', error)
  }
}
function resizeSlotCabinet3D() {
  slotCabinet3D?.resize()
}

const key = new THREE.DirectionalLight(0xfff1df, 2.55)
key.position.set(-6, 16, 9)
key.castShadow = true
key.shadow.mapSize.set(1024, 1024)
key.shadow.camera.left = -14; key.shadow.camera.right = 14
key.shadow.camera.top = 12; key.shadow.camera.bottom = -12
key.shadow.camera.far = 46
key.shadow.bias = -0.0012
scene.add(key)
const rim = new THREE.DirectionalLight(0xa8b987, 0.72)
rim.position.set(7, 8, -12); scene.add(rim)
const hemiLight = new THREE.HemisphereLight(0xdbe5c9, 0x383c2a, 1.02)
scene.add(hemiLight)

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
const boardCellVisuals = new Map()
const boardCellButtons = new Map()
const boardCellPulses = new Map()
let hoveredBoardCell = null
let focusedBoardCell = null
const boardCellKey = (team, c, l) => `${team}:${c}:${l}`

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

const ARENA_THEMES = Object.freeze({
  forest: {
    label: 'جنگل', detail: 'سنگ خزه‌بسته',
    surface: {
      base: '#5b6248',
      slabs: ['#68704e', '#737455', '#626b4a', '#77775a', '#656d4d', '#6c674c'],
      seam: '#4d543c', edge: '#a3a078', moss: ['#53633d', '#75804e', '#4b5d39'],
      crack: '#4d513a'
    },
    ground: {
      base: '#202a20', mid: '#2b3828', dark: '#18231b',
      patches: ['#30442d', '#3c4d32', '#47543a', '#242f24', '#586045'],
      flecks: ['#65714a', '#81764d', '#202b20', '#3c5637']
    },
    materials: {
      deck: 0x504632, trim: 0x897149, inset: 0x555b44, center: 0x5b503d,
      zone: [0x375239, 0x5b4339], shell: [0x697553, 0x806354], face: [0x596948, 0x70554a],
      field: [0x486642, 0x704d40], accent: [0x94b38b, 0xd29378],
      wall: 0x626a52, pillar: 0x7a6d50, floorTile: 0x5b614b,
      bannerBlue: 0x638b75, bannerRed: 0xa96755, wallEmissive: 0x1a2318
    },
    lighting: { key: 0xffe9cf, rim: 0xa8b987, sky: 0xdbe5c9, ground: 0x383c2a, fog: 0x2c3829 }
  },
  stone: {
    label: 'سنگی', detail: 'حیاط سنگ‌تراش',
    surface: {
      base: '#6c6b62',
      slabs: ['#79766b', '#87806e', '#70726a', '#918774', '#77766b', '#837b6c'],
      seam: '#5a5b53', edge: '#b2a487', moss: ['#74745d', '#8a8669', '#6a705b'],
      crack: '#55534b'
    },
    ground: {
      base: '#252522', mid: '#34332e', dark: '#1b1c1a',
      patches: ['#403e37', '#514d42', '#5b5548', '#292a26', '#464940'],
      flecks: ['#827965', '#665f51', '#20211e', '#8b816c']
    },
    materials: {
      deck: 0x55534a, trim: 0x9a8059, inset: 0x777064, center: 0x6c6559,
      zone: [0x48544a, 0x594744], shell: [0x788175, 0x8b7168], face: [0x747b70, 0x806b61],
      field: [0x5b6b58, 0x806055], accent: [0x9aaa91, 0xc7927b],
      wall: 0x777266, pillar: 0x96866b, floorTile: 0x747268,
      bannerBlue: 0x648c80, bannerRed: 0xb36f68, wallEmissive: 0x201e19
    },
    lighting: { key: 0xfff0dc, rim: 0xb9c7c0, sky: 0xe8ece5, ground: 0x46433a, fog: 0x3b3b35 }
  },
  volcanic: {
    label: 'آتشفشانی', detail: 'بازالت و گدازه',
    surface: {
      base: '#393c39',
      slabs: ['#474a45', '#3c423e', '#51504a', '#44413d', '#565047', '#414541'],
      seam: '#2d332f', edge: '#7c6d5b', moss: ['#6e4735', '#8a5037', '#5a4c3d'],
      crack: '#9b5839'
    },
    ground: {
      base: '#1c1e1d', mid: '#282724', dark: '#151817',
      patches: ['#302e29', '#3a312b', '#242927', '#45352d', '#202321'],
      flecks: ['#69503e', '#493b32', '#171b19', '#754530']
    },
    materials: {
      deck: 0x383734, trim: 0x8b5b3c, inset: 0x49443f, center: 0x423d39,
      zone: [0x3e5047, 0x594037], shell: [0x565c54, 0x6d5247], face: [0x4a514a, 0x60483e],
      field: [0x5e674c, 0x815241], accent: [0xb3a074, 0xd08767],
      wall: 0x514b46, pillar: 0x71604f, floorTile: 0x46423e,
      bannerBlue: 0x64867c, bannerRed: 0xb15d4d, wallEmissive: 0x28170f
    },
    lighting: { key: 0xffe2c2, rim: 0xc38a64, sky: 0xe2d7cb, ground: 0x34241d, fog: 0x342b26 }
  }
})

const ARENA_THEME_STORAGE_KEY = 'slotbrawl-arena-theme'
let activeArenaTheme = 'forest'
try {
  const savedArenaTheme = localStorage.getItem(ARENA_THEME_STORAGE_KEY)
  if (savedArenaTheme && ARENA_THEMES[savedArenaTheme]) activeArenaTheme = savedArenaTheme
} catch { /* Storage may be unavailable in a private browsing context. */ }
let arenaThemeRefs = null
const arenaThemeTextures = new Map()
const arenaPropInstances = []

function seededRandom(seed) {
  let value = seed >>> 0
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0
    return value / 4294967296
  }
}

function rgbaFromHex(hex, alpha) {
  const value = Number.parseInt(hex.slice(1), 16)
  return `rgba(${value >> 16},${(value >> 8) & 255},${value & 255},${alpha})`
}

function drawArenaPavers(context, width, height, theme, random) {
  const rows = 3, columns = 8
  const cellW = width / columns, cellH = height / rows
  context.lineJoin = 'round'
  for (let row = 0; row < rows; row++) {
    const offset = row % 2 ? -cellW * 0.42 : 0
    for (let col = -1; col <= columns; col++) {
      const x = col * cellW + offset
      const y = row * cellH
      const w = cellW * (0.91 + random() * 0.06)
      const h = cellH * (0.9 + random() * 0.07)
      const inset = 4 + random() * 5
      const colors = theme.surface.slabs
      const fill = colors[Math.floor(random() * colors.length)]
      const points = [
        [x + inset, y + inset],
        [x + w * 0.35, y + inset * (0.4 + random())],
        [x + w * 0.66, y + inset * (0.4 + random())],
        [x + w - inset, y + inset * (0.8 + random() * 0.5)],
        [x + w - inset * (0.6 + random()), y + h * 0.52],
        [x + w - inset, y + h - inset],
        [x + w * 0.57, y + h - inset * (0.5 + random())],
        [x + w * 0.24, y + h - inset],
        [x + inset, y + h * 0.72],
        [x + inset * (0.5 + random()), y + h * 0.32]
      ]
      context.beginPath()
      context.moveTo(points[0][0], points[0][1])
      for (let i = 1; i < points.length; i++) context.lineTo(points[i][0], points[i][1])
      context.closePath()
      context.fillStyle = fill
      context.fill()
      context.strokeStyle = rgbaFromHex(theme.surface.seam, 0.86)
      context.lineWidth = 2.5
      context.stroke()
      context.beginPath()
      context.moveTo(points[0][0] + 2, points[0][1] + 3)
      context.lineTo(points[1][0], points[1][1] + 2)
      context.lineTo(points[2][0], points[2][1] + 2)
      context.strokeStyle = rgbaFromHex(theme.surface.edge, 0.38)
      context.lineWidth = 1.5
      context.stroke()
      if (random() > 0.8) {
        context.beginPath()
        const crackX = x + w * (0.28 + random() * 0.44)
        const crackY = y + h * (0.36 + random() * 0.35)
        context.moveTo(crackX, crackY)
        context.lineTo(crackX + (random() - 0.5) * 20, crackY + 8 + random() * 17)
        context.lineTo(crackX + (random() - 0.5) * 35, crackY + 21 + random() * 22)
        context.strokeStyle = rgbaFromHex(theme.surface.crack, 0.32)
        context.lineWidth = 0.9
        context.stroke()
      }
      if (random() > 0.64) {
        context.beginPath()
        context.ellipse(x + w * random(), y + h * random(), 9 + random() * 17, 3 + random() * 7, random() * Math.PI, 0, Math.PI * 2)
        context.fillStyle = rgbaFromHex(theme.surface.moss[Math.floor(random() * theme.surface.moss.length)], 0.24)
        context.fill()
      }
    }
  }
}

function drawNaturalGround(context, width, height, theme, themeId, random) {
  const gradient = context.createRadialGradient(width * 0.47, height * 0.44, 10, width * 0.5, height * 0.5, width * 0.78)
  gradient.addColorStop(0, theme.ground.mid)
  gradient.addColorStop(1, theme.ground.base)
  context.fillStyle = gradient
  context.fillRect(0, 0, width, height)
  for (let i = 0; i < 210; i++) {
    const x = random() * width, y = random() * height
    const rx = 8 + random() * (themeId === 'forest' ? 76 : 54)
    const ry = 5 + random() * (themeId === 'forest' ? 34 : 26)
    context.beginPath()
    context.ellipse(x, y, rx, ry, random() * Math.PI, 0, Math.PI * 2)
    context.fillStyle = rgbaFromHex(theme.ground.patches[Math.floor(random() * theme.ground.patches.length)], 0.09 + random() * 0.13)
    context.fill()
  }
  if (themeId === 'forest') {
    for (let i = 0; i < 250; i++) {
      const x = random() * width, y = random() * height
      const length = 3 + random() * 10
      context.beginPath()
      context.moveTo(x, y)
      context.quadraticCurveTo(x + (random() - 0.5) * 7, y - length * 0.6, x + (random() - 0.5) * 10, y - length)
      context.strokeStyle = rgbaFromHex(theme.ground.flecks[Math.floor(random() * theme.ground.flecks.length)], 0.34 + random() * 0.24)
      context.lineWidth = 1 + random() * 1.1
      context.stroke()
    }
    for (let i = 0; i < 54; i++) {
      const x = random() * width, y = random() * height
      context.save()
      context.translate(x, y); context.rotate(random() * Math.PI)
      context.beginPath()
      context.moveTo(0, 0)
      context.quadraticCurveTo(10 + random() * 8, -5, 22 + random() * 8, 0)
      context.quadraticCurveTo(10 + random() * 8, 6, 0, 0)
      context.fillStyle = rgbaFromHex(theme.ground.flecks[Math.floor(random() * theme.ground.flecks.length)], 0.38 + random() * 0.22)
      context.fill()
      context.restore()
    }
  } else if (themeId === 'stone') {
    for (let i = 0; i < 150; i++) {
      const x = random() * width, y = random() * height
      context.beginPath()
      context.ellipse(x, y, 2 + random() * 8, 1 + random() * 4, random() * Math.PI, 0, Math.PI * 2)
      context.fillStyle = rgbaFromHex(theme.ground.flecks[Math.floor(random() * theme.ground.flecks.length)], 0.22 + random() * 0.25)
      context.fill()
    }
    for (let i = 0; i < 22; i++) {
      const x = random() * width, y = random() * height
      context.beginPath(); context.moveTo(x, y)
      context.lineTo(x + (random() - 0.5) * 26, y + 5 + random() * 12)
      context.lineTo(x + (random() - 0.5) * 42, y + 12 + random() * 19)
      context.strokeStyle = rgbaFromHex(theme.ground.dark, 0.56)
      context.lineWidth = 1.5; context.stroke()
    }
  } else {
    for (let i = 0; i < 34; i++) {
      let x = random() * width, y = random() * height
      context.beginPath(); context.moveTo(x, y)
      for (let step = 0; step < 4; step++) {
        x += (random() - 0.5) * 38; y += 9 + random() * 20
        context.lineTo(x, y)
      }
      context.strokeStyle = rgbaFromHex(theme.surface.crack, 0.12 + random() * 0.12)
      context.lineWidth = 2 + random() * 2; context.stroke()
      context.strokeStyle = rgbaFromHex(theme.surface.edge, 0.06)
      context.lineWidth = 1; context.stroke()
    }
    for (let i = 0; i < 75; i++) {
      const x = random() * width, y = random() * height
      context.beginPath(); context.ellipse(x, y, 2 + random() * 8, 1 + random() * 4, random() * Math.PI, 0, Math.PI * 2)
      context.fillStyle = rgbaFromHex(theme.ground.flecks[Math.floor(random() * theme.ground.flecks.length)], 0.16 + random() * 0.19)
      context.fill()
    }
  }
}

function createArenaTextureCanvas(themeId, surface = false) {
  const theme = ARENA_THEMES[themeId]
  const canvas = document.createElement('canvas')
  canvas.width = surface ? 1024 : 768
  canvas.height = surface ? 448 : 768
  const context = canvas.getContext('2d')
  const random = seededRandom((themeId === 'forest' ? 271 : themeId === 'stone' ? 419 : 733) + (surface ? 91 : 0))
  if (surface) {
    context.fillStyle = theme.surface.base
    context.fillRect(0, 0, canvas.width, canvas.height)
    drawArenaPavers(context, canvas.width, canvas.height, theme, random)
  } else {
    drawNaturalGround(context, canvas.width, canvas.height, theme, themeId, random)
  }
  return canvas
}

function canvasTexture(canvas, colorSpace = THREE.SRGBColorSpace) {
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = colorSpace
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
  texture.minFilter = THREE.LinearMipmapLinearFilter
  texture.magFilter = THREE.LinearFilter
  return texture
}

function createArenaBumpTexture(colorCanvas, seed) {
  const canvas = document.createElement('canvas')
  canvas.width = colorCanvas.width; canvas.height = colorCanvas.height
  const source = colorCanvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data
  const context = canvas.getContext('2d')
  const image = context.createImageData(canvas.width, canvas.height)
  const random = seededRandom(seed)
  for (let i = 0; i < source.length; i += 4) {
    const luminance = source[i] * 0.24 + source[i + 1] * 0.66 + source[i + 2] * 0.1
    const relief = Math.max(0, Math.min(255, 128 + (luminance - 128) * 0.22 + (random() - 0.5) * 15))
    image.data[i] = image.data[i + 1] = image.data[i + 2] = relief
    image.data[i + 3] = 255
  }
  context.putImageData(image, 0, 0)
  return canvasTexture(canvas, THREE.NoColorSpace)
}

function loadArenaSurfaceImage(themeId, textureSet) {
  const image = new Image()
  image.decoding = 'async'
  image.crossOrigin = 'anonymous'
  image.onload = () => {
    const canvas = document.createElement('canvas')
    canvas.width = image.naturalWidth
    canvas.height = image.naturalHeight
    const context = canvas.getContext('2d')
    context.drawImage(image, 0, 0)
    const surface = new THREE.Texture(image)
    surface.colorSpace = THREE.SRGBColorSpace
    surface.wrapS = surface.wrapT = THREE.MirroredRepeatWrapping
    surface.repeat.set((HALF_X + 0.52) / (HALF_Z + 0.38), 1)
    surface.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
    surface.minFilter = THREE.LinearMipmapLinearFilter
    surface.magFilter = THREE.LinearFilter
    surface.needsUpdate = true
    const bump = createArenaBumpTexture(canvas, themeId === 'forest' ? 829 : themeId === 'stone' ? 1123 : 1759)
    bump.wrapS = bump.wrapT = THREE.MirroredRepeatWrapping
    bump.repeat.copy(surface.repeat)
    bump.needsUpdate = true
    textureSet.surface = surface
    textureSet.bump = bump
    if (activeArenaTheme === themeId && arenaThemeRefs?.surface) {
      arenaThemeRefs.surface.map = surface
      arenaThemeRefs.surface.bumpMap = bump
      arenaThemeRefs.surface.needsUpdate = true
    }
  }
  image.src = `./textures/arena/${themeId}.jpg`
}

function getArenaThemeTextures(themeId) {
  if (!arenaThemeTextures.has(themeId)) {
    const surfaceCanvas = createArenaTextureCanvas(themeId, true)
    const backdropCanvas = createArenaTextureCanvas(themeId, false)
    const textureSet = {
      surface: canvasTexture(surfaceCanvas),
      bump: createArenaBumpTexture(surfaceCanvas, themeId === 'forest' ? 829 : themeId === 'stone' ? 1123 : 1759),
      backdrop: canvasTexture(backdropCanvas)
    }
    arenaThemeTextures.set(themeId, textureSet)
    loadArenaSurfaceImage(themeId, textureSet)
  }
  return arenaThemeTextures.get(themeId)
}

function applyArenaPropTheme(object, name, theme) {
  const materials = theme.materials
  const tint = name === 'wall' || name === 'wall_corner' || name === 'wall_broken' ? materials.wall
    : name === 'pillar' || name === 'column' ? materials.pillar
      : name.startsWith('floor_tile') || name.startsWith('floor_dirt') || name.startsWith('floor_wood') ? materials.floorTile
        : name === 'banner_blue' ? materials.bannerBlue
          : name === 'banner_red' ? materials.bannerRed : null
  object.traverse((mesh) => {
    if (!mesh.isMesh) return
    const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
    for (const material of list) {
      if (tint && material.color) material.color.setHex(tint)
      material.roughness = name.startsWith('banner') ? 0.82 : 0.88
      material.metalness = name.startsWith('banner') ? 0.03 : 0.08
      if (material.emissive && (name === 'wall' || name.startsWith('wall_'))) {
        material.emissive.setHex(materials.wallEmissive)
        material.emissiveIntensity = 0.035
      }
    }
  })
}

function setArenaTheme(themeId, { persist = true, closePicker = true } = {}) {
  if (!ARENA_THEMES[themeId]) return false
  activeArenaTheme = themeId
  const theme = ARENA_THEMES[themeId]
  const palette = theme.materials
  const refs = arenaThemeRefs
  if (refs) {
    const textures = getArenaThemeTextures(themeId)
    refs.surface.map = textures.surface
    refs.surface.bumpMap = textures.bump
    refs.surface.needsUpdate = true
    refs.backdrop.map = textures.backdrop
    refs.backdrop.needsUpdate = true
    refs.deckBody.color.setHex(palette.deck)
    refs.deckTrim.color.setHex(palette.trim)
    refs.deckInset.color.setHex(palette.inset)
    refs.center.color.setHex(palette.center)
    refs.centerSeam.color.setHex(palette.trim)
    refs.laneLock.color.setHex(palette.trim)
    refs.laneRivet.color.setHex(palette.inset)
    refs.outerRail.color.setHex(palette.trim)
    refs.cornerStud.color.setHex(palette.trim)
    refs.archStone.color.setHex(palette.wall)
    refs.archTrim.color.setHex(palette.trim)
    for (let team = 0; team < 2; team++) {
      refs.shell[team].color.setHex(palette.shell[team])
      refs.face[team].color.setHex(palette.face[team])
      refs.frame[team].color.setHex(palette.accent[team])
      refs.frame[team].emissive.setHex(0x000000)
      refs.zone[team].color.setHex(palette.field[team])
    }
    key.color.setHex(theme.lighting.key)
    rim.color.setHex(theme.lighting.rim)
    hemiLight.color.setHex(theme.lighting.sky)
    hemiLight.groundColor.setHex(theme.lighting.ground)
    scene.fog.color.setHex(theme.lighting.fog)
    for (const entry of arenaPropInstances) applyArenaPropTheme(entry.object, entry.name, theme)
  }
  const battle = $('battle')
  if (battle) battle.dataset.arenaTheme = themeId
  const current = $('arenaThemeCurrent')
  if (current) current.textContent = theme.label
  const swatch = $('arenaThemeCurrentSwatch')
  if (swatch) swatch.dataset.theme = themeId
  const toggle = $('arenaThemeToggle')
  if (toggle) toggle.setAttribute('aria-label', `انتخاب تم زمین؛ اکنون ${theme.label}`)
  for (const option of document.querySelectorAll('[data-arena-theme-choice]')) {
    const selected = option.dataset.arenaThemeChoice === themeId
    option.setAttribute('aria-pressed', String(selected))
    option.classList.toggle('is-selected', selected)
  }
  if (persist) {
    try { localStorage.setItem(ARENA_THEME_STORAGE_KEY, themeId) } catch { /* The visual selection still works without persistence. */ }
  }
  if (closePicker) {
    const options = $('arenaThemeOptions')
    if (options) options.hidden = true
    if (toggle) toggle.setAttribute('aria-expanded', 'false')
  }
  return true
}

function buildArena() {
  const deckTrim = new THREE.MeshStandardMaterial({ color: 0x897149, metalness: 0.22, roughness: 0.7 })
  const deckBody = new THREE.MeshStandardMaterial({ color: 0x504632, metalness: 0.08, roughness: 0.92 })
  const deckInset = new THREE.MeshStandardMaterial({ color: 0x555b44, metalness: 0.06, roughness: 0.88 })
  const centerStone = new THREE.MeshStandardMaterial({ color: 0x5b503d, metalness: 0.06, roughness: 0.9 })

  // A grounded, hand-laid stone platform with a muted timber/stone reveal rather than a glowing metal rim.
  addArenaPlate(HALF_X + 1.0, HALF_Z + 0.86, 0.62, -0.26, deckBody, 0.18, 0.12)
  addArenaPlate(HALF_X + 0.77, HALF_Z + 0.62, 0.21, -0.035, deckTrim, 0.085, 0.04)
  addArenaPlate(HALF_X + 0.52, HALF_Z + 0.38, 0.14, 0.065, deckInset, 0.07, 0.03)

  const initialTextures = getArenaThemeTextures(activeArenaTheme)
  const backdropMaterial = new THREE.MeshBasicMaterial({ map: initialTextures.backdrop, toneMapped: false })
  const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), backdropMaterial)
  backdrop.rotation.x = -Math.PI / 2
  backdrop.position.y = -1.045
  backdrop.renderOrder = -2
  boardGroup.add(backdrop)
  const arenaSurfaceMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff, map: initialTextures.surface, bumpMap: initialTextures.bump,
    bumpScale: 0.035, metalness: 0.025, roughness: 0.92
  })
  const arenaSurface = new THREE.Mesh(new THREE.PlaneGeometry((HALF_X + 0.52) * 2, (HALF_Z + 0.38) * 2), arenaSurfaceMaterial)
  arenaSurface.rotation.x = -Math.PI / 2
  arenaSurface.position.y = 0.069
  arenaSurface.receiveShadow = true
  boardGroup.add(arenaSurface)

  // Matte, earth-toned pavers keep the grid legible without neon runes or sci-fi LEDs.
  const initialPalette = ARENA_THEMES[activeArenaTheme].materials
  const tileShellGeo = new RoundedBoxGeometry(TILE_X * 0.96, 0.12, TILE_Z * 0.92, 4, 0.055)
  const tileFaceGeo = new RoundedBoxGeometry(TILE_X * 0.84, 0.035, TILE_Z * 0.79, 4, 0.04)
  const tileShellMat = initialPalette.shell.map((color) => new THREE.MeshStandardMaterial({
    color, metalness: 0.055, roughness: 0.9
  }))
  const tileFaceMat = initialPalette.face.map((color) => new THREE.MeshStandardMaterial({
    color, metalness: 0.02, roughness: 0.94
  }))
  const fieldGlowMat = initialPalette.field.map((color) => new THREE.MeshBasicMaterial({
    color, transparent: true, opacity: 0.11, side: THREE.DoubleSide, depthWrite: false, toneMapped: false
  }))
  const frameMat = initialPalette.accent.map((color) => new THREE.MeshStandardMaterial({
    color, metalness: 0.12, roughness: 0.78, emissive: 0x000000, emissiveIntensity: 0
  }))
  const targetFillGeo = new THREE.PlaneGeometry(TILE_X * 0.66, TILE_Z * 0.62)
  const targetRingGeo = new THREE.RingGeometry(0.42, 0.48, 32)
  const targetCoreGeo = new THREE.OctahedronGeometry(0.082, 0)
  const targetMaterial = (opacity) => new THREE.MeshBasicMaterial({
    color: 0x57e8d3, transparent: true, opacity, side: THREE.DoubleSide,
    depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending
  })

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

        const fill = new THREE.Mesh(targetFillGeo, targetMaterial(0))
        fill.rotation.x = -Math.PI / 2
        fill.position.set(x, 0.178, z)
        fill.visible = false
        fill.renderOrder = 2
        boardGroup.add(fill)
        const ring = new THREE.Mesh(targetRingGeo, targetMaterial(0))
        ring.rotation.x = -Math.PI / 2
        ring.scale.set(1.42, 1.08, 1)
        ring.position.set(x, 0.185, z)
        ring.visible = false
        ring.renderOrder = 3
        boardGroup.add(ring)
        const core = new THREE.Mesh(targetCoreGeo, targetMaterial(0))
        core.position.set(x, 0.232, z)
        core.visible = false
        core.renderOrder = 4
        boardGroup.add(core)
        boardCellVisuals.set(boardCellKey(team, c, l), {
          team, c, l, fill, ring, core, mode: 'idle', color: 0x57e8d3,
          fillOpacity: 0, ringOpacity: 0, coreOpacity: 0, phase: Math.random() * Math.PI * 2
        })
      }
    }
  }

  // A rough stone seam and low brass-toned studs divide the teams without a luminous power conduit.
  const channel = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.19, LANES * TILE_Z + 0.45, 4, 0.075), centerStone)
  channel.position.set(0, 0.1, 0)
  channel.castShadow = true
  channel.receiveShadow = true
  boardGroup.add(channel)
  const centerSeam = new THREE.MeshStandardMaterial({ color: initialPalette.trim, metalness: 0.12, roughness: 0.8 })
  const seam = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.018, LANES * TILE_Z + 0.15), centerSeam)
  seam.position.set(0, 0.203, 0)
  boardGroup.add(seam)
  const laneLock = new THREE.MeshStandardMaterial({ color: initialPalette.trim, metalness: 0.16, roughness: 0.72 })
  const laneRivet = new THREE.MeshStandardMaterial({ color: initialPalette.inset, metalness: 0.08, roughness: 0.84 })
  for (let lane = 0; lane < LANES; lane++) {
    const z = laneZ(lane)
    const lock = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.055, 8), laneLock)
    lock.position.set(0, 0.22, z)
    lock.castShadow = true
    boardGroup.add(lock)
    const rivet = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 6), laneRivet)
    rivet.position.set(0, 0.251, z)
    boardGroup.add(rivet)
  }

  // Plain inset rails and stone corner caps finish the board without glowing trim.
  const outerRail = new THREE.MeshStandardMaterial({ color: initialPalette.trim, metalness: 0.1, roughness: 0.82 })
  for (const z of [-HALF_Z - 0.08, HALF_Z + 0.08]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(HALF_X * 2 + 0.56, 0.07, 0.085), outerRail)
    rail.position.set(0, 0.115, z)
    rail.castShadow = true
    boardGroup.add(rail)
  }
  for (const x of [-HALF_X - 0.08, HALF_X + 0.08]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.07, HALF_Z * 2 - 0.2), outerRail)
    rail.position.set(x, 0.115, 0)
    rail.castShadow = true
    boardGroup.add(rail)
  }
  const cornerStudGeo = new THREE.CylinderGeometry(0.14, 0.16, 0.075, 8)
  const cornerStud = new THREE.MeshStandardMaterial({ color: initialPalette.inset, metalness: 0.08, roughness: 0.86 })
  for (const x of [-HALF_X + 0.15, HALF_X - 0.15]) {
    for (const z of [-HALF_Z + 0.12, HALF_Z - 0.12]) {
      const stud = new THREE.Mesh(cornerStudGeo, cornerStud)
      stud.position.set(x, 0.2, z)
      boardGroup.add(stud)
    }
  }

  // The back wall resolves into a ceremonial arch, not a pair of oversized floating rings.
  const archZ = -HALF_Z - 0.65
  const archStone = new THREE.MeshStandardMaterial({ color: initialPalette.wall, metalness: 0.035, roughness: 0.91 })
  const archTrimMat = new THREE.MeshStandardMaterial({ color: initialPalette.trim, metalness: 0.12, roughness: 0.8 })
  const arch = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.15, 10, 72, Math.PI), archStone)
  arch.position.set(0, 1.25, archZ)
  arch.castShadow = true
  boardGroup.add(arch)
  const archTrim = new THREE.Mesh(new THREE.TorusGeometry(2.0, 0.032, 8, 72, Math.PI), archTrimMat)
  archTrim.position.set(0, 1.25, archZ + 0.16)
  boardGroup.add(archTrim)
  for (const side of [-1, 1]) {
    const post = new THREE.Mesh(new RoundedBoxGeometry(0.46, 2.0, 0.58, 4, 0.1), archStone)
    post.position.set(side * 2.15, 0.82, archZ)
    post.castShadow = true
    boardGroup.add(post)
    const base = new THREE.Mesh(new RoundedBoxGeometry(0.82, 0.18, 0.86, 4, 0.07), archTrimMat)
    base.position.set(side * 2.15, 0.16, archZ)
    boardGroup.add(base)
    const cap = new THREE.Mesh(new RoundedBoxGeometry(0.72, 0.16, 0.76, 4, 0.06), archTrimMat)
    cap.position.set(side * 2.15, 1.75, archZ)
    boardGroup.add(cap)
  }
  const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), archTrimMat)
  crest.position.set(0, 3.46, archZ)
  crest.rotation.z = Math.PI / 4
  crest.castShadow = true
  boardGroup.add(crest)

  arenaThemeRefs = {
    deckBody, deckTrim, deckInset, center: centerStone, centerSeam, laneLock, laneRivet,
    outerRail, cornerStud, backdrop: backdropMaterial, surface: arenaSurfaceMaterial,
    zone: fieldGlowMat, shell: tileShellMat, face: tileFaceMat, frame: frameMat,
    archStone, archTrim: archTrimMat
  }
  setArenaTheme(activeArenaTheme, { persist: false, closePicker: false })
}


/* ---------- crystals ---------- */
function buildCrystal(team) {
  const g = new THREE.Group()
  const color = team === 0 ? 0x68c5b6 : 0xd77f8d
  const stone = team === 0 ? 0x263c3b : 0x3d2c32
  const metal = new THREE.MeshStandardMaterial({ color: 0x95815f, metalness: 0.76, roughness: 0.3, emissive: 0x2b2113, emissiveIntensity: 0.12 })
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(1.34, 1.58, 0.38, 10),
    new THREE.MeshStandardMaterial({ color: stone, metalness: 0.48, roughness: 0.42 }))
  foot.position.y = 0.19; foot.castShadow = true; g.add(foot)
  const lowerBand = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.055, 8, 32), metal)
  lowerBand.rotation.x = Math.PI / 2; lowerBand.position.y = 0.36; g.add(lowerBand)
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.28, 0.20, 10), metal)
  crown.position.y = 0.46; crown.castShadow = true; g.add(crown)
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.05, 10, 48),
    new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.24, metalness: 0.58, roughness: 0.26 }))
  ring.rotation.x = Math.PI / 2; ring.position.y = 0.61; g.add(ring)

  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.77, 0),
    new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.32, roughness: 0.2, metalness: 0.24, flatShading: true }))
  gem.scale.y = 1.62; gem.position.y = 1.56; gem.castShadow = true
  const gemLight = new THREE.PointLight(color, 0.72, 6.5, 2); gemLight.position.set(0, 1.75, 0); g.add(gemLight)
  g.add(gem)
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.38, 4.6, 12, 1, true),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.022, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }))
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
  return Promise.all(Object.entries(MODEL_FILES).map(([key, url]) => new Promise((resolve) => {
    gltfLoader.load(url, (gltf) => { MODELS[key] = gltf; resolve(key) }, undefined, () => resolve(null))
  })))
}

const TEAM_TINT = { 0: new THREE.Color(0xffffff), 1: new THREE.Color(0xff6f86) }

function recolorBlazeGeometry(geometry) {
  const colors = geometry.getAttribute('color')
  const positions = geometry.getAttribute('position')
  if (!colors || !positions) return
  geometry.computeBoundingBox()
  const minY = geometry.boundingBox.min.y
  const height = Math.max(geometry.boundingBox.max.y - minY, 1e-3)

  const toHsv = (r, g, b) => {
    const max = Math.max(r, g, b), min = Math.min(r, g, b), delta = max - min
    let h = 0
    if (delta > 1e-5) {
      if (max === r) h = ((g - b) / delta) % 6
      else if (max === g) h = (b - r) / delta + 2
      else h = (r - g) / delta + 4
      h /= 6
      if (h < 0) h += 1
    }
    return [h, max <= 1e-5 ? 0 : delta / max, max]
  }
  const fromHsv = (h, s, v) => {
    const i = Math.floor(h * 6), f = h * 6 - i
    const p = v * (1 - s), q = v * (1 - f * s), t = v * (1 - (1 - f) * s)
    switch (i % 6) {
      case 0: return [v, t, p]
      case 1: return [q, v, p]
      case 2: return [p, v, t]
      case 3: return [p, q, v]
      case 4: return [t, p, v]
      default: return [v, p, q]
    }
  }

  for (let i = 0; i < colors.count; i++) {
    let r = colors.getX(i), g = colors.getY(i), b = colors.getZ(i)
    const light = (r + g + b) / 3
    if (light < 0.055) continue // keep the sculpt's inked seams and eye details dark
    const y = clamp((positions.getY(i) - minY) / height, 0, 1)
    const neutral = Math.max(r, g, b) - Math.min(r, g, b) < 0.095

    if (neutral) {
      if (y > 0.93) {
        // Turn the source's chalk-white crown into warm, readable forged gold.
        r = clamp(light * 1.18 + 0.08, 0, 1)
        g = clamp(light * 0.82 + 0.045, 0, 1)
        b = clamp(light * 0.34 + 0.012, 0, 1)
      } else if (y > 0.7) {
        // Warm the sculpt's clay-grey face to a clearly readable ember-lit skin tone.
        r = clamp(light * 1.18 + 0.045, 0, 1)
        g = clamp(light * 0.82 + 0.02, 0, 1)
        b = clamp(light * 0.62 + 0.015, 0, 1)
      } else {
        // Neutral armor becomes dark volcanic iron so the orange cloth and gold regalia read as Blaze.
        const armor = y < 0.2 ? 0.40 : 0.56
        r = clamp(light * armor + 0.024, 0, 1)
        g = clamp(light * armor * 0.63 + 0.016, 0, 1)
        b = clamp(light * armor * 0.72 + 0.025, 0, 1)
      }
    } else {
      const [h, saturation, value] = toHsv(r, g, b)
      if (h < 0.13 || h > 0.98) {
        // Strengthen the existing orange cloth without flattening its hand-painted shading.
        ;[r, g, b] = fromHsv(h, clamp(saturation * 1.18 + 0.035, 0, 0.96), clamp(value * 1.1 + 0.025, 0, 0.96))
      }
    }
    colors.setXYZ(i, r, g, b)
  }
  colors.needsUpdate = true
}

function createBlazeRegalia(root, rig, team) {
  const height = rig?.height || 1.65
  const emberColor = team === 0 ? 0xff652c : 0xff4f79
  const coreColor = team === 0 ? 0xffd26f : 0xffb4c4
  const makeMaterial = (color, options = {}) => {
    const material = new THREE.MeshStandardMaterial({
      color, metalness: 0.34, roughness: 0.38, ...options
    })
    material.userData.ownedMaterial = true
    material.userData.baseEm = material.emissiveIntensity || 0
    return material
  }
  const gold = makeMaterial(0xffc65c, { metalness: 0.76, roughness: 0.26, emissive: 0x8d3308, emissiveIntensity: 0.18 })
  const ember = makeMaterial(emberColor, { metalness: 0.16, roughness: 0.31, emissive: emberColor, emissiveIntensity: 0.52 })
  const core = makeMaterial(coreColor, { metalness: 0.28, roughness: 0.24, emissive: coreColor, emissiveIntensity: 0.72 })
  const ownMesh = (geometry, material, parent) => {
    const mesh = new THREE.Mesh(geometry, material)
    mesh.userData.ownedGeometry = true
    mesh.castShadow = true
    mesh.receiveShadow = false
    parent.add(mesh)
    return mesh
  }

  // A fitted gold diadem keeps Blaze's crown legible without swallowing the face.
  const head = rig?.bones.head || root
  const crown = new THREE.Group()
  crown.position.y = rig ? height * 0.05 : height * 0.94
  head.add(crown)
  const band = ownMesh(new THREE.CylinderGeometry(height * 0.145, height * 0.17, height * 0.052, 8), gold, crown)
  band.position.y = height * 0.004
  const frontRim = ownMesh(new THREE.TorusGeometry(height * 0.148, height * 0.012, 6, 28), core, crown)
  frontRim.rotation.x = Math.PI / 2
  frontRim.position.set(0, -height * 0.018, height * 0.008)
  for (const [index, x] of [-0.12, 0, 0.12].entries()) {
    const point = ownMesh(new THREE.ConeGeometry(height * (index === 1 ? 0.047 : 0.039), height * (index === 1 ? 0.14 : 0.105), 5), index === 1 ? core : gold, crown)
    point.position.set(x * height, height * 0.043, height * 0.008)
    point.rotation.z = x * -0.6
  }
  const crownGem = ownMesh(new THREE.OctahedronGeometry(height * 0.037, 0), ember, crown)
  crownGem.scale.set(0.82, 1.16, 0.52)
  crownGem.position.set(0, -height * 0.008, height * 0.155)

  // Tiny warm eyes and a smile give the grey source face an intentional hero expression.
  const face = new THREE.Group()
  face.position.set(0, -height * 0.045, height * 0.29)
  head.add(face)
  const eyeSocket = makeMaterial(0x3a2020, { metalness: 0.12, roughness: 0.48 })
  const eyeLight = makeMaterial(coreColor, { emissive: coreColor, emissiveIntensity: 0.32, roughness: 0.28 })
  for (const side of [-1, 1]) {
    const socket = ownMesh(new THREE.SphereGeometry(height * 0.032, 10, 8), eyeSocket, face)
    socket.scale.set(1.22, 0.76, 0.38)
    socket.position.set(side * height * 0.095, 0, 0)
    const glint = ownMesh(new THREE.SphereGeometry(height * 0.012, 8, 6), eyeLight, face)
    glint.position.set(side * height * 0.095 + height * 0.008, height * 0.002, height * 0.012)
  }
  const smile = ownMesh(new THREE.SphereGeometry(height * 0.025, 10, 6), eyeSocket, face)
  smile.scale.set(1.6, 0.27, 0.35)
  smile.position.set(0, -height * 0.09, height * 0.004)

  // A compact blazing crest makes the chest read at both the lobby and board camera distances.
  const chest = rig?.bones.chest || root
  const crest = new THREE.Group()
  crest.position.set(0, rig ? -height * 0.10 : height * 0.66, rig ? height * 0.335 : height * 0.23)
  chest.add(crest)
  const crestFrame = ownMesh(new THREE.OctahedronGeometry(height * 0.082, 0), gold, crest)
  crestFrame.scale.set(0.84, 1.28, 0.36)
  const crestCore = ownMesh(new THREE.OctahedronGeometry(height * 0.046, 0), core, crest)
  crestCore.scale.set(0.86, 1.24, 0.52)
  crestCore.position.z = height * 0.038
  const crestSpark = ownMesh(new THREE.OctahedronGeometry(height * 0.025, 0), ember, crest)
  crestSpark.position.set(0, -height * 0.015, height * 0.071)

  // Paired ember pauldrons give the generated model a readable, unmistakably fiery silhouette.
  for (const side of [-1, 1]) {
    const shoulder = rig?.bones[side < 0 ? 'upperArmL' : 'upperArmR'] || root
    const plate = ownMesh(new THREE.SphereGeometry(height * 0.105, 10, 8), gold, shoulder)
    plate.position.set(side * height * 0.04, rig ? -height * 0.02 : height * 0.72, rig ? height * 0.07 : height * 0.13)
    plate.scale.set(1.24, 0.72, 0.82)
    const flame = ownMesh(new THREE.ConeGeometry(height * 0.043, height * 0.16, 5), ember, shoulder)
    flame.position.set(side * height * 0.06, rig ? height * 0.075 : height * 0.84, rig ? height * 0.10 : height * 0.14)
    flame.rotation.z = side * -0.25
  }

  const motes = new THREE.Group()
  const moteGeometry = new THREE.TetrahedronGeometry(height * 0.044, 0)
  const moteMats = [
    new THREE.MeshBasicMaterial({ color: emberColor, transparent: true, opacity: 0.9, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending }),
    new THREE.MeshBasicMaterial({ color: coreColor, transparent: true, opacity: 0.9, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending })
  ]
  for (const material of moteMats) material.userData.ownedMaterial = true
  root.add(motes)
  const motesList = []
  for (let i = 0; i < 7; i++) {
    const mote = ownMesh(moteGeometry, moteMats[i % moteMats.length], motes)
    mote.userData.seed = (i / 5) * Math.PI * 2
    mote.userData.band = i % 3
    mote.scale.setScalar(i % 2 ? 1 : 0.72)
    motesList.push(mote)
  }
  const light = new THREE.PointLight(0xff7437, 0.48, height * 2.5, 2)
  light.position.set(0, height * 0.64, height * 0.16)
  root.add(light)
  return { motes: motesList, moteMaterials: moteMats, height, light }
}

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
      if (key === 'blaze' && o.geometry?.getAttribute('color')) {
        o.geometry = o.geometry.clone()
        o.geometry.userData.blazeInstanceGeometry = true
        recolorBlazeGeometry(o.geometry)
        o.userData.ownedGeometry = true
      }
      if (o.material) {
        o.material = Array.isArray(o.material) ? o.material.map((material) => material.clone()) : o.material.clone()
        const materials = Array.isArray(o.material) ? o.material : [o.material]
        for (const material of materials) {
          material.userData.ownedMaterial = true
          if (team === 1) {
            material.color = material.color.clone().lerp(tint, tintStrength)
            if (material.emissive) material.emissive = new THREE.Color(0x2a0410)
          }
          if (key === 'blaze') material.color.multiply(new THREE.Color(0xffe5ce))
          if (material.map) material.map.colorSpace = THREE.SRGBColorSpace
          material.metalness = key === 'blaze' ? 0.08 : 0
          material.roughness = key === 'blaze' ? 0.7 : 0.85
          if (key === 'blaze' && material.emissive) {
            material.emissive.setHex(team === 0 ? 0x351006 : 0x30040d)
            material.emissiveIntensity = 0.14
          }
          if (material.emissive) material.userData.baseEm = material.emissiveIntensity || 0
        }
      }
    }
  })
  const animations = src.animations || []
  const rig = key === 'blaze' && !animations.length ? createBlazeRig(root) : null
  const modelRoot = rig?.root || root
  if (rig) {
    root.traverse((object) => {
      if (object.isMesh && object.geometry?.userData.blazeInstanceGeometry) object.geometry.dispose()
    })
    modelRoot.traverse((object) => {
      if (object.isSkinnedMesh) {
        object.userData.ownedGeometry = true
        const materials = Array.isArray(object.material) ? object.material : [object.material]
        for (const material of materials) material.userData.ownedMaterial = true
      }
    })
  }
  const blazeFx = key === 'blaze' ? createBlazeRegalia(modelRoot, rig, team) : null
  const mixer = animations.length ? new THREE.AnimationMixer(modelRoot) : null
  const actions = {}
  if (mixer) {
    for (const clip of animations) actions[clip.name] = mixer.clipAction(clip)
  }
  return { root: modelRoot, mixer, actions, current: null, rig, modelKey: key, blazeFx }
}

const EQUIPMENT_NODE_NAMES = new Set([
  '1H_Sword_Offhand', 'Badge_Shield', 'Rectangle_Shield', 'Round_Shield', 'Spike_Shield',
  '1H_Sword', '2H_Sword', 'Knife_Offhand', '1H_Crossbow', '2H_Crossbow', 'Knife',
  '2H_Staff', '1H_Axe_Offhand', 'Barbarian_Round_Shield', '1H_Axe', '2H_Axe'
])
const EQUIPMENT_LOADOUTS = Object.freeze({
  sword: [
    { node: '1H_Sword', slot: 'right', kind: 'sword' }
  ],
  swordShield: [
    { node: '1H_Sword', slot: 'right', kind: 'sword' },
    { node: 'Round_Shield', slot: 'left', kind: 'shield' }
  ],
  crossbow: [
    { node: '2H_Crossbow', slot: 'right', kind: 'crossbow' }
  ],
  staff: [
    { node: '2H_Staff', slot: 'right', kind: 'staff' }
  ],
  bomb: [
    { slot: 'right', kind: 'bomb' }
  ],
  greatAxe: [
    { node: '2H_Axe', slot: 'right', kind: 'axe' }
  ],
  dualDaggers: [
    { node: 'Knife_Offhand', slot: 'left', kind: 'dagger' },
    { node: 'Knife', slot: 'right', kind: 'dagger' }
  ],
  emberSword: [
    { slot: 'right', kind: 'emberSword' }
  ]
})

function createAttachedWeapon(kind, team) {
  const group = new THREE.Group()
  group.name = `RiggedWeapon_${kind}`
  group.userData.ownedGeometry = false
  const enemy = team === 1
  const steel = new THREE.MeshStandardMaterial({ color: enemy ? 0xe1bac3 : 0xd8e6ee, metalness: 0.76, roughness: 0.28 })
  const darkSteel = new THREE.MeshStandardMaterial({ color: enemy ? 0x9b3853 : 0x435565, metalness: 0.62, roughness: 0.34 })
  const leather = new THREE.MeshStandardMaterial({ color: enemy ? 0x4c1f31 : 0x69432f, metalness: 0.08, roughness: 0.68 })
  const gold = new THREE.MeshStandardMaterial({ color: enemy ? 0xe8798c : 0xffc85c, metalness: 0.72, roughness: 0.26, emissive: enemy ? 0x4b1021 : 0x4b2705, emissiveIntensity: 0.18 })
  const fire = new THREE.MeshStandardMaterial({ color: 0xff872f, metalness: 0.36, roughness: 0.25, emissive: 0xff4b16, emissiveIntensity: 1.15 })
  const ownedMaterials = [steel, darkSteel, leather, gold, fire]
  for (const material of ownedMaterials) material.userData.ownedMaterial = true
  const part = (geometry, material, position = [0, 0, 0], rotation = [0, 0, 0]) => {
    const mesh = new THREE.Mesh(geometry, material)
    mesh.position.set(...position)
    mesh.rotation.set(...rotation)
    mesh.castShadow = true
    mesh.userData.ownedGeometry = true
    group.add(mesh)
    return mesh
  }
  const makeBladeShape = (length, halfWidth, material, z = 0) => {
    const shape = new THREE.Shape()
    shape.moveTo(0, -0.02)
    shape.lineTo(-halfWidth * 0.7, 0.10)
    shape.lineTo(-halfWidth, length * 0.78)
    shape.lineTo(0, length)
    shape.lineTo(halfWidth, length * 0.78)
    shape.lineTo(halfWidth * 0.7, 0.10)
    shape.closePath()
    const geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.035, bevelEnabled: false, curveSegments: 1 })
    geometry.translate(0, 0, z - 0.0175)
    return part(geometry, material)
  }
  const makeHandle = (length = 0.24) => {
    part(new THREE.CylinderGeometry(0.026, 0.034, length, 6), leather, [0, -length * 0.5, 0])
    part(new THREE.CylinderGeometry(0.045, 0.045, 0.045, 6), gold, [0, -length + 0.012, 0])
  }

  if (kind === 'sword' || kind === 'emberSword' || kind === 'dagger') {
    const dagger = kind === 'dagger'
    const length = dagger ? 0.48 : kind === 'emberSword' ? 0.78 : 0.68
    makeHandle(dagger ? 0.18 : 0.27)
    part(new THREE.BoxGeometry(dagger ? 0.20 : 0.29, 0.055, 0.07), gold, [0, 0.005, 0])
    makeBladeShape(length, dagger ? 0.045 : 0.074, kind === 'emberSword' ? fire : steel)
    if (kind === 'emberSword') {
      part(new THREE.BoxGeometry(0.027, length * 0.72, 0.018), gold, [0, length * 0.42, 0.024])
      const guardGem = part(new THREE.OctahedronGeometry(0.065, 0), gold, [0, -0.005, 0.06])
      guardGem.scale.set(0.82, 0.72, 0.65)
    }
    group.rotation.y = kind === 'emberSword' ? 0 : Math.PI
    group.position.y = kind === 'emberSword' ? 0 : 0.025
    if (kind === 'emberSword') group.rotation.z = -0.10
  } else if (kind === 'shield') {
    const shape = new THREE.Shape()
    shape.moveTo(0, 0.34)
    shape.lineTo(0.27, 0.26)
    shape.lineTo(0.24, -0.08)
    shape.lineTo(0, -0.34)
    shape.lineTo(-0.24, -0.08)
    shape.lineTo(-0.27, 0.26)
    shape.closePath()
    const shield = part(new THREE.ShapeGeometry(shape), darkSteel, [0, 0, 0.02])
    shield.material.side = THREE.DoubleSide
    const inner = part(new THREE.ShapeGeometry(shape), gold, [0, 0, 0.035])
    inner.scale.set(0.68, 0.69, 1)
    inner.material.side = THREE.DoubleSide
    part(new THREE.SphereGeometry(0.065, 8, 6), steel, [0, 0.02, 0.075])
    group.position.set(0, 0.025, 0.14)
  } else if (kind === 'crossbow') {
    part(new THREE.BoxGeometry(0.13, 0.55, 0.10), leather, [0, 0.08, 0])
    part(new THREE.BoxGeometry(0.54, 0.075, 0.07), darkSteel, [0, 0.19, 0])
    part(new THREE.BoxGeometry(0.34, 0.035, 0.035), gold, [0, 0.20, 0.045])
    part(new THREE.BoxGeometry(0.075, 0.18, 0.07), steel, [0, 0.36, 0.018])
    group.rotation.y = Math.PI / 2
    group.position.set(-0.10, -0.01, 0)
  } else if (kind === 'staff') {
    part(new THREE.CylinderGeometry(0.035, 0.05, 0.92, 7), leather, [0, 0.38, 0])
    part(new THREE.CylinderGeometry(0.07, 0.07, 0.055, 7), gold, [0, -0.08, 0])
    part(new THREE.SphereGeometry(0.15, 10, 8), fire, [0, 0.91, 0])
    const halo = part(new THREE.TorusGeometry(0.18, 0.018, 5, 16), gold, [0, 0.91, 0], [Math.PI / 2, 0, 0])
    halo.scale.set(0.85, 1, 1)
    group.rotation.y = Math.PI
  } else if (kind === 'axe') {
    part(new THREE.CylinderGeometry(0.035, 0.045, 0.92, 7), leather, [0, 0.22, 0])
    const axeShape = new THREE.Shape()
    axeShape.moveTo(0, 0.56)
    axeShape.lineTo(0.20, 0.48)
    axeShape.lineTo(0.37, 0.28)
    axeShape.lineTo(0.34, -0.05)
    axeShape.lineTo(0.12, -0.18)
    axeShape.lineTo(0, -0.08)
    axeShape.closePath()
    const axe = part(new THREE.ExtrudeGeometry(axeShape, { depth: 0.055, bevelEnabled: false }), steel, [0, 0, 0])
    axe.material.side = THREE.DoubleSide
    part(new THREE.BoxGeometry(0.22, 0.045, 0.08), gold, [0.02, 0.48, 0])
    group.rotation.y = Math.PI
    group.position.y = 0.025
  } else if (kind === 'bomb') {
    const body = part(new THREE.SphereGeometry(0.16, 10, 8), darkSteel, [0, 0.06, 0])
    body.scale.set(1, 0.94, 0.96)
    part(new THREE.TorusGeometry(0.15, 0.018, 5, 16), gold, [0, 0.07, 0], [Math.PI / 2, 0, 0])
    part(new THREE.CylinderGeometry(0.028, 0.035, 0.12, 5), leather, [0, 0.215, 0])
    const spark = part(new THREE.OctahedronGeometry(0.052, 0), fire, [0.035, 0.30, 0])
    spark.userData.spark = true
    group.userData.spark = spark
    group.rotation.y = Math.PI
    group.position.y = 0.035
  }

  return group
}

function findModelHandSlot(root, side) {
  const suffix = side === 'left' ? 'l' : 'r'
  return root.getObjectByName(`handslot.${suffix}`) || root.getObjectByName(`handslot${suffix}`)
}

function equipModelLoadout(inst, loadoutName, team) {
  if (!inst?.root) return { parts: [], sparkWeapon: null }
  const specs = EQUIPMENT_LOADOUTS[loadoutName] || []
  const weaponNodes = new Map()
  inst.root.traverse((object) => {
    if (!EQUIPMENT_NODE_NAMES.has(object.name)) return
    object.visible = false
    if (!weaponNodes.has(object.name)) weaponNodes.set(object.name, object)
  })
  const handSlots = {
    left: findModelHandSlot(inst.root, 'left') || inst.rig?.bones?.fingersL || inst.rig?.bones?.handL,
    right: findModelHandSlot(inst.root, 'right') || inst.rig?.bones?.fingersR || inst.rig?.bones?.handR
  }
  const parts = []
  let sparkWeapon = null
  for (const spec of specs) {
    const variant = spec.node ? weaponNodes.get(spec.node) : null
    if (variant) {
      variant.visible = true
      parts.push(variant)
      continue
    }
    const slot = handSlots[spec.slot]
    if (!slot) continue
    const weapon = createAttachedWeapon(spec.kind, team)
    slot.add(weapon)
    parts.push(weapon)
    if (weapon.userData.spark) sparkWeapon = weapon
  }
  return { parts, sparkWeapon }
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
  o.traverse((mesh) => {
    if (!mesh.isMesh) return
    mesh.castShadow = true
    mesh.receiveShadow = true
    mesh.material = Array.isArray(mesh.material)
      ? mesh.material.map((material) => material.clone())
      : mesh.material.clone()
  })
  applyArenaPropTheme(o, name, ARENA_THEMES[activeArenaTheme])
  boardGroup.add(o)
  arenaPropInstances.push({ object: o, name })
  return o
}

function decorateArena() {
  if (boardGroup.userData.decorated || !PROPS.wall) return
  boardGroup.userData.decorated = true
  const FZ = -HALF_Z, BZ = HALF_Z

  // Stone wings leave a central portal opening instead of closing the board behind a flat brick wall.
  for (let i = -3; i <= 3; i++) {
    if (Math.abs(i) <= 1) continue
    prop('wall', i * 3.2, -0.45, FZ - 2.1, 0, 0.82)
  }
  for (const sx of [-1, 1]) {
    prop('pillar', sx * 10.45, -0.2, BZ + 0.52, 0, 0.58)
    prop('pillar', sx * 10.45, -0.35, FZ - 0.55, 0, 0.62)
  }
  prop('banner_blue', -6.4, 0.6, FZ - 1.72, 0, 0.66)
  prop('banner_red', 6.4, 0.6, FZ - 1.72, 0, 0.66)

  // Two warm braziers flank the portal; colored bounce light quietly echoes each side's crystal.
  for (const x of [-8.1, 8.1]) {
    prop('torch_lit', x, -0.03, FZ - 0.1, 0, 0.62)
    const glow = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10),
      new THREE.MeshBasicMaterial({ color: 0xe6bc84, transparent: true, opacity: 0.055, depthWrite: false, toneMapped: false }))
    glow.position.set(x, 1.15, FZ - 0.1)
    glow.userData.flame = true; glow.userData.seed = Math.random() * 6
    boardGroup.add(glow)
  }
  const tealLamp = new THREE.PointLight(0x69b8a9, 0.42, 10, 2)
  tealLamp.position.set(-6.1, 2.2, FZ - 0.7); boardGroup.add(tealLamp)
  const roseLamp = new THREE.PointLight(0xd28a94, 0.42, 10, 2)
  roseLamp.position.set(6.1, 2.2, FZ - 0.7); boardGroup.add(roseLamp)
  const gateLamp = new THREE.PointLight(0xe6c58e, 0.34, 8, 2)
  gateLamp.position.set(0, 3.2, FZ - 2.8); boardGroup.add(gateLamp)
}

/* unit type → model + clip set */
const UNIT_MODEL = {
  sword:  { key: 'knight',    walk: 'Walking_A', idle: 'Idle', attack: '1H_Melee_Attack_Slice_Diagonal', style: 'slash', duration: 0.58, releaseAt: 0.32, equipment: 'sword' },
  shield: { key: 'knight',    walk: 'Walking_B', idle: 'Blocking', attack: 'Block_Attack', style: 'shield', duration: 0.68, releaseAt: 0.38, equipment: 'swordShield' },
  archer: { key: 'rogue',     walk: 'Walking_A', idle: 'Idle', attack: '1H_Ranged_Shoot', style: 'ranged', duration: 0.52, releaseAt: 0.40, equipment: 'crossbow' },
  mage:   { key: 'mage',      walk: 'Walking_A', idle: 'Idle', attack: 'Spellcast_Shoot', style: 'magic', duration: 0.74, releaseAt: 0.40, equipment: 'staff' },
  bomber: { key: 'hooded',    walk: 'Running_A', idle: 'Idle', attack: 'Throw', style: 'throw', duration: 0.62, releaseAt: 0.40, equipment: 'bomb' },
  prism:  { key: 'barbarian', walk: 'Walking_A', idle: '2H_Melee_Idle', attack: '2H_Melee_Attack_Chop', style: 'heavy', duration: 0.78, releaseAt: 0.38, equipment: 'greatAxe' }
}
const HERO_MODEL = {
  // Blaze's custom auto-skin rig and ember blade stay independently articulated.
  blaze:  { key: 'blaze', scale: 0.90, walk: '', idle: '', attack: '', style: 'flame', duration: 0.82, releaseAt: 0.34, equipment: 'emberSword' },
  volt:   { key: 'rogue', scale: 0.84, walk: 'Running_A', idle: 'Idle', attack: 'Dualwield_Melee_Attack_Slice', style: 'dual', duration: 0.58, releaseAt: 0.32, equipment: 'dualDaggers' },
  bruno:  { key: 'knight', scale: 0.84, walk: 'Walking_A', idle: 'Blocking', attack: 'Block_Attack', style: 'shield', duration: 0.68, releaseAt: 0.38, equipment: 'swordShield' }
}

function animationAudit() {
  const missing = []
  const auditConfig = (label, cfg, extraClips = []) => {
    if (!EQUIPMENT_LOADOUTS[cfg.equipment]) missing.push(`${label}: unknown equipment loadout ${cfg.equipment}`)
    for (const team of [0, 1]) {
      const key = team === 1 ? (ENEMY_OF[cfg.key] || cfg.key) : cfg.key
      const model = MODELS[key]
      if (!model) { missing.push(`${label} team ${team}: model ${key} not loaded`); continue }
      const required = [cfg.idle, cfg.walk, cfg.attack, ...extraClips, ...(cfg.key === 'blaze' ? [] : ['Hit_A', 'Hit_B', 'Death_A'])]
      for (const clip of required) {
        if (clip && !model.animations.some((animation) => animation.name === clip)) missing.push(`${label} team ${team}: missing clip ${clip} in ${key}`)
      }
      const source = model.scene
      for (const spec of EQUIPMENT_LOADOUTS[cfg.equipment] || []) {
        if (spec.node && source.getObjectByName(spec.node)) continue
        const slotName = spec.slot === 'left' ? 'handslot.l' : 'handslot.r'
        const handSlot = findModelHandSlot(source, spec.slot)
        if (!handSlot && cfg.key !== 'blaze') missing.push(`${label} team ${team}: no ${slotName} for ${spec.kind}`)
      }
    }
  }
  for (const [type, cfg] of Object.entries(UNIT_MODEL)) {
    auditConfig(type, cfg, type === 'shield' ? ['Block_Hit'] : [])
  }
  for (const [hero, cfg] of Object.entries(HERO_MODEL)) {
    auditConfig(hero, cfg, hero === 'bruno' ? ['Block_Hit'] : [])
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
  if (Number.isFinite(unit.cfg?.releaseAt)) return clamp(unit.cfg.releaseAt, 0.2, 0.65)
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
      showcase: Boolean(unit.mesh.userData.lobbyShowcase),
      attackProgress,
      hitProgress,
      hitSide: unit.hitSide,
      deathProgress
    })
  }

  if (unit.summon && root !== unit.mesh) {
    const progress = unit.summon.active ? smooth(clamp(unit.summon.elapsed / unit.summon.duration, 0, 1)) : 0
    const pop = Math.sin(progress * Math.PI) * 0.13
    root.position.y += (1 - progress) * 0.78
    root.scale.copy(rest.scale).multiplyScalar(0.12 + progress * 0.88 + pop)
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
const summonEffects = []
const SUMMON_GEOMETRY = {
  floor: new THREE.CircleGeometry(0.66, 32),
  outer: new THREE.TorusGeometry(0.56, 0.022, 7, 40),
  inner: new THREE.TorusGeometry(0.37, 0.012, 6, 36),
  shard: new THREE.OctahedronGeometry(0.065, 0),
  beam: new THREE.CylinderGeometry(0.045, 0.52, 2.1, 18, 1, true),
  shell: new THREE.IcosahedronGeometry(0.46, 0),
  sigil: (() => {
    const points = []
    const point = (radius, angle) => new THREE.Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius, 0)
    const segment = (a, b) => { points.push(a, b) }
    for (let i = 0; i < 32; i++) {
      const angle = (i / 32) * Math.PI * 2
      segment(point(i % 4 === 0 ? 0.43 : 0.48, angle), point(0.59, angle))
    }
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2
      const a = point(0.27, angle - 0.13)
      const b = point(0.39, angle)
      const c = point(0.27, angle + 0.13)
      segment(a, b); segment(b, c); segment(c, a)
    }
    const geometry = new THREE.BufferGeometry()
    geometry.setFromPoints(points)
    return geometry
  })()
}
let crystals = [null, null]
let lobbyShowcaseUnit = null
let lobbyPodium = null
let lobbyPodiumRing = null
let lobbyPortal = null

const WEAPON_OF = { sword: 'sword', shield: 'shield', archer: 'bow', mage: 'staff', bomber: 'bomb', prism: 'sword' }

function createSummonEffect(unit, delay, duration) {
  const heroAccents = { blaze: 0xffa348, volt: 0x58caff, bruno: 0x8ee39c }
  const accent = unit.isHero
    ? unit.team === 0 ? heroAccents[unit.heroKey] || 0x57e8d3 : 0xff587d
    : unit.team === 0 ? 0x57e8d3 : 0xff587d
  const highlight = unit.isHero && unit.heroKey === 'blaze' && unit.team === 0
    ? 0xffedb6
    : unit.team === 0 ? 0xd7fff8 : 0xffd5df
  const material = (color, opacity, options = {}) => {
    const mat = new THREE.MeshBasicMaterial({
      color, transparent: true, opacity, side: THREE.DoubleSide,
      depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending, ...options
    })
    mat.userData.ownedMaterial = true
    return mat
  }
  const root = new THREE.Group()
  root.position.set(unit.mesh.position.x, 0.178, unit.mesh.position.z)
  root.scale.setScalar(unit.isHero ? 1.08 : unit.type === 'prism' ? 1.04 : 1)

  const floor = new THREE.Mesh(SUMMON_GEOMETRY.floor, material(accent, 0.22))
  floor.rotation.x = -Math.PI / 2
  root.add(floor)
  const outer = new THREE.Mesh(SUMMON_GEOMETRY.outer, material(accent, 0.9))
  outer.rotation.x = Math.PI / 2
  outer.position.y = 0.035
  root.add(outer)
  const inner = new THREE.Mesh(SUMMON_GEOMETRY.inner, material(highlight, 0.8))
  inner.rotation.x = Math.PI / 2
  inner.position.y = 0.045
  root.add(inner)
  const sigilGroup = new THREE.Group()
  sigilGroup.rotation.x = -Math.PI / 2
  sigilGroup.position.y = 0.052
  const sigilDial = new THREE.Group()
  sigilGroup.add(sigilDial)
  const sigilMaterial = new THREE.LineBasicMaterial({
    color: highlight, transparent: true, opacity: 0.78, depthWrite: false,
    blending: THREE.AdditiveBlending, toneMapped: false
  })
  sigilMaterial.userData.ownedMaterial = true
  sigilDial.add(new THREE.LineSegments(SUMMON_GEOMETRY.sigil, sigilMaterial))
  root.add(sigilGroup)
  const beam = new THREE.Mesh(SUMMON_GEOMETRY.beam, material(accent, 0.4, { depthTest: false }))
  beam.position.y = 0.16
  root.add(beam)
  const shell = new THREE.Mesh(SUMMON_GEOMETRY.shell, material(highlight, 0.24, { wireframe: true, depthTest: false }))
  shell.position.y = 0.84
  shell.scale.set(0.34, 0.48, 0.34)
  root.add(shell)

  const runes = []
  const runeCount = unit.isHero ? 8 : 6
  for (let i = 0; i < runeCount; i++) {
    const rune = new THREE.Mesh(SUMMON_GEOMETRY.shard, material(i % 2 ? highlight : accent, 0.9))
    rune.userData.angle = (i / runeCount) * Math.PI * 2
    rune.rotation.set(0.35, rune.userData.angle, 0.2)
    root.add(rune)
    runes.push(rune)
  }
  root.visible = delay <= 0
  root.traverse((object) => { if (object.isMesh || object.isLine) object.renderOrder = 5 })
  scene.add(root)
  return { unit, root, floor, outer, inner, sigilDial, sigilMaterial, beam, shell, runes, accent, wait: delay, elapsed: 0, duration, active: delay <= 0 }
}

function disposeSummonEffect(state) {
  state.root.parent?.remove(state.root)
  state.root.traverse((object) => {
    if (Array.isArray(object.material)) object.material.forEach((mat) => mat.dispose())
    else object.material?.dispose()
  })
  const index = summonEffects.indexOf(state)
  if (index >= 0) summonEffects.splice(index, 1)
}

function startUnitSummon(unit, { delay = 0, duration = 0.76 } = {}) {
  if (unit.summon) {
    disposeSummonEffect(unit.summon)
    unit.summon = null
  }
  const safeDelay = Math.max(0, delay)
  const state = createSummonEffect(unit, safeDelay, Math.max(0.42, duration))
  unit.summon = state
  unit.mesh.visible = state.active
  summonEffects.push(state)
  return state
}

function updateSummonEffects(dt) {
  for (let i = summonEffects.length - 1; i >= 0; i--) {
    const state = summonEffects[i]
    if (!state.active) {
      state.wait = Math.max(0, state.wait - dt)
      if (state.wait > 0) continue
      state.active = true
      state.unit.mesh.visible = true
      state.root.visible = true
    }
    state.elapsed = Math.min(state.duration, state.elapsed + dt)
    const progress = clamp(state.elapsed / state.duration, 0, 1)
    const reduceMotion = Boolean(boardReduceMotion?.matches)
    const fade = 1 - smooth(clamp((progress - 0.42) / 0.58, 0, 1))
    state.outer.rotation.y = reduceMotion ? 0 : state.elapsed * 1.65
    state.outer.scale.setScalar(reduceMotion ? 0.98 : 0.62 + progress * 0.66)
    state.outer.material.opacity = 0.82 * fade
    state.inner.rotation.y = reduceMotion ? 0 : -state.elapsed * 2.1
    state.inner.scale.setScalar(reduceMotion ? 0.96 : 0.78 + Math.sin(progress * Math.PI) * 0.34)
    state.inner.material.opacity = 0.72 * fade
    state.sigilDial.rotation.z = reduceMotion ? 0 : state.elapsed * (state.unit.isHero ? 0.82 : -1.12)
    state.sigilMaterial.opacity = 0.78 * fade
    state.floor.material.opacity = 0.2 * fade
    const beamPulse = reduceMotion ? 0.28 : Math.sin(progress * Math.PI)
    state.beam.scale.y = reduceMotion ? 0.34 : 0.12 + beamPulse * 0.78
    state.beam.position.y = state.beam.scale.y * 0.9
    state.beam.material.opacity = 0.42 * beamPulse
    state.shell.rotation.y = reduceMotion ? 0 : state.elapsed * 1.15
    state.shell.scale.set(
      reduceMotion ? 0.64 : 0.45 + progress * 0.48,
      reduceMotion ? 0.72 : 0.42 + progress * 0.68,
      reduceMotion ? 0.64 : 0.45 + progress * 0.48
    )
    state.shell.material.opacity = 0.24 * (1 - progress)
    for (const rune of state.runes) {
      const angle = rune.userData.angle + (reduceMotion ? 0 : state.elapsed * 1.7)
      const radius = reduceMotion ? 0.48 : 0.42 + progress * 0.19
      rune.position.set(Math.cos(angle) * radius, reduceMotion ? 0.28 : 0.08 + progress * 0.42 + Math.sin(angle * 2) * 0.04, Math.sin(angle) * radius)
      if (!reduceMotion) {
        rune.rotation.x += dt * 1.2
        rune.rotation.y += dt * 1.7
      }
      rune.material.opacity = 0.88 * fade
    }
    if (progress >= 1) {
      if (state.unit.isHero) ring(state.unit.mesh.position, state.accent)
      if (state.unit.summon === state) state.unit.summon = null
      disposeSummonEffect(state)
    }
  }
}

function spawnUnit(team, type, c, l, star = 1, isHero = false, heroKey = 'blaze') {
  const def = isHero ? HERO[heroKey] : UNIT[type]
  const skin = isHero ? SAVE.heroes[heroKey].skin : null
  let bodyColor = isHero ? skin.body : def.color
  if (!isHero && team === 1) bodyColor = new THREE.Color(def.color).lerp(new THREE.Color(0xc2255c), 0.34).getHex()
  const cfg = isHero ? (HERO_MODEL[heroKey] || HERO_MODEL.blaze) : (UNIT_MODEL[type] || UNIT_MODEL.sword)
  const inst = instantiateModel(cfg.key, team)
  const equipment = inst ? equipModelLoadout(inst, cfg.equipment, team) : { parts: [], sparkWeapon: null }
  let mesh
  let visualRoot
  let mixer = null, anim = null
  if (inst) {
    mesh = new THREE.Group()
    mesh.userData = { phase: Math.random() * Math.PI * 2, weaponMesh: equipment.sparkWeapon }
    const s = isHero ? (cfg.scale ?? 0.84) : (def.big ? 0.56 : 0.50)
    inst.root.scale.setScalar(s)
    mesh.add(inst.root)
    visualRoot = inst.root
    mixer = inst.mixer
    anim = inst
    playClip(inst, cfg.idle || 'Idle', 0)
  } else {
    const characterScale = isHero ? 0.90 : (def.big ? 0.56 : 0.50)
    const fallbackWeapon = isHero
      ? (heroKey === 'bruno' ? 'shield' : 'sword')
      : (WEAPON_OF[type] || 'sword')
    const character = makeChibi({
      bodyColor,
      hair: isHero ? skin.hair : (team === 0 ? 0x8a5a3b : 0x6b2242),
      acc: isHero ? skin.acc : (type === 'mage' ? 'hat' : 'none'),
      scale: characterScale,
      weapon: fallbackWeapon,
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
    mesh, star, mixer, anim, cfg, modelKey: inst?.modelKey || null, equipment: cfg.equipment, equipmentParts: equipment.parts,
    visualRoot, visualRest, rig: inst?.rig || null,
    blazeFx: inst?.blazeFx || null, summon: null,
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
  ringMesh.userData.ownedGeometry = true
  ringMesh.material.userData.ownedMaterial = true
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

function ensureLobbyPortal() {
  if (lobbyPortal) return
  const group = new THREE.Group()
  group.name = 'LobbyChampionPortal'
  const ringMaterial = (color, opacity) => new THREE.MeshBasicMaterial({
    color, transparent: true, opacity, side: THREE.DoubleSide,
    depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending
  })
  const outer = new THREE.Mesh(new THREE.TorusGeometry(1.68, 0.045, 8, 96), ringMaterial(0xff713d, 0.82))
  outer.position.set(0, 2.05, -1.58)
  outer.scale.set(1.02, 1.28, 1)
  group.add(outer)
  const inner = new THREE.Mesh(new THREE.TorusGeometry(1.43, 0.022, 6, 96), ringMaterial(0xffd17a, 0.72))
  inner.position.set(0, 2.05, -1.54)
  inner.scale.set(1.02, 1.29, 1)
  group.add(inner)
  const core = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.012, 5, 80), ringMaterial(0x59d9d0, 0.42))
  core.position.set(0, 2.05, -1.51)
  core.scale.set(1.02, 1.3, 1)
  group.add(core)
  const shards = []
  for (let i = 0; i < 8; i++) {
    const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), ringMaterial(i % 2 ? 0xffd17a : 0xff713d, 0.92))
    const angle = (i / 8) * Math.PI * 2
    shard.position.set(Math.cos(angle) * 1.73, 2.05 + Math.sin(angle) * 2.16, -1.45)
    shard.rotation.set(0.3, angle, 0.2)
    shard.userData.orbitSeed = angle
    shards.push(shard)
    group.add(shard)
  }
  const light = new THREE.PointLight(0xff713d, 0.48, 7.5, 2)
  light.position.set(0, 2.05, -0.92)
  group.add(light)
  group.userData = { outer, inner, core, shards, light }
  scene.add(group)
  lobbyPortal = group
}

function setLobbyPortalPalette(heroId = SAVE.heroId) {
  if (!lobbyPortal) return
  const palette = {
    blaze: [0xff713d, 0xffd17a, 0x59d9d0],
    volt: [0x4bc8ff, 0xc3f6ff, 0x7b78ff],
    bruno: [0x71d28b, 0xe5df92, 0x68cbb9]
  }[heroId] || [0xff713d, 0xffd17a, 0x59d9d0]
  const { outer, inner, core, shards, light } = lobbyPortal.userData
  outer.material.color.setHex(palette[0])
  inner.material.color.setHex(palette[1])
  core.material.color.setHex(palette[2])
  shards.forEach((shard, index) => shard.material.color.setHex(palette[index % 2 ? 1 : 0]))
  light.color.setHex(palette[0])
}

function placeLobbyShowcase() {
  if (!lobbyShowcaseUnit) return
  ensureLobbyPodium()
  ensureLobbyPortal()
  const { w, h } = stageSize()
  const portraitLayout = w / h < 0.78
  const x = portraitLayout ? 0 : 2.35
  const z = portraitLayout ? 0.3 : 0.12
  lobbyShowcaseUnit.mesh.position.set(x, 0, z)
  lobbyShowcaseUnit.mesh.rotation.set(0, portraitLayout ? 0 : 0.12, 0)
  lobbyShowcaseUnit.mesh.scale.setScalar(portraitLayout ? 1.28 : 1.9)
  lobbyPodium.position.set(x, 0, z)
  lobbyPodium.scale.setScalar(portraitLayout ? 0.74 : 1)
  lobbyPortal.position.set(x, 0, z)
  lobbyPortal.scale.setScalar(portraitLayout ? 0.80 : 1)
  setLobbyPortalPalette(lobbyShowcaseUnit.heroKey)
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
  r.rotation.x = -Math.PI / 2; r.position.set(pos.x, 0.184, pos.z)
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
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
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
  selected: -1, result: null, riskOpen: false, lastGain: null
}
window.__G = G

let grid = genGrid()
let paidWin = new Set()
let spinning = false
let nudging = false
let nudgingCol = null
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
const CHARACTER_SLOT_SVG = {
  sword: `<svg viewBox="0 0 48 48" focusable="false" aria-hidden="true"><path d="M7 46c1-8 6-12 17-12s16 4 17 12z" fill="#91364a" stroke="#291d32" stroke-width="2"/><path d="m13 38 11-5 11 5-5 8H18z" fill="#d8554c" stroke="#291d32" stroke-width="1.7"/><path d="M13 22c0-8 5-13 11-13s11 5 11 13v6l-5 7H18l-5-7z" fill="#f2c8a0" stroke="#291d32" stroke-width="2"/><path d="m10 22 3-11 8-5 2 5 5-7 8 9 2 9-6-4-3-4-4 5-5-4-4 7z" fill="#d7dbe3" stroke="#291d32" stroke-width="2" stroke-linejoin="round"/><path d="m20 8 4-7 4 8" fill="#ff794c" stroke="#8c3544" stroke-width="1.8" stroke-linejoin="round"/><path d="M17 25h4m6 0h4" stroke="#291d32" stroke-width="2.4" stroke-linecap="round"/><path d="m36 26 7-9 2 2-6 10-2 4-3-2z" fill="#fff1c7" stroke="#805537" stroke-width="1.2"/></svg>`,
  shield: `<svg viewBox="0 0 48 48" focusable="false" aria-hidden="true"><path d="M6 46c1-8 7-12 18-12s17 4 18 12z" fill="#254767" stroke="#182638" stroke-width="2"/><path d="m12 39 12-5 12 5-5 7H17z" fill="#4d8fc1" stroke="#182638" stroke-width="1.7"/><path d="M13 21c0-8 5-13 11-13s11 5 11 13v7l-5 7H18l-5-7z" fill="#f0d2b0" stroke="#182638" stroke-width="2"/><path d="m11 20 2-10 8-5 3 5 7-4 7 10v7l-7-4-4 4-5-4-5 4-6-3z" fill="#8fc7e8" stroke="#182638" stroke-width="2" stroke-linejoin="round"/><path d="M17 25h4m6 0h4" stroke="#17304a" stroke-width="2.4" stroke-linecap="round"/><path d="m24 15 4 4-4 4-4-4z" fill="#ffd878" stroke="#725336" stroke-width="1.2"/></svg>`,
  bow: `<svg viewBox="0 0 48 48" focusable="false" aria-hidden="true"><path d="M6 46c1-8 7-12 18-12s17 4 18 12z" fill="#274c3e" stroke="#1b2930" stroke-width="2"/><path d="m12 39 12-5 12 5-5 7H17z" fill="#4e9162" stroke="#1b2930" stroke-width="1.7"/><path d="M13 21c0-8 5-13 11-13s11 5 11 13v7l-5 7H18l-5-7z" fill="#edc8a7" stroke="#1b2930" stroke-width="2"/><path d="M9 24 10 12l9-8 7 3 8-3 6 10-1 10-6-6-5-7-7 5-6 7z" fill="#407e56" stroke="#1b2930" stroke-width="2" stroke-linejoin="round"/><path d="m20 9 4-7 4 8" fill="#b7e078" stroke="#31563f" stroke-width="1.5" stroke-linejoin="round"/><path d="M17 25h4m6 0h4" stroke="#1b2930" stroke-width="2.4" stroke-linecap="round"/><path d="M38 21q8 5 0 12m-2-6h10m0 0-4-3m4 3-4 3" fill="none" stroke="#c9e8a1" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  orb: `<svg viewBox="0 0 48 48" focusable="false" aria-hidden="true"><path d="M6 46c1-8 7-12 18-12s17 4 18 12z" fill="#463276" stroke="#241d38" stroke-width="2"/><path d="m12 39 12-5 12 5-5 7H17z" fill="#7651ae" stroke="#241d38" stroke-width="1.7"/><path d="M13 22c0-8 5-13 11-13s11 5 11 13v6l-5 7H18l-5-7z" fill="#f0c9ac" stroke="#241d38" stroke-width="2"/><path d="m9 19 6-4 3-11 7 7 5-8 4 12 6 4-7 1-4-3-5 4-6-3z" fill="#8064d4" stroke="#241d38" stroke-width="2" stroke-linejoin="round"/><path d="M17 25h4m6 0h4" stroke="#241d38" stroke-width="2.4" stroke-linecap="round"/><path d="m24 29 3 3-3 3-3-3z" fill="#f3d57c" stroke="#694c87" stroke-width="1"/><circle cx="39" cy="12" r="5" fill="#c7adff" stroke="#5c3ca2" stroke-width="1.5"/><circle cx="37.5" cy="10.5" r="1.3" fill="#fff1bd"/></svg>`,
  skull: `<svg viewBox="0 0 48 48" focusable="false" aria-hidden="true"><path d="M6 46c1-8 7-12 18-12s17 4 18 12z" fill="#5a3031" stroke="#2a202a" stroke-width="2"/><path d="m13 39 11-5 11 5-5 7H18z" fill="#c45e37" stroke="#2a202a" stroke-width="1.7"/><path d="M11 24c0-11 5-17 13-17s13 6 13 17v7l-6 5H17l-6-5z" fill="#803d31" stroke="#2a202a" stroke-width="2"/><path d="M16 24c0-6 3-10 8-10s8 4 8 10v5l-4 4h-8l-4-4z" fill="#f2e8d4" stroke="#2a202a" stroke-width="1.8"/><circle cx="20" cy="24" r="2.4" fill="#332535"/><circle cx="28" cy="24" r="2.4" fill="#332535"/><path d="m24 25-1.5 3h3z" fill="#df7850"/><path d="M20 31h8m-6 0v3m4-3v3" stroke="#76534b" stroke-width="1.5" stroke-linecap="round"/><path d="m13 17-5 5 6 1m21-6 5 5-6 1" fill="#ff9b4b" stroke="#693634" stroke-width="1.5" stroke-linejoin="round"/></svg>`,
  prism: `<svg viewBox="0 0 48 48" focusable="false" aria-hidden="true"><path d="M5 46c1-8 8-12 19-12s18 4 19 12z" fill="#244a57" stroke="#1b2933" stroke-width="2"/><path d="m12 39 12-5 12 5-5 7H17z" fill="#4d9aa0" stroke="#1b2933" stroke-width="1.7"/><path d="M13 22c0-8 5-13 11-13s11 5 11 13v6l-5 7H18l-5-7z" fill="#d9e9df" stroke="#1b2933" stroke-width="2"/><path d="m11 20 4-10 6 3 3-9 5 9 7-4 3 11-7-3-5 5-5-5-6 5z" fill="#64d4d3" stroke="#1b2933" stroke-width="2" stroke-linejoin="round"/><path d="M17 25h4m6 0h4" stroke="#1b2933" stroke-width="2.4" stroke-linecap="round"/><path d="m24 14 4 5-4 6-4-6z" fill="#f2d982" stroke="#795f4a" stroke-width="1.2"/></svg>`
}
const iconSvg = (name) => CHARACTER_SLOT_SVG[name] || SVG[name] || ''

function paintReelSymbol(el, symKey, col, row) {
  const sym = SYMBOLS[symKey] || SYMBOLS.coin
  el.dataset.symbol = symKey
  el.dataset.col = col
  if (row != null) el.dataset.row = row
  el.style.setProperty('--symbol-color', sym.color)
  el.innerHTML = iconSvg(sym.icon)
  if (row != null) {
    const label = `قرقره ${fa(col + 1)}، ردیف ${fa(row + 1)}: ${sym.name}`
    const selected = selectedCol === col
    el.setAttribute('aria-label', selected ? `${label}؛ ستون انتخاب‌شده برای جابجایی` : label)
  }
  return sym
}

function makeReelCell(col, row, symKey) {
  const el = document.createElement('button')
  el.type = 'button'
  el.className = 'cell'
  el.dataset.index = col * 3 + row
  el.disabled = spinning
  el.setAttribute('aria-pressed', String(selectedCol === col))
  paintReelSymbol(el, symKey, col, row)
  return el
}

function buildReelDOM() {
  const wrap = $('reels')
  wrap.innerHTML = ''
  // Reel windows scroll vertically; their three live buttons keep the slot's reel-first indices.
  for (let col = 0; col < 3; col++) {
    const reel = document.createElement('div')
    reel.className = 'reelColumn'
    reel.dataset.col = col
    reel.setAttribute('role', 'group')
    reel.setAttribute('aria-label', `قرقره ${fa(col + 1)}`)
    const reelWindow = document.createElement('div')
    reelWindow.className = 'reelWindow'
    const track = document.createElement('div')
    track.className = 'reelTrack'
    track.dataset.col = col
    for (let row = 0; row < 3; row++) {
      track.appendChild(makeReelCell(col, row, grid[col * 3 + row]))
    }
    reelWindow.appendChild(track)
    reel.appendChild(reelWindow)
    wrap.appendChild(reel)
  }
  renderReels()
  renderReelSelection()
}

function renderReels(winCells = new Set(), paid = new Set(), displayGrid = grid) {
  const cells = $('reels').querySelectorAll('button.cell')
  for (const el of cells) {
    const index = Number(el.dataset.index)
    const symKey = displayGrid[index]
    paintReelSymbol(el, symKey, Number(el.dataset.col), Number(el.dataset.row))
    el.classList.toggle('win', winCells.has(index))
    el.classList.toggle('paid', winCells.has(index) && paid.has(index))
  }
}

function renderReelSelection() {
  const reels = $('reels')
  const cells = reels?.querySelectorAll('button.cell') || []
  for (const el of cells) {
    const chosen = selectedCol === Number(el.dataset.col)
    el.classList.toggle('chosen', chosen)
    el.setAttribute('aria-pressed', String(chosen))
  }
  for (const reel of reels?.querySelectorAll('.reelColumn') || []) {
    reel.classList.toggle('is-selected', selectedCol === Number(reel.dataset.col))
  }
}

let activeReelWins = []
function renderWinLines(wins = []) {
  const svg = $('reelWinLines')
  const reels = $('reels')
  if (!svg || !reels) return
  activeReelWins = wins
  svg.replaceChildren()
  svg.classList.remove('has-wins')
  const bounds = svg.getBoundingClientRect()
  if (!wins.length || bounds.width <= 0 || bounds.height <= 0) return
  svg.setAttribute('viewBox', `0 0 ${bounds.width} ${bounds.height}`)
  const ns = 'http://www.w3.org/2000/svg'
  for (const [i, win] of wins.entries()) {
    const points = win.cells.map((index) => {
      const cell = reels.querySelector(`.cell[data-index="${index}"]`)
      if (!cell) return null
      const rect = cell.getBoundingClientRect()
      return [rect.left + rect.width / 2 - bounds.left, rect.top + rect.height / 2 - bounds.top]
    }).filter(Boolean)
    if (points.length < 2) continue
    const path = document.createElementNS(ns, 'path')
    path.setAttribute('d', points.map(([x, y], point) => `${point ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' '))
    path.setAttribute('class', 'reelWinLine')
    path.setAttribute('data-line', String(win.line))
    path.style.setProperty('--line-delay', `${i * 70}ms`)
    svg.appendChild(path)
  }
  svg.classList.toggle('has-wins', svg.childElementCount > 0)
}

window.addEventListener('resize', () => {
  if (activeReelWins.length) requestAnimationFrame(() => renderWinLines(activeReelWins))
}, { passive: true })

/* =========================================================
   BATTLEFIELD / DEPLOYMENT TARGETING
   ========================================================= */
const BOARD_MARKER_STYLES = Object.freeze({
  available: { color: 0x4ce6d0, fill: 0.09, ring: 0.52, core: 0.68, pulse: 0.06 },
  target: { color: 0xffd37a, fill: 0.20, ring: 0.98, core: 1, pulse: 0.10 },
  blocked: { color: 0xff5e84, fill: 0.16, ring: 0.88, core: 0.9, pulse: 0.035 },
  inspect: { color: 0x91c8ff, fill: 0.12, ring: 0.76, core: 0.9, pulse: 0.045 },
  returnable: { color: 0xffc76a, fill: 0.13, ring: 0.88, core: 0.92, pulse: 0.06 },
  protected: { color: 0xff728d, fill: 0.10, ring: 0.76, core: 0.84, pulse: 0.025 }
})
const boardReduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')
let boardAnnouncementId = 0

function placedAt(team, c, l) {
  return G.placed.find((item) => item.team === team && item.c === c && item.l === l) || null
}

function placedName(item) {
  if (!item) return ''
  if (item.type === 'hero') return `${HERO[item.team === 0 ? G.playerHero : G.enemyHero]?.name || 'قهرمان'}، قهرمان`
  return UNIT[item.type]?.name || 'سرباز'
}

function boardCellState(team, c, l) {
  const placed = placedAt(team, c, l)
  const selected = G.selected >= 0 ? G.bench[G.selected] : null
  const position = `ستون ${fa(c + 1)}، ردیف ${fa(l + 1)}`
  if (G.phase !== 'plan') {
    const contents = placed ? `اشغال‌شده توسط ${placedName(placed)}` : 'خانه خالی'
    return { placed, actionable: false, state: 'locked', label: `${position}؛ ${contents}؛ چیدمان در این فاز قفل است` }
  }
  if (team === 0 && selected) {
    const rank = fa(Math.max(1, selected.star || 1))
    const name = UNIT[selected.type]?.name || 'سرباز'
    return placed
      ? { placed, actionable: false, state: 'blocked', label: `${position}؛ اشغال‌شده توسط ${placedName(placed)}؛ خانه خالی را برای چیدن ${name} انتخاب کن` }
      : { placed: null, actionable: true, state: 'available', label: `${position}؛ خانه خالی و قابل استفاده برای چیدن ${name}، رتبه ${rank}` }
  }
  if (!placed) return { placed: null, actionable: false, state: 'empty', label: `${position}؛ خانه خالی؛ ابتدا سربازی را از صف انتخاب کن` }
  if (placed.type === 'hero') return { placed, actionable: false, state: 'protected', label: `${position}؛ ${placedName(placed)}؛ خانه ثابت است و قابل برداشتن نیست` }
  return { placed, actionable: true, state: 'returnable', label: `${position}؛ ${placedName(placed)}؛ Enter را برای بازگرداندن به صف بزن` }
}

function announceBoard(message) {
  const live = $('boardGridLive')
  if (!live) return
  const id = ++boardAnnouncementId
  live.textContent = ''
  queueMicrotask(() => { if (id === boardAnnouncementId) live.textContent = message })
}

function syncBoardGrid() {
  const gridEl = $('boardGrid')
  const hint = $('boardGridHint')
  const modeCopy = $('boardGridMode')
  if (!gridEl) return
  const selected = G.selected >= 0 ? G.bench[G.selected] : null
  const hasPlacedUnits = G.placed.some((item) => item.team === 0 && item.type !== 'hero')
  const mode = G.phase === 'plan' ? selected ? 'place' : 'inspect' : 'locked'
  gridEl.dataset.phase = G.phase
  gridEl.dataset.mode = mode
  gridEl.setAttribute('aria-label', `زمین بازیکن، ${fa(COLS)} ستون و ${fa(LANES)} ردیف؛ ${mode === 'place' ? 'انتخاب محل چیدن' : mode === 'inspect' ? 'بازگرداندن سرباز یا بررسی خانه‌ها' : 'چیدمان قفل است'}`)
  if (hint && modeCopy) {
    hint.dataset.mode = mode
    hint.dataset.phase = G.phase
    hint.classList.toggle('is-muted', G.phase !== 'plan')
    modeCopy.textContent = G.phase === 'plan'
      ? selected
        ? `خانه‌های فیروزه‌ای برای چیدن ${UNIT[selected.type]?.name || 'سرباز'} هستند`
        : G.bench.length
          ? 'یک سرباز را از صف انتخاب کن؛ سرباز چیده‌شده را برای بازگرداندن انتخاب کن'
          : hasPlacedUnits
            ? 'اسلات را بچرخان تا نیروی تازه مستقیم وارد میدان شود؛ سربازها را هم می‌توانی به ذخیره برگردانی'
            : 'اسلات را بچرخان؛ سربازِ جایزه فوراً روی خانهٔ خالی میدان احضار می‌شود'
      : G.phase === 'resolve'
        ? 'نبرد در جریان است — چیدمان قفل شده'
        : 'مرحلهٔ چیدمان پس از ارتقا باز می‌شود'
  }
  for (const [key, button] of boardCellButtons) {
    const [team, c, l] = key.split(':').map(Number)
    const cell = boardCellState(team, c, l)
    button.dataset.state = cell.state
    button.setAttribute('aria-label', cell.label)
    button.setAttribute('aria-disabled', String(!cell.actionable))
  }
  syncBoardCellVisuals()
}

function buildBoardGrid() {
  const gridEl = $('boardGrid')
  if (!gridEl || gridEl.dataset.built === 'true') return
  gridEl.replaceChildren()
  gridEl.dir = 'ltr'
  for (let l = 0; l < LANES; l++) {
    const row = document.createElement('div')
    row.setAttribute('role', 'row')
    row.setAttribute('aria-rowindex', String(l + 1))
    for (let c = 0; c < COLS; c++) {
      const cell = document.createElement('div')
      cell.setAttribute('role', 'gridcell')
      cell.setAttribute('aria-colindex', String(c + 1))
      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'boardCellControl'
      button.dataset.boardCell = 'true'
      button.dataset.cellKey = boardCellKey(0, c, l)
      button.dataset.c = String(c)
      button.dataset.l = String(l)
      button.tabIndex = c === 0 && l === 0 ? 0 : -1
      button.lang = 'fa'
      button.addEventListener('focus', () => {
        focusedBoardCell = { team: 0, c, l }
        syncBoardCellVisuals()
      })
      button.addEventListener('click', () => placeAt(c, l))
      cell.appendChild(button)
      row.appendChild(cell)
      boardCellButtons.set(button.dataset.cellKey, button)
    }
    gridEl.appendChild(row)
  }
  gridEl.addEventListener('keydown', (event) => {
    const button = event.target.closest('[data-board-cell]')
    if (!button) return
    let c = Number(button.dataset.c)
    let l = Number(button.dataset.l)
    const next = { c, l }
    if (event.key === 'ArrowLeft') next.c = Math.max(0, c - 1)
    else if (event.key === 'ArrowRight') next.c = Math.min(COLS - 1, c + 1)
    else if (event.key === 'ArrowUp') next.l = Math.max(0, l - 1)
    else if (event.key === 'ArrowDown') next.l = Math.min(LANES - 1, l + 1)
    else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      placeAt(c, l)
      return
    } else if (event.key === 'Escape' && G.selected >= 0) {
      event.preventDefault()
      const selectedUnit = G.bench[G.selected]
      G.selected = -1
      renderBench()
      syncBoardGrid()
      announceBoard(`${UNIT[selectedUnit?.type]?.name || 'سرباز'} از انتخاب خارج شد`)
      return
    } else return
    event.preventDefault()
    if (next.c === c && next.l === l) return
    button.tabIndex = -1
    const target = boardCellButtons.get(boardCellKey(0, next.c, next.l))
    if (target) {
      target.tabIndex = 0
      target.focus({ preventScroll: true })
    }
  })
  gridEl.addEventListener('focusout', (event) => {
    if (!gridEl.contains(event.relatedTarget)) {
      focusedBoardCell = null
      syncBoardCellVisuals()
    }
  })
  gridEl.dataset.built = 'true'
  syncBoardGrid()
}

function syncBoardCellVisuals() {
  if (!boardCellVisuals.size) return
  const selected = G.selected >= 0 ? G.bench[G.selected] : null
  for (const visual of boardCellVisuals.values()) {
    const key = boardCellKey(visual.team, visual.c, visual.l)
    const point = { team: visual.team, c: visual.c, l: visual.l }
    const active = [hoveredBoardCell, focusedBoardCell].some((cell) => cell && cell.team === point.team && cell.c === point.c && cell.l === point.l)
    const targetPulse = boardCellPulses.get(key)
    let mode = 'idle'
    let style = null
    if (targetPulse && targetPulse.ttl > 0) {
      mode = `spell-${targetPulse.color}`
      style = { color: targetPulse.color, fill: 0.16, ring: 0.94, core: 0.94, pulse: 0.12 }
    } else if (visual.team === 0 && G.phase === 'plan') {
      const placed = placedAt(0, visual.c, visual.l)
      if (selected && !placed) {
        mode = active ? 'target' : 'available'
        style = BOARD_MARKER_STYLES[mode]
      } else if (active && selected && placed) {
        mode = 'blocked'
        style = BOARD_MARKER_STYLES.blocked
      } else if (active && !selected && !placed) {
        mode = 'inspect'
        style = BOARD_MARKER_STYLES.inspect
      } else if (active && !selected && placed?.type === 'hero') {
        mode = 'protected'
        style = BOARD_MARKER_STYLES.protected
      } else if (active && !selected && placed) {
        mode = 'returnable'
        style = BOARD_MARKER_STYLES.returnable
      }
    }
    setBoardVisual(visual, mode, style)
  }
}

function setBoardVisual(visual, mode, style) {
  if (!style) {
    if (visual.mode === 'idle') return
    visual.mode = 'idle'
    visual.signature = ''
    visual.fill.visible = false
    visual.ring.visible = false
    visual.core.visible = false
    visual.fill.material.opacity = 0
    visual.ring.material.opacity = 0
    visual.core.material.opacity = 0
    return
  }
  const signature = `${mode}:${style.color}:${style.fill}:${style.ring}:${style.core}`
  if (visual.signature === signature) return
  visual.mode = mode
  visual.signature = signature
  visual.color = style.color
  visual.fillOpacity = style.fill
  visual.ringOpacity = style.ring
  visual.coreOpacity = style.core
  visual.pulse = style.pulse
  for (const mesh of [visual.fill, visual.ring, visual.core]) mesh.material.color.setHex(style.color)
  visual.fill.material.opacity = style.fill
  visual.ring.material.opacity = style.ring
  visual.core.material.opacity = style.core
  visual.fill.visible = style.fill > 0
  visual.ring.visible = style.ring > 0
  visual.core.visible = style.core > 0
}

function updateBoardIndicators(dt) {
  let expired = false
  for (const [key, pulse] of boardCellPulses) {
    pulse.ttl -= dt
    if (pulse.ttl <= 0) { boardCellPulses.delete(key); expired = true }
  }
  if (expired) syncBoardCellVisuals()
  const reduceMotion = Boolean(boardReduceMotion?.matches)
  const t = performance.now() / 1000
  for (const visual of boardCellVisuals.values()) {
    if (visual.mode === 'idle') continue
    const wave = reduceMotion ? 0 : Math.sin(t * 3.6 + visual.phase) * visual.pulse
    visual.fill.material.opacity = visual.fillOpacity * (1 + wave * 0.28)
    visual.ring.material.opacity = visual.ringOpacity * (1 + wave * 0.4)
    visual.core.material.opacity = visual.coreOpacity * (1 + wave * 0.2)
    const scale = 1 + Math.max(0, wave) * 0.035
    visual.ring.scale.set(1.42 * scale, 1.08 * scale, 1)
    if (!reduceMotion) visual.core.rotation.y += dt * 0.8
  }
}

function pulsePlanTargets(team, color) {
  if (G.phase !== 'plan') return
  let found = false
  for (const unit of units) {
    if (unit.team !== team || !unit.alive || !unit.cell) continue
    const key = boardCellKey(team, unit.cell.c, unit.cell.l)
    const previous = boardCellPulses.get(key)
    boardCellPulses.set(key, { color, ttl: Math.max(previous?.ttl || 0, 0.76) })
    found = true
  }
  if (found) syncBoardCellVisuals()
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
  const timerWrap = $('timerWrap')
  const phaseLabel = G.phase === 'plan' ? 'چیدمان' : G.phase === 'resolve' ? 'نبرد' : G.phase === 'roundEnd' ? 'ارتقا' : 'زمان'
  const timerPhase = $('timerPhase')
  if (timerPhase) timerPhase.textContent = phaseLabel
  if (timerWrap) {
    timerWrap.dataset.phase = G.phase
    timerWrap.setAttribute('aria-label', G.phase === 'plan' ? 'زمان باقی‌مانده برای چیدمان' : G.phase === 'resolve' ? 'زمان باقی‌ماندهٔ نبرد' : G.phase === 'roundEnd' ? 'مرحلهٔ ارتقا' : 'زمان باقی‌مانده')
  }
  const pt = $('phaseTag')
  if (pt) pt.textContent = G.phase === 'plan' ? 'چیدمان' : G.phase === 'resolve' ? 'نبرد…' : G.phase === 'roundEnd' ? 'ارتقا' : ''
  const cc = $('coinsChip'); if (cc) cc.textContent = fa(G.coins)
  const sc = $('spinsChip'); if (sc) sc.textContent = fa(G.spins)
  const nc = $('nudgesChip'); if (nc) nc.textContent = fa(G.nudges)
  const sp = $('spellChip'); if (sp) sp.textContent = fa(G.spells.heal + G.spells.thunder + G.spells.freeze)

  const inPlan = G.phase === 'plan'
  const actionBusy = spinning || nudging
  const canSpin = inPlan && !actionBusy && (G.spins > 0 || G.coins >= SPIN_COST)
  const spinState = spinning ? 'spinning' : nudging ? 'busy' : !inPlan ? 'phase' : G.spins > 0 ? 'free' : G.coins >= SPIN_COST ? 'paid' : 'unavailable'
  const spinCount = G.spins > 0 ? G.spins : G.coins >= SPIN_COST ? SPIN_COST : 0
  $('spinCnt').textContent = fa(spinCount)
  $('spinUnit').textContent = G.spins > 0 ? 'مانده' : G.coins >= SPIN_COST ? 'سکه' : 'باقی'
  $('spinTitle').textContent = spinning ? 'در حال چرخش…' : nudging ? 'در حال جابجایی…' : 'چرخاندن'
  $('spinHint').textContent = spinning ? 'قرقره‌ها در حال چرخش‌اند' : nudging ? 'جابجایی در حال پایان است' : !inPlan ? G.phase === 'resolve' ? 'نبرد در جریان است' : 'در این فاز غیرفعال' : G.spins > 0 ? 'چرخش رایگان' : G.coins >= SPIN_COST ? `هزینه ${fa(SPIN_COST)} سکه` : `${fa(SPIN_COST)} سکه لازم است`
  $('spinBtn').disabled = !canSpin
  $('spinBtn').dataset.state = spinState
  $('spinBtn').setAttribute('aria-busy', String(actionBusy))
  const spinAriaLabel = spinning ? 'چرخاندن قرقره‌ها؛ چرخش در حال انجام است' : nudging ? 'چرخاندن قرقره‌ها؛ جابجایی در حال انجام است' : G.spins > 0 ? `چرخاندن قرقره‌ها؛ ${fa(G.spins)} چرخش رایگان باقی` : G.coins >= SPIN_COST ? `چرخاندن قرقره‌ها؛ هزینه ${fa(SPIN_COST)} سکه` : `چرخاندن قرقره‌ها؛ برای ادامه ${fa(SPIN_COST)} سکه لازم است`
  $('spinBtn').setAttribute('aria-label', spinAriaLabel)

  const lever = $('lever')
  lever.disabled = !canSpin
  lever.classList.toggle('busy', actionBusy)
  lever.setAttribute('aria-busy', String(actionBusy))
  lever.setAttribute('aria-label', spinning ? 'اهرم شروع چرخش؛ قرقره‌ها در حال چرخش‌اند' : nudging ? 'اهرم شروع چرخش؛ جابجایی در حال انجام است' : G.spins > 0 ? `اهرم شروع چرخش؛ ${fa(G.spins)} چرخش رایگان باقی` : G.coins >= SPIN_COST ? `اهرم شروع چرخش؛ هزینه ${fa(SPIN_COST)} سکه` : `اهرم شروع چرخش؛ ${fa(SPIN_COST)} سکه لازم است`)

  const canNudge = inPlan && !actionBusy && G.nudges > 0
  $('nudgeCnt').textContent = fa(G.nudges)
  $('nudgeTitle').textContent = nudging ? 'در حال جابجایی…' : 'جابجایی'
  $('nudgeHint').textContent = nudging ? `ستون ${fa((nudgingCol ?? 0) + 1)} در حال چرخش` : !inPlan ? 'در فاز نبرد غیرفعال' : G.nudges <= 0 ? 'جابجایی تمام' : selectedCol == null ? 'ستون تصادفی' : `ستون ${fa(selectedCol + 1)} انتخاب شد`
  $('nudgeBtn').disabled = !canNudge
  $('nudgeBtn').dataset.state = nudging ? 'busy' : !inPlan ? 'phase' : G.nudges <= 0 ? 'empty' : 'available'
  const nudgeTargetLabel = nudging ? `ستون ${fa((nudgingCol ?? 0) + 1)} در حال جابجایی` : selectedCol == null ? 'ستون تصادفی' : `ستون ${fa(selectedCol + 1)}`
  $('nudgeBtn').setAttribute('aria-label', `جابجایی نمادها؛ ${fa(G.nudges)} بار باقی؛ ${nudgeTargetLabel}`)

  const canRisk = inPlan && !actionBusy && G.riskOpen && Boolean(G.lastGain)
  const riskChance = Math.round(RISK_WIN_CHANCE * 100)
  $('riskOdds').textContent = `${fa(riskChance)}٪ برد`
  $('riskHint').textContent = canRisk ? 'برد = دوبرابر؛ باخت = صفر' : actionBusy ? 'پس از پایان حرکت' : !inPlan ? 'در این فاز غیرفعال' : 'پس از دریافت جایزه'
  $('riskBtn').disabled = !canRisk
  $('riskBtn').classList.toggle('is-ready', canRisk)
  $('riskBtn').dataset.state = canRisk ? 'ready' : actionBusy ? 'busy' : !inPlan ? 'phase' : 'locked'
  $('riskBtn').setAttribute('aria-label', canRisk ? `ریسک برای دوبرابر کردن جایزه؛ ${fa(riskChance)} درصد شانس برد، باخت جایزه را از بین می‌برد` : 'ریسک پس از دریافت جایزه‌ی اسپین فعال می‌شود')

  const canReady = inPlan && !actionBusy
  const bottom = $('bottom')
  bottom.dataset.phase = G.phase
  const readyBtn = $('readyBtn')
  readyBtn.disabled = !canReady
  readyBtn.dataset.state = canReady ? 'ready' : inPlan ? 'busy' : 'phase'
  readyBtn.classList.toggle('is-ready', canReady)
  readyBtn.setAttribute('aria-busy', String(actionBusy))
  readyBtn.setAttribute('aria-label', canReady ? 'پایان چیدمان و آغاز نبرد' : spinning ? 'آغاز نبرد پس از پایان چرخش' : nudging ? 'آغاز نبرد پس از پایان جابجایی' : 'آغاز نبرد در فاز چیدمان در دسترس است')
  $('readyTitle').textContent = canReady ? 'آماده' : actionBusy ? 'صبر کن' : 'آماده'
  $('readyHintText').textContent = canReady ? 'آغاز نبرد' : spinning ? 'چرخش باید تمام شود' : nudging ? 'جابجایی باید تمام شود' : 'در دسترس نیست'

  const reels = $('reels')
  if (reels) {
    reels.setAttribute('aria-busy', String(actionBusy))
    for (const cell of reels.querySelectorAll('.cell')) cell.disabled = !inPlan || actionBusy
    if (selectedCol == null) reels.removeAttribute('data-selected-col')
    else reels.dataset.selectedCol = selectedCol
    const frame = reels.closest('.reelFrame')
    frame?.classList.toggle('is-spinning', spinning)
    frame?.classList.toggle('is-nudging', nudging)
  }
  renderReelSelection()
  const bench = $('bench')
  for (const card of bench.querySelectorAll('[data-bench]')) {
    const selected = Number(card.dataset.bench) === G.selected
    card.disabled = !inPlan
    card.setAttribute('aria-pressed', String(selected))
  }

  const hero = HERO[G.playerHero]
  $('pAva').innerHTML = portrait(G.playerHero, 34)
  $('eAva').innerHTML = portrait(G.enemyHero, 34)
  $('pName').textContent = hero.name
  const spellPhaseAllowed = inPlan || G.phase === 'resolve'
  for (const k of Object.keys(G.spells)) {
    const el = document.querySelector(`[data-spell="${k}"]`)
    if (!el) continue
    const charges = Math.max(0, G.spells[k] || 0)
    const active = spellPhaseAllowed && !actionBusy && charges > 0
    const spellState = charges <= 0 ? 'spent' : actionBusy ? 'busy' : spellPhaseAllowed ? 'ready' : 'locked'
    const label = SPELL_LABELS[k] || k
    const stateCopy = charges <= 0 ? 'مصرف شده' : actionBusy ? 'پس از پایان حرکت' : spellPhaseAllowed ? `${fa(charges)} بار باقی` : 'در این فاز غیرفعال'
    el.disabled = !active
    el.dataset.state = spellState
    el.dataset.charges = String(charges)
    el.classList.toggle('off', charges <= 0)
    el.setAttribute('aria-label', `طلسم ${label}؛ ${stateCopy}`)
    el.title = `طلسم ${label} — ${stateCopy}`
    const charge = el.querySelector('.spellCharge')
    if (charge) charge.textContent = fa(charges)
  }
  const timer = $('timerLabel')
  if (timer) timer.textContent = fa(Math.max(0, Math.ceil(G.phase === 'plan' ? G.timer : G.combatTime || 0))) + ' ثانیه'
  syncBoardGrid()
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
  const focusIndex = document.activeElement?.closest('#bench [data-bench]')?.dataset.bench
  const count = $('benchCount')
  if (count) count.textContent = fa(G.bench.length)
  if (!G.bench.length) {
    el.innerHTML = '<span class="empty">هر خط برد، نیرو را مستقیم روی میدان احضار می‌کند</span>'
    return
  }
  el.innerHTML = G.bench.map((b, i) => {
    const u = UNIT[b.type]
    const icon = Object.values(SYMBOLS).find((s) => s.unit === b.type && s.kind === 'unit')
    const selected = G.selected === i
    const arrival = b.summonAt && performance.now() - b.summonAt < 1500 ? ' summon-arrival' : ''
    const rank = Math.max(1, b.star || 1)
    return `<button class="chipCard ${selected ? 'sel' : ''}${arrival}" type="button" data-bench="${i}" aria-pressed="${selected}" aria-label="${u.name}، رتبه ${fa(rank)}${selected ? '، انتخاب‌شده' : ''}" ${G.phase !== 'plan' ? 'disabled' : ''}>
      ${rank > 1 ? `<span class="st" aria-hidden="true">${fa(rank)}</span>` : ''}
      ${icon ? `<span class="chipIcon" aria-hidden="true">${iconSvg(icon.icon)}</span>` : ''}
      <span class="chipName">${u.name}</span>
    </button>`
  }).join('')
  el.scrollLeft = 0
  if (focusIndex != null) {
    const focusTarget = el.querySelector(`[data-bench="${focusIndex}"]`)
    if (focusTarget && !focusTarget.disabled) focusTarget.focus({ preventScroll: true })
  }
}

/* =========================================================
   SPIN & REWARDS
   ========================================================= */
const spinSymbolKeys = Object.keys(SYMBOLS)
const spinReduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')
const CABINET_STATES = ['machine-spinning', 'machine-nudging', 'machine-win', 'machine-jackpot', 'machine-miss', 'machine-risk-win', 'machine-risk-loss']
let cabinetStateTimer = null
function setCabinetState(state, duration = 0) {
  const cabinet = $('cab')
  if (!cabinet) return
  clearTimeout(cabinetStateTimer)
  cabinet.classList.remove(...CABINET_STATES)
  if (!state) {
    slotCabinet3D?.setMotion('idle')
    return
  }
  cabinet.classList.add(state)
  slotCabinet3D?.setMotion(state)
  if (duration > 0) cabinetStateTimer = setTimeout(() => {
    cabinet.classList.remove(state)
    slotCabinet3D?.setMotion('idle')
  }, duration)
}

let reelVisualSeed = 0x5a17c9e3
function nextReelVisualSymbol() {
  // Reel decoration has its own sequence and never consumes the slot's outcome RNG.
  reelVisualSeed = (Math.imul(reelVisualSeed, 1664525) + 1013904223) >>> 0
  return spinSymbolKeys[reelVisualSeed % spinSymbolKeys.length]
}

function makeReelPreview(col, symbolKey, row = null) {
  const preview = document.createElement('div')
  preview.className = 'cell reelPreview'
  preview.setAttribute('aria-hidden', 'true')
  paintReelSymbol(preview, symbolKey, col, row)
  return preview
}

async function spinReelColumn(column, col, finalGrid) {
  const track = column.querySelector('.reelTrack')
  if (!track) return
  const visible = [...track.querySelectorAll(':scope > button.cell')].slice(0, 3)
  if (visible.length !== 3) return

  // offsetTop measures the strip's layout pitch before the 3D row transforms distort its visual bounds.
  const pitch = Math.max(1, visible[1].offsetTop - visible[0].offsetTop)
  const fillerCounts = [14, 18, 22]
  const stopAt = [1080, 1360, 1640]
  const fillerCount = fillerCounts[col]
  const finalSymbols = [0, 1, 2].map((row) => finalGrid[col * 3 + row])
  const fillers = Array.from({ length: fillerCount }, (_, index) => makeReelPreview(col, nextReelVisualSymbol(), index % 3))
  const landings = finalSymbols.map((symbolKey, row) => makeReelPreview(col, symbolKey, row))
  track.replaceChildren(...visible, ...fillers, ...landings)
  track.style.transition = 'none'
  track.style.transform = 'translate3d(0, 0, 0)'

  // The result row is pre-seeded by genGrid; only transient symbols use the visual-only RNG.
  const endY = -(3 + fillerCount) * pitch
  const rampY = endY * 0.09
  const cruiseY = endY * 0.74
  const overshootY = endY - pitch * 0.035
  const endTransform = `translate3d(0, ${endY.toFixed(3)}px, 0)`
  const duration = stopAt[col]
  const animation = track.animate([
    { transform: 'translate3d(0, 0, 0)', offset: 0, easing: 'cubic-bezier(.42,0,1,1)' },
    { transform: `translate3d(0, ${rampY.toFixed(3)}px, 0)`, offset: 0.09, easing: 'linear' },
    { transform: `translate3d(0, ${cruiseY.toFixed(3)}px, 0)`, offset: 0.74, easing: 'cubic-bezier(.5,.5,.75,1)' },
    { transform: endTransform, offset: 0.965, easing: 'cubic-bezier(.42,0,.7,.45)' },
    { transform: `translate3d(0, ${overshootY.toFixed(3)}px, 0)`, offset: 0.98, easing: 'cubic-bezier(.35,.8,.65,1)' },
    { transform: endTransform, offset: 1 }
  ], { duration, easing: 'linear', fill: 'forwards' })
  const anticipationTimer = setTimeout(() => column.classList.add('is-anticipating'), duration * 0.74)
  try {
    await animation.finished
  } catch {
    // A cancelled animation still lands the already-determined symbols below.
  }
  clearTimeout(anticipationTimer)

  // Commit the animated offset before dropping the spent strip, so the final row never jumps.
  track.style.transform = endTransform
  animation.cancel()
  track.replaceChildren(...finalSymbols.map((symbolKey, row) => makeReelCell(col, row, symbolKey)))
  track.style.transform = 'translate3d(0, 0, 0)'
  column.classList.remove('is-rolling', 'is-anticipating')
  column.classList.add('is-stopped')
  play('click', 0.20, 0.78 + col * 0.12)
}

async function animateReels(finalGrid) {
  setCabinetState('machine-spinning')
  const reels = $('reels')
  const columns = [...reels.querySelectorAll('.reelColumn')]
  if (spinReduceMotion?.matches) {
    renderReels(new Set(), new Set(), finalGrid)
    return new Promise((resolve) => setTimeout(resolve, 90))
  }

  columns.forEach((column) => {
    column.classList.remove('is-stopped', 'is-anticipating')
    column.classList.add('is-rolling')
    const track = column.querySelector('.reelTrack')
    if (track) {
      track.style.transition = 'none'
      track.style.transform = 'translate3d(0, 0, 0)'
    }
  })

  await Promise.all(columns.map((column, col) => spinReelColumn(column, col, finalGrid)))
  // Let the last reel's spring-back finish before revealing the result and settling its rewards.
  await new Promise((resolve) => setTimeout(resolve, 520))
}

function doSpin() {
  if (G.phase !== 'plan' || spinning || nudging) return false
  if (G.spins <= 0 && G.coins < SPIN_COST) {
    banner('اسپین تمام شد', `${fa(SPIN_COST)} سکه لازم است`, 1100)
    updateHUD()
    return false
  }
  if (G.spins > 0) G.spins--
  else G.coins -= SPIN_COST
  spinning = true
  G.riskOpen = false
  G.lastGain = null
  paidWin = new Set()
  sfx.spin()
  const reels = $('reels')
  reels.classList.add('spinning')
  for (const column of reels.querySelectorAll('.reelColumn')) {
    column.classList.remove('is-stopped')
  }
  renderWinLines([])
  updateHUD()
  const final = genGrid()
  animateReels(final).then(() => {
    grid = final
    spinning = false
    reels.classList.remove('spinning')
    for (const column of reels.querySelectorAll('.reelColumn')) {
      column.classList.remove('is-rolling', 'is-stopped')
    }
    settle()
  })
  return true
}

function nextOpenPlayerCell() {
  const cells = []
  for (let c = 0; c < COLS; c++) {
    for (let l = 0; l < LANES; l++) {
      if (placedAt(0, c, l)) continue
      // Build from the forward edge toward the center, keeping the middle lanes readable first.
      const score = c * 1.5 - Math.abs(l - (LANES - 1) / 2) * 0.34
      cells.push({ c, l, score })
    }
  }
  cells.sort((a, b) => b.score - a.score || a.l - b.l)
  return cells[0] || null
}

function snapshotSpinState() {
  return {
    bench: G.bench.map((item) => ({ ...item })),
    placed: G.placed.map((item) => ({ ...item })),
    units: units.filter((unit) => unit.team === 0).slice(),
    selected: G.selected,
    coins: G.coins,
    dmgBuff: G.dmgBuff,
    spins: G.spins
  }
}

function applySpinReward(reward, multiplier = 1) {
  if (reward.kind === 'unit') {
    const result = { added: 0, field: 0, reserve: 0 }
    for (let i = 0; i < multiplier; i++) {
      const cell = nextOpenPlayerCell()
      if (cell) {
        G.placed.push({ team: 0, c: cell.c, l: cell.l, type: reward.unitType, star: reward.star })
        const unit = spawnUnit(0, reward.unitType, cell.c, cell.l, reward.star)
        unit.mesh.userData.slotSummoned = true
        startUnitSummon(unit, { duration: 0.9 })
        result.added++
        result.field++
      } else if (G.bench.length < MAX_BENCH) {
        G.bench.push({ type: reward.unitType, star: reward.star, summonAt: performance.now(), reserveOnly: true })
        result.added++
        result.reserve++
      }
    }
    return result
  }
  if (reward.kind === 'coins') G.coins += reward.amount * multiplier
  else if (reward.kind === 'damage') G.dmgBuff += reward.amount * multiplier
  else if (reward.kind === 'spins') G.spins += reward.amount * multiplier
  return { added: 1, field: 0, reserve: 0 }
}

function discardPendingSpinRisk() {
  if (!G.riskOpen && !G.lastGain) return false
  G.riskOpen = false
  G.lastGain = null
  return true
}

function settle() {
  const { wins, pairs, winCells, scatter } = evalGrid(grid)
  const cabinetWon = wins.length > 0 || pairs.length > 0 || scatter.coinBonus > 0 || scatter.jackpot
  setCabinetState(scatter.jackpot ? 'machine-jackpot' : cabinetWon ? 'machine-win' : 'machine-miss', scatter.jackpot ? 2400 : 1850)
  renderReels(winCells)
  renderWinLines(wins)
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

  const outcomes = rewards.map((reward) => ({ reward, result: applySpinReward(reward) }))
  const accepted = outcomes.filter(({ result }) => result.added > 0).map(({ reward }) => reward)
  const fieldSummons = outcomes.reduce((sum, outcome) => sum + outcome.result.field, 0)
  const reserveSummons = outcomes.reduce((sum, outcome) => sum + outcome.result.reserve, 0)
  if (accepted.length) sfx.land()

  const coinTotal = accepted.filter((reward) => reward.kind === 'coins').reduce((sum, reward) => sum + reward.amount, 0)
  const unitCounts = accepted.filter((reward) => reward.kind === 'unit').reduce((counts, reward) => {
    counts[reward.unitType] = (counts[reward.unitType] || 0) + 1
    return counts
  }, {})
  const unitNames = Object.entries(unitCounts).map(([type, count]) => `${UNIT[type].name}${count > 1 ? ` ×${fa(count)}` : ''}`)
  const rewardSummary = [
    ...unitNames,
    fieldSummons ? `${fa(fieldSummons)} احضار در میدان` : '',
    reserveSummons ? `${fa(reserveSummons)} در ذخیره` : '',
    coinTotal ? `+${fa(coinTotal)} سکه` : '',
    accepted.some((reward) => reward.kind === 'damage') ? 'دمیج بیشتر' : '',
    accepted.some((reward) => reward.kind === 'spins') ? 'اسپین اضافه' : ''
  ].filter(Boolean).join(' · ')

  if (scatter.jackpot) {
    const prismAccepted = accepted.some((reward) => reward.kind === 'unit' && reward.unitType === 'prism')
    const jackpotCopy = prismAccepted
      ? fieldSummons ? '۴ جوکر — پریزم رتبه ۳ همین حالا وارد میدان شد' : '۴ جوکر — پریزم رتبه ۳ به ذخیره رفت'
      : '۴ جوکر — میدان و ذخیره‌ها پر است'
    banner('JACKPOT!', jackpotCopy, 1900)
    sfx.jackpot(); addShake(0.3, 0.5)
  } else if (wins.length >= 3) {
    banner('خط بزرگ!', rewardSummary || `${fa(wins.length)} خط برد`, 1500); sfx.jackpot()
  } else if (accepted.length) {
    banner(wins.length ? 'خط!' : 'پاداش پراکنده', rewardSummary || 'پاداش گرفتی', 1500)
  } else {
    const full = !nextOpenPlayerCell() && G.bench.length >= MAX_BENCH
    banner('بدون پاداش', full ? 'میدان و ذخیرهٔ نیروها پر است' : 'شانس بعدی', 1100)
  }

  G.lastGain = accepted.length ? { snapshot, rewards: accepted } : null
  G.riskOpen = Boolean(G.lastGain)
  renderBench(); updateHUD()
}

function nudge() {
  if (G.phase !== 'plan' || G.nudges <= 0 || spinning || nudging) return false
  G.riskOpen = false
  G.lastGain = null
  renderWinLines([])
  const col = selectedCol == null ? Math.floor(Math.random() * 3) : selectedCol
  const a = grid[col * 3], b = grid[col * 3 + 1], c = grid[col * 3 + 2]
  grid[col * 3] = c; grid[col * 3 + 1] = a; grid[col * 3 + 2] = b
  G.nudges--
  selectedCol = null
  nudging = true
  nudgingCol = col
  setCabinetState('machine-nudging')
  const reels = $('reels')
  reels.classList.add('nudging')
  reels.querySelectorAll(`.cell[data-col="${col}"]`).forEach((el) => el.classList.add('nudged'))
  renderReels()
  sfx.land()
  updateHUD()
  setTimeout(() => {
    reels.classList.remove('nudging')
    reels.querySelectorAll('.cell.nudged').forEach((el) => el.classList.remove('nudged'))
    nudging = false
    nudgingCol = null
    const { winCells } = evalGrid(grid)
    renderReels(winCells)
    settle()
  }, 260)
  return true
}

function risk() {
  if (G.phase !== 'plan' || !G.riskOpen || !G.lastGain || spinning || nudging) return false
  G.riskOpen = false
  const pending = G.lastGain
  G.lastGain = null
  if (!pending) { updateHUD(); return false }
  const won = Math.random() < RISK_WIN_CHANCE
  if (won) {
    setCabinetState('machine-risk-win', 1450)
    for (const reward of pending.rewards) applySpinReward(reward)
    banner('RISK برنده!', 'جایزه دو برابر شد', 1400)
    sfx.jackpot(); addShake(0.16, 0.25)
  } else {
    setCabinetState('machine-risk-loss', 1450)
    for (const unit of [...units]) {
      if (unit.team === 0 && !pending.snapshot.units.includes(unit)) removeUnit(unit)
    }
    G.placed = pending.snapshot.placed.map((item) => ({ ...item }))
    G.bench = pending.snapshot.bench.map((item) => ({ ...item }))
    G.selected = pending.snapshot.selected
    G.coins = pending.snapshot.coins
    G.dmgBuff = pending.snapshot.dmgBuff
    G.spins = pending.snapshot.spins
    banner('RISK باخت', 'نیروهای این اسپین از میدان برگشتند؛ پاداش از دست رفت', 1400)
    beep(150, 0.25, 'sawtooth', 0.05)
  }
  renderBench(); updateHUD()
  return won
}

/* =========================================================
   PLACEMENT
   ========================================================= */
function selectBench(i) {
  if (G.phase !== 'plan' || !G.bench[i]) return false
  discardPendingSpinRisk()
  G.selected = G.selected === i ? -1 : i
  const selected = G.selected >= 0 ? G.bench[G.selected] : null
  renderBench()
  updateHUD()
  syncBoardGrid()
  announceBoard(selected
    ? `${UNIT[selected.type]?.name || 'سرباز'} انتخاب شد؛ خانهٔ فیروزه‌ای را برای چیدن انتخاب کن`
    : 'انتخاب سرباز لغو شد؛ سرباز چیده‌شده را می‌توانی به صف برگردانی')
  return true
}

function placeAt(c, l) {
  if (G.phase !== 'plan') {
    announceBoard('چیدمان فقط در فاز چیدمان در دسترس است')
    return false
  }
  const occupied = placedAt(0, c, l)
  if (G.selected < 0) {
    if (occupied && occupied.type !== 'hero') {
      const unit = units.find((candidate) => candidate.team === 0 && candidate.cell.c === c && candidate.cell.l === l && !candidate.isHero)
      if (unit) {
        discardPendingSpinRisk()
        removeUnit(unit)
        G.placed = G.placed.filter((item) => item !== occupied)
        G.bench.push({ type: occupied.type, star: occupied.star })
        renderBench()
        sfx.land()
        updateHUD()
        syncBoardGrid()
        announceBoard(`${placedName(occupied)} به صف نیروها برگشت`)
        return true
      }
    }
    announceBoard(occupied?.type === 'hero'
      ? 'قهرمان روی این خانه ثابت است؛ یک سرباز از صف انتخاب کن'
      : occupied
        ? 'این سرباز در صف واحدها پیدا نشد'
        : 'ابتدا یک سرباز را از صف نیروها انتخاب کن')
    return false
  }
  if (occupied) {
    announceBoard(`این خانه با ${placedName(occupied)} اشغال شده؛ یکی از خانه‌های خالی فیروزه‌ای را انتخاب کن`)
    return false
  }
  const selectedIndex = G.selected
  const item = G.bench.splice(selectedIndex, 1)[0]
  if (!item) {
    G.selected = -1
    syncBoardGrid()
    return false
  }
  discardPendingSpinRisk()
  G.selected = -1
  G.placed.push({ team: 0, c, l, type: item.type, star: item.star })
  const unit = spawnUnit(0, item.type, c, l, item.star)
  startUnitSummon(unit, { duration: 0.68 })
  renderBench()
  sfx.land()
  updateHUD()
  syncBoardGrid()
  announceBoard(`${UNIT[item.type]?.name || 'سرباز'} در ${`ستون ${fa(c + 1)}، ردیف ${fa(l + 1)}`} چیده شد`)
  return true
}

function disposeUnitResources(unit) {
  const geometries = new Set()
  const materials = new Set()
  unit.mesh.traverse((object) => {
    if (object.userData.ownedGeometry && object.geometry) geometries.add(object.geometry)
    if (object.material) {
      const list = Array.isArray(object.material) ? object.material : [object.material]
      for (const material of list) if (material.userData?.ownedMaterial) materials.add(material)
    }
  })
  for (const geometry of geometries) geometry.dispose()
  for (const material of materials) material.dispose()
}

function removeUnit(u) {
  if (u.summon) {
    disposeSummonEffect(u.summon)
    u.summon = null
  }
  scene.remove(u.mesh)
  disposeUnitResources(u)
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
  if (!Object.hasOwn(G.spells, kind) || G.spells[kind] <= 0) return false
  if ((G.phase !== 'plan' && G.phase !== 'resolve') || spinning || nudging) return false
  G.spells[kind]--
  if (kind === 'heal') {
    pulsePlanTargets(0, 0x63e6be)
    for (const u of units) if (u.team === 0 && u.alive) {
      const amt = Math.round(u.maxHp * 0.35)
      u.hp = Math.min(u.maxHp, u.hp + amt)
      popText(u.mesh.position, '+' + amt, '#63e6be', 0.8)
      ring(u.mesh.position, 0x63e6be)
    }
    banner('درمان', 'سربازها جان گرفتند', 1100)
  } else if (kind === 'thunder') {
    pulsePlanTargets(1, 0x8bd8ff)
    addShake(0.3, 0.45); sfx.boom()
    for (const u of units) if (u.team === 1 && u.alive) {
      ring(u.mesh.position, 0x8bd8ff)
      damageUnit(u, 26, null); burst(u.mesh.position, 0x74c0fc, 8, 3)
    }
    banner('صاعقه', 'به همه‌ی دشمنان ۲۶ آسیب', 1100)
  } else if (kind === 'freeze') {
    pulsePlanTargets(1, 0x84c9ff)
    for (const u of units) if (u.team === 1 && u.alive) {
      u.slowT = 6
      popText(u.mesh.position, 'کند', '#74c0fc', 0.8)
      ring(u.mesh.position, 0x84c9ff)
    }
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
  return true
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
  if (lobbyPortal) lobbyPortal.visible = true
}

function enterBattleScene() {
  const battle = $('battle')
  battle.classList.remove('lobby-mode')
  renderer.setClearColor(0x111821, 0)
  scene.background = null
  boardGroup.visible = true
  for (const crystal of crystals) if (crystal) crystal.visible = true
  if (lobbyPodium) lobbyPodium.visible = false
  if (lobbyPortal) lobbyPortal.visible = false
}

function startMatch() {
  G.round = 1; G.pCrystal = CRYSTAL_HP; G.eCrystal = CRYSTAL_HP
  G.coins = 0; G.dmgBuff = 1; G.eDmgBuff = 1; G.crystalDmg = 1
  G.bench = []; G.selected = -1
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
  spinning = false; nudging = false; nudgingCol = null; selectedCol = null
  G.selected = -1; G.riskOpen = false; G.lastGain = null
  G.placed = G.placed.filter((p) => p.team === 1)
  for (const u of [...units]) if (u.team === 0) removeUnit(u)
  G.placed = G.placed.filter((p) => p.team === 1)

  grid = genGrid(); paidWin = new Set()
  buildReelDOM()
  renderBench()
  G.placed.push({ team: 0, c: 2, l: 2, type: 'hero', star: 1 })
  const playerHero = spawnUnit(0, 'hero', 2, 2, 1, true, G.playerHero)
  startUnitSummon(playerHero, { duration: 0.92 })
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
  let arrival = 0
  while (G.bench.length) {
    const cell = nextOpenPlayerCell()
    if (!cell) break
    const item = G.bench.shift()
    G.placed.push({ team: 0, c: cell.c, l: cell.l, type: item.type, star: item.star })
    const unit = spawnUnit(0, item.type, cell.c, cell.l, item.star)
    startUnitSummon(unit, { delay: arrival * 0.06, duration: 0.74 })
    arrival++
  }
  // If every tile is occupied, keep overflow in reserve for the next planning phase.
  G.selected = -1
}

function ready() {
  if (G.phase !== 'plan') return
  if (spinning || nudging) {
    banner('لحظه‌ای صبر کن', spinning ? 'چرخش هنوز تمام نشده' : 'جابجایی در حال انجام است', 900)
    return
  }
  autoPlaceBench()
  renderBench()
  G.phase = 'resolve'
  G.riskOpen = false
  G.lastGain = null
  $('readyBtn').classList.add('hide')
  $('bottom').classList.add('dim')
  setPhaseTag('نبرد!')
  let enemyArrival = 0
  for (const u of units) {
    if (u.team === 1) {
      startUnitSummon(u, { delay: enemyArrival * 0.075, duration: 0.72 })
      enemyArrival++
    }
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
  if (G.pCrystal <= 0 || G.eCrystal <= 0 || G.round >= G.rounds) {
    updateHUD()
    finishMatch()
    return
  }
  G.round++
  updateHUD()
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
    `<button class="upCard" type="button" data-up="${i}"><span class="ic2" aria-hidden="true">${uiIcon(c.icon)}</span><b>${c.name}</b><span>${c.desc}</span></button>`).join('')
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
    if (!u.alive || u.summon) continue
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
  updateSummonEffects(dt)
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
  if (lobbyPortal) {
    const { outer, inner, core, shards, light } = lobbyPortal.userData
    outer.rotation.z = Math.sin(t * 0.12) * 0.035
    inner.rotation.z = -t * 0.09
    core.rotation.z = t * 0.13
    for (const shard of shards) {
      const angle = shard.userData.orbitSeed + t * 0.12
      shard.position.set(Math.cos(angle) * 1.73, 2.05 + Math.sin(angle) * 2.16, -1.45)
      shard.rotation.x += dt * 0.8
      shard.rotation.y -= dt * 1.05
    }
    light.intensity = 0.38 + Math.sin(t * 1.8) * 0.10
  }
  boardGroup.traverse((o) => {
    if (o.userData && o.userData.flame) {
      const s = 1 + Math.sin(t * 9 + o.userData.seed) * 0.18
      o.scale.set(1, s, 1)
      o.position.y = 1.68 + Math.sin(t * 11 + o.userData.seed) * 0.04
    }
  })
  for (const unit of units) {
    const fx = unit.blazeFx
    if (!fx) continue
    for (const mote of fx.motes) {
      const seed = mote.userData.seed
      const band = mote.userData.band
      const orbit = t * (0.7 + band * 0.11) + seed
      const radius = fx.height * (0.28 + band * 0.065)
      mote.position.set(
        Math.cos(orbit) * radius,
        fx.height * (0.34 + band * 0.14) + Math.sin(t * 1.8 + seed) * 0.035,
        Math.sin(orbit) * fx.height * 0.22 + 0.06
      )
      mote.rotation.set(t * 1.4 + seed, t * 1.8 + seed, t * 0.9 + seed)
      const pulse = 0.74 + Math.sin(t * 3 + seed) * 0.2
      mote.scale.setScalar(pulse)
      mote.material.opacity = 0.7 + Math.sin(t * 2.7 + seed) * 0.18
    }
    fx.light.intensity = 0.38 + Math.sin(t * 2.1 + (unit.mesh.userData.phase || 0)) * 0.12
  }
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
  const focusKey = captureControlFocus('#homeScreen', ['hero'])
  $('heroStrip').innerHTML = Object.entries(HERO).map(([id, h]) => `
    <button class="hCard ${SAVE.heroId === id ? 'sel' : ''}" data-hero="${id}" type="button" aria-pressed="${SAVE.heroId === id}" aria-label="انتخاب ${h.name}">
      <span class="av" aria-hidden="true">${portrait(id, 42)}</span>
      <span class="heroCardCopy"><span class="nm">${h.name}</span><span class="lv">${h.desc}</span></span>
      <span class="heroCardCheck" aria-hidden="true">${SAVE.heroId === id ? uiIcon('check') : ''}</span>
    </button>`).join('')
  const h = HERO[SAVE.heroId]
  const heroStage = $('menuHeroStage')
  if (heroStage) heroStage.dataset.hero = SAVE.heroId
  const heroSeal = $('menuHeroTitle')
  if (heroSeal) heroSeal.textContent = h.name.toUpperCase()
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
  restoreControlFocus('#homeScreen', focusKey)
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
      <button class="buyPackBtn" type="button" data-buy-pack="${pack.id}" aria-label="خرید سکه، ${pack.title}، مجموع ${fa(total)} سکه">خرید سکه</button>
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
      <span class="heroCardPortrait" aria-hidden="true"><span class="heroCardPortraitHalo"></span><span class="heroCardPortraitFace">${portrait(id, 112)}</span><i class="heroCardCorner heroCardCornerTl"></i><i class="heroCardCorner heroCardCornerBr"></i></span>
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
  const focusKey = captureControlFocus('#upgScreen', ['uphero', 'up'])
  $('upCoins').textContent = fa(SAVE.coins)
  $('upgHeroPick').innerHTML = Object.entries(HERO).map(([id, h]) =>
    `<button class="opt ${SAVE.heroId === id ? 'sel' : ''}" type="button" data-uphero="${id}" aria-pressed="${SAVE.heroId === id}"><span class="optPortrait" aria-hidden="true">${portrait(id, 24)}</span>${h.name}</button>`).join('')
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
    const buttonLabel = maxed ? `حداکثر ${t.name}` : `ارتقا ${t.name}، هزینه ${fa(cost)} سکه`
    return `<div class="track">
      <div class="tt"><span class="trackName">${uiIcon(t.icon)} ${t.name} <small style="color:#c6b3ea">Lv ${fa(lvl)}</small></span><span style="color:#c6b3ea;font-size:11px">${t.per}</span></div>
      <div class="pips">${Array.from({ length: UPGRADE_MAX }, (_, i) => `<div class="pip ${i < lvl ? 'on' : ''}"></div>`).join('')}</div>
      <button class="upBtn" aria-label="${buttonLabel}" ${maxed || SAVE.coins < cost ? 'disabled' : ''} data-up="${t.key}">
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
  restoreControlFocus('#upgScreen', focusKey)
}

function renderCustom() {
  const focusKey = captureControlFocus('#customScreen', ['custhero', 'body', 'hair', 'acc'])
  $('custHeroPick').innerHTML = Object.entries(HERO).map(([id, h]) =>
    `<button class="opt ${SAVE.heroId === id ? 'sel' : ''}" type="button" data-custhero="${id}" aria-pressed="${SAVE.heroId === id}"><span class="optPortrait" aria-hidden="true">${portrait(id, 24)}</span>${h.name}</button>`).join('')
  $('custHeroPick').querySelectorAll('[data-custhero]').forEach((el) => {
    el.onclick = () => { SAVE.heroId = el.dataset.custhero; saveGame(); renderCustom(); renderHome() }
  })
  const skin = SAVE.heroes[SAVE.heroId].skin
  const hex = (n) => '#' + n.toString(16).padStart(6, '0')
  $('swBody').innerHTML = BODY_COLORS.map((c, i) =>
    `<button class="sw ${skin.body === c ? 'sel' : ''}" type="button" style="background:${hex(c)}" data-body="${c}" aria-label="رنگ بدن ${fa(i + 1)} از ${fa(BODY_COLORS.length)}، ${hex(c)}" aria-pressed="${skin.body === c}"></button>`).join('')
  $('swHair').innerHTML = HAIR_COLORS.map((c, i) =>
    `<button class="sw ${skin.hair === c ? 'sel' : ''}" type="button" style="background:${hex(c)}" data-hair="${c}" aria-label="رنگ مو ${fa(i + 1)} از ${fa(HAIR_COLORS.length)}، ${hex(c)}" aria-pressed="${skin.hair === c}"></button>`).join('')
  $('swAcc').innerHTML = ACCESSORIES.map((a) =>
    `<button class="opt accessoryOpt ${skin.acc === a.key ? 'sel' : ''}" type="button" data-acc="${a.key}" aria-label="${a.label}" aria-pressed="${skin.acc === a.key}" title="${a.label}">${uiIcon(a.icon, 'accessoryGlyph')}<span>${a.label}</span></button>`).join('')
  $('swBody').querySelectorAll('[data-body]').forEach((el) => {
    el.onclick = () => { skin.body = Number(el.dataset.body); saveGame(); renderCustom() }
  })
  $('swHair').querySelectorAll('[data-hair]').forEach((el) => {
    el.onclick = () => { skin.hair = Number(el.dataset.hair); saveGame(); renderCustom() }
  })
  $('swAcc').querySelectorAll('[data-acc]').forEach((el) => {
    el.onclick = () => { skin.acc = el.dataset.acc; saveGame(); renderCustom() }
  })
  restoreControlFocus('#customScreen', focusKey)
}

/* =========================================================
   INPUT
   ========================================================= */
const ray = new THREE.Raycaster()
const ndc = new THREE.Vector2()
const canvas = renderer.domElement

canvas.addEventListener('pointermove', (e) => {
  if (G.phase !== 'plan') {
    if (hoveredBoardCell) { hoveredBoardCell = null; syncBoardCellVisuals() }
    return
  }
  const rect = canvas.getBoundingClientRect()
  ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
  ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
  ray.setFromCamera(ndc, camera)
  const hit = ray.intersectObjects(cellMeshes, false).find((intersection) => intersection.object.userData.cell.team === 0)
  const cell = hit ? { ...hit.object.userData.cell } : null
  if (cell?.team === hoveredBoardCell?.team && cell?.c === hoveredBoardCell?.c && cell?.l === hoveredBoardCell?.l) return
  hoveredBoardCell = cell
  syncBoardCellVisuals()
})
canvas.addEventListener('pointerleave', () => {
  if (hoveredBoardCell) { hoveredBoardCell = null; syncBoardCellVisuals() }
})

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
  if (!cell || G.phase !== 'plan' || spinning || nudging) return
  selectedCol = selectedCol === Number(cell.dataset.col) ? null : Number(cell.dataset.col)
  updateHUD()
})
let leverResetTimer = null
function pullLever() {
  if (!doSpin()) return false
  const lever = $('lever')
  clearTimeout(leverResetTimer)
  lever.classList.remove('pull')
  void lever.offsetHeight
  lever.classList.add('pull')
  leverResetTimer = setTimeout(() => lever.classList.remove('pull'), 280)
  return true
}
$('spinBtn').onclick = pullLever
$('lever').onclick = pullLever
$('nudgeBtn').onclick = nudge
$('riskBtn').onclick = risk
$('readyBtn').onclick = ready
document.querySelectorAll('[data-spell]').forEach((el) => { el.onclick = () => castSpell(el.dataset.spell) })

$('playBtn').onclick = async () => {
  try {
    if (document.documentElement.requestFullscreen && !document.fullscreenElement) await document.documentElement.requestFullscreen()
    if (screen.orientation && screen.orientation.lock) await screen.orientation.lock('landscape')
  } catch (e) { /* not supported — rotate card handles it */ }
  await gameAssetsReady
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
$('rotSkip').onclick = () => { $('rotate').classList.remove('on'); document.body.dataset.rotSkip = '1'; fitCamera(); resizeSlotCabinet3D() }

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
  if (e.key === 'Tab' && activeScreen) {
    const focusables = screenFocusables(activeScreen)
    if (focusables.length) {
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      const outside = !activeScreen.contains(document.activeElement)
      if ((e.shiftKey && (outside || document.activeElement === first)) || (!e.shiftKey && (outside || document.activeElement === last))) {
        e.preventDefault()
        ;(e.shiftKey ? last : first).focus({ preventScroll: true })
        return
      }
    }
  }
  if (e.code === 'Escape') {
    const openScreen = activeScreen?.id === 'homeScreen' ? null : activeScreen
    if (openScreen?.id === 'heroScreen') restoreHeroPreview()
    if (openScreen && !['upScreen', 'resultScreen', 'rotate'].includes(openScreen.id)) openScreen.classList.remove('on')
    return
  }
  if (target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))) return
  if (target instanceof HTMLElement && target.closest('button,a,[role="button"],[role="link"]')) return
  if (G.phase === 'menu' || document.querySelector('.screen.on:not(#homeScreen)')) return
  if (e.code === 'Space') { e.preventDefault(); pullLever() }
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
  resizeSlotCabinet3D()
  checkOrientation()
}
addEventListener('resize', onResize)
addEventListener('orientationchange', () => setTimeout(onResize, 250))

/* =========================================================
   BOOT
   ========================================================= */
buildArena()
buildBoardGrid()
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
  updateBoardIndicators(dt)
  animateFlames(dt)
  renderer.render(scene, camera)
}

renderHome()
buildReelDOM()
createSlotCabinet3D()
onResize()
animate()
const gameAssetsReady = Promise.all([loadModels(), loadProps()]).then(() => {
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

const arenaThemeDock = $('arenaThemeDock')
const arenaThemeToggle = $('arenaThemeToggle')
const arenaThemeOptions = $('arenaThemeOptions')
if (arenaThemeDock && arenaThemeToggle && arenaThemeOptions) {
  const closeArenaThemePicker = (restoreFocus = false) => {
    arenaThemeOptions.hidden = true
    arenaThemeToggle.setAttribute('aria-expanded', 'false')
    if (restoreFocus) arenaThemeToggle.focus({ preventScroll: true })
  }
  arenaThemeToggle.addEventListener('click', () => {
    const open = arenaThemeOptions.hidden
    arenaThemeOptions.hidden = !open
    arenaThemeToggle.setAttribute('aria-expanded', String(open))
  })
  arenaThemeOptions.addEventListener('click', (event) => {
    const option = event.target.closest('[data-arena-theme-choice]')
    if (!option) return
    setArenaTheme(option.dataset.arenaThemeChoice)
    arenaThemeToggle.focus({ preventScroll: true })
  })
  document.addEventListener('pointerdown', (event) => {
    if (!arenaThemeOptions.hidden && !arenaThemeDock.contains(event.target)) closeArenaThemePicker()
  })
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || arenaThemeOptions.hidden) return
    event.preventDefault()
    event.stopPropagation()
    closeArenaThemePicker(true)
  }, true)
}

/* debug hooks for the smoke tests */
window.__game = {
  placeAt, selectBench, ready, doSpin, nudge, risk, castSpell, startMatch, startPlanning, G, SAVE,
  setArenaTheme, getArenaTheme: () => activeArenaTheme,
  renderHeroes, renderUpgrade, renderCustom, resetToMenu,
  giveUnits: (n = 6) => { const t = ['sword','shield','archer','mage','bomber','prism']; for (let i = 0; i < n; i++) G.bench.push({ type: t[i % t.length], star: 1 + (i % 2) }); renderBench() },
  box: () => { const u = units.find(x => x.mixer); if (!u) return 'no model unit'; const b = new THREE.Box3().setFromObject(u.mesh); const sz = b.getSize(new THREE.Vector3()); return { size: [sz.x.toFixed(2), sz.y.toFixed(2), sz.z.toFixed(2)], minY: b.min.y.toFixed(2), pos: [u.mesh.position.x.toFixed(2), u.mesh.position.y.toFixed(2), u.mesh.position.z.toFixed(2)], visible: u.mesh.visible } },
  modelStatus: (key) => ({ loaded: !!MODELS[key], animations: MODELS[key]?.animations?.length || 0 }),
  modelNodeNames: (key, needle = 'hand') => {
    const names = []
    MODELS[key]?.scene?.traverse((object) => { if (object.name.toLowerCase().includes(needle.toLowerCase())) names.push(object.name) })
    return names
  },
  heroRigStatus: (hero) => {
    const unit = units.find((entry) => entry.isHero && entry.heroKey === hero && entry.anim)
    if (!unit) return null
    let boneCount = 0
    unit.visualRoot.traverse((object) => { if (object.isBone) boneCount++ })
    return { modelKey: unit.modelKey, skeletal: boneCount > 0, boneCount, mixer: !!unit.mixer, equipment: unit.equipment, attachedParts: unit.equipmentParts.length }
  },
  getGrid: () => grid.slice(),
  reelSnapshot: () => [...$('reels').querySelectorAll('.reelColumn')].map((column) => ({
    col: Number(column.dataset.col), rolling: column.classList.contains('is-rolling'),
    symbols: [...column.querySelectorAll('button.cell')].map((cell) => cell.dataset.symbol),
    indices: [...column.querySelectorAll('button.cell')].map((cell) => Number(cell.dataset.index)),
    trackChildren: column.querySelector('.reelTrack')?.children.length || 0
  })),
  animationAudit,
  attackVfxCount: () => attackEffects.length,
  summonVfxCount: () => summonEffects.length,
  boardHover: () => hoveredBoardCell,
  boardMarkers: () => [...boardCellVisuals].map(([key, visual]) => ({ key, mode: visual.mode })),
  projectBoardCell: (team, c, l) => {
    const point = new THREE.Vector3(cellX(team, c), 0.17, laneZ(l)).project(camera)
    const rect = canvas.getBoundingClientRect()
    return { x: rect.left + (point.x * 0.5 + 0.5) * rect.width, y: rect.top + (-point.y * 0.5 + 0.5) * rect.height }
  },
  boardRaycastAt: (x, y) => {
    const rect = canvas.getBoundingClientRect()
    ndc.x = ((x - rect.left) / rect.width) * 2 - 1
    ndc.y = -((y - rect.top) / rect.height) * 2 + 1
    ray.setFromCamera(ndc, camera)
    return ray.intersectObjects(cellMeshes, false).slice(0, 4).map((hit) => hit.object.userData.cell)
  },
  activeSummons: () => units.filter((unit) => unit.summon).length,
  summonStates: () => summonEffects.map(({ unit, wait, elapsed, duration, active }) => ({ team: unit.team, type: unit.type, heroKey: unit.isHero ? unit.heroKey : null, wait, elapsed, duration, active })),
  modelBounds: (heroKey) => {
    const u = units.find((x) => x.isHero && x.heroKey === heroKey && x.anim)
    if (!u) return null
    const bounds = new THREE.Box3().setFromObject(u.mesh)
    const size = bounds.getSize(new THREE.Vector3())
    return { modelKey: u.modelKey || u.cfg.key, animated: !!u.mixer, rigged: !!u.rig, size: [size.x, size.y, size.z].map((n) => Number(n.toFixed(2))), minY: Number(bounds.min.y.toFixed(2)), maxY: Number(bounds.max.y.toFixed(2)) }
  },
  toggleAudio, unitsDump: () => units.map((u) => ({
    t: u.team, ty: u.type, heroKey: u.isHero ? u.heroKey : null,
    modelKey: u.modelKey || u.cfg.key, modelLoaded: !!u.anim, animated: !!u.mixer, rigged: !!u.rig, equipment: u.equipment,
    equipmentParts: u.equipmentParts.map((part) => part.name),
    attackStyle: u.attackStyle, animState: u.animState, attackSerial: u.attackSerial,
    attackProgress: u.atkAnimT > 0 ? +(1 - u.atkAnimT / u.atkAnimDuration).toFixed(2) : null,
    attackQueued: !!u.pendingAttack, hitProgress: u.hitT > 0 ? +(1 - u.hitT / u.hitDuration).toFixed(2) : null,
    summoning: !!u.summon, blazeAura: !!u.blazeFx,
    deathProgress: !u.alive ? +(u.deathT / u.deathDuration).toFixed(2) : null,
    x: +u.mesh.position.x.toFixed(2), z: +u.mesh.position.z.toFixed(2), hp: Math.round(u.hp), al: u.alive, vis: u.mesh.visible, ln: u.cell && u.cell.l
  })),
  fast: (sec) => { const n = Math.round(sec * 60); for (let i = 0; i < n; i++) stepSim(1 / 60) }, setHero: (id) => { SAVE.heroId = id; saveGame(); renderHome() }
}
