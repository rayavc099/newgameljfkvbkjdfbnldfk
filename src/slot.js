/* =========================================================
   SlotBrawl — slot math (shared by game + tuning simulator)
   5 reels × 3 rows, 14 paylines, "3+ of a kind anywhere on the line"
   ========================================================= */

export const REELS = 5
export const ROWS = 3
export const CELLS = REELS * ROWS

export const SYMBOLS = {
  sword:  { icon: 'sword',  color: '#ff6b81', w: 15, kind: 'unit', unit: 'sword',  name: 'شمشیرزن' },
  shield: { icon: 'shield', color: '#4dabf7', w: 13, kind: 'unit', unit: 'shield', name: 'سپردار' },
  bow:    { icon: 'bow',    color: '#51cf66', w: 12, kind: 'unit', unit: 'archer', name: 'کماندار' },
  orb:    { icon: 'orb',    color: '#b197fc', w: 11, kind: 'unit', unit: 'mage',   name: 'جادوگر' },
  skull:  { icon: 'skull',  color: '#ff922b', w: 9,  kind: 'unit', unit: 'bomber', name: 'بمب‌گذار' },
  prism:  { icon: 'prism',  color: '#66d9e8', w: 3,  kind: 'unit', unit: 'prism',  name: 'پریزم' },
  coin:   { icon: 'coin',   color: '#ffd43b', w: 11, kind: 'coin', name: 'سکه' },
  star:   { icon: 'star',   color: '#ffe066', w: 7,  kind: 'buff', name: 'ستاره' },
  potion: { icon: 'potion', color: '#63e6be', w: 6,  kind: 'energy', name: 'معجون' },
  joker:  { icon: 'joker',  color: '#ff8fab', w: 5,  kind: 'wild', name: 'جوکر' },
  crown:  { icon: 'crown',  color: '#ffd43b', w: 2,  kind: 'unit', unit: 'prism', name: 'تاج', big: true }
}

const TOTAL_W = Object.values(SYMBOLS).reduce((a, s) => a + s.w, 0)
const POOL = []
for (const [k, v] of Object.entries(SYMBOLS)) for (let i = 0; i < v.w; i++) POOL.push(k)

export const idx = (reel, row) => reel * ROWS + row

/* 14 lines — index = reel*3 + row */
export const LINES = [
  [0, 3, 6, 9, 12],   // top
  [1, 4, 7, 10, 13],  // middle
  [2, 5, 8, 11, 14],  // bottom
  [0, 4, 8, 10, 12],  // V down
  [2, 4, 6, 10, 14],  // V up
  [0, 4, 6, 11, 13],  // zig a
  [2, 4, 8, 9, 12],   // zig b
  [1, 3, 7, 11, 13],  // wide zig 1
  [1, 5, 7, 9, 13],   // wide zig 2
  [0, 3, 7, 11, 14],  // W
  [2, 5, 7, 9, 12],   // M
  [0, 5, 6, 11, 12],  // big W
  [2, 3, 8, 9, 14],   // big M
  [2, 5, 6, 9, 13]    // diagonal
]

/* deterministic RNG for testing */
export function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

let rng = Math.random
export const setRng = (f) => { rng = f || Math.random }
export const randomSymbol = () => POOL[Math.floor(rng() * POOL.length)]

/**
 * Evaluate one payline: does it hold 3+ of the same symbol (wild substitutes)?
 * Returns null or { sym, count, cells:[index...] }.
 */
export const MODE = { LEFT: 'left', WINDOW: 'window', ANY: 'any' }
export let mode = MODE.LEFT
export const setMode = (m) => { mode = m }

function longestRun(syms, key) {
  let best = 0, run = 0, at = -1, bestAt = -1
  syms.forEach((s, i) => {
    if (s === key || s === 'joker') { if (!run) at = i; run++; if (run > best) { best = run; bestAt = at } }
    else run = 0
  })
  return { len: best, at: bestAt }
}

export function evalLine(grid, line) {
  const syms = line.map((i) => grid[i])
  if (syms.every((s) => s === 'joker')) return { sym: 'joker', count: 5, cells: line.slice() }
  let best = null
  for (const key of Object.keys(SYMBOLS)) {
    if (key === 'joker') continue
    let count = 0, cells = []
    if (mode === MODE.LEFT) {
      for (let i = 0; i < syms.length; i++) {
        if (syms[i] === key || syms[i] === 'joker') { count++; cells.push(line[i]) } else break
      }
    } else if (mode === MODE.WINDOW) {
      const r = longestRun(syms, key)
      count = r.len
      if (count) cells = line.slice(r.at, r.at + count)
    } else {
      cells = line.filter((i) => grid[i] === key || grid[i] === 'joker')
      count = cells.length
    }
    if (count >= 3 && (!best || count > best.count)) best = { sym: key, count, cells }
  }
  return best
}

export function evalGrid(grid) {
  const wins = []
  const winCells = new Set()
  LINES.forEach((line, li) => {
    const w = evalLine(grid, line)
    if (w) { wins.push({ ...w, line: li }); w.cells.forEach((i) => winCells.add(i)) }
  })
  // scatters
  const coins = grid.filter((s) => s === 'coin').length
  const jokers = grid.filter((s) => s === 'joker').length
  const scatter = { coins, jokers, coinBonus: coins >= 3 ? 40 + coins * 8 : 0, jackpot: jokers >= 4 }
  return { wins, winCells, scatter }
}

/** Generate a grid that is guaranteed to pay at least once. */
export function genGrid() {
  for (let t = 0; t < 30; t++) {
    const g = Array.from({ length: CELLS }, randomSymbol)
    if (evalGrid(g).wins.length) return g
  }
  // forced fallback: one horizontal line of 3
  const g = Array.from({ length: CELLS }, randomSymbol)
  const row = Math.floor(rng() * 3)
  const sym = ['sword', 'shield', 'bow', 'orb'][Math.floor(rng() * 4)]
  const start = Math.floor(rng() * 3)
  for (let r = start; r < start + 3; r++) g[idx(r, row)] = sym
  return g
}

export { TOTAL_W }
