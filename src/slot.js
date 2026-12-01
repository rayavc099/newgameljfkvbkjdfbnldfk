/* =========================================================
   SlotBrawl — slot math (3 reels × 3 rows, 8 paylines)
   Matches the classic cabinet look: small pool, wilds, tiered pays.
   ========================================================= */

export const REELS = 3
export const ROWS = 3
export const CELLS = REELS * ROWS

export const SYMBOLS = {
  sword:  { icon: 'sword',  color: '#ff6b81', w: 19, kind: 'unit', unit: 'sword',  name: 'شمشیرزن' },
  shield: { icon: 'shield', color: '#4dabf7', w: 17, kind: 'unit', unit: 'shield', name: 'سپردار' },
  bow:    { icon: 'bow',    color: '#51cf66', w: 15, kind: 'unit', unit: 'archer', name: 'کماندار' },
  orb:    { icon: 'orb',    color: '#b197fc', w: 13, kind: 'unit', unit: 'mage',   name: 'جادوگر' },
  skull:  { icon: 'skull',  color: '#ff922b', w: 9,  kind: 'unit', unit: 'bomber', name: 'بمب‌گذار' },
  prism:  { icon: 'prism',  color: '#66d9e8', w: 3,  kind: 'unit', unit: 'prism',  name: 'پریزم' },
  coin:   { icon: 'coin',   color: '#ffd43b', w: 12, kind: 'coin', name: 'سکه' },
  star:   { icon: 'star',   color: '#ffe066', w: 6,  kind: 'buff', name: 'ستاره' },
  potion: { icon: 'potion', color: '#63e6be', w: 5,  kind: 'energy', name: 'معجون' },
  joker:  { icon: 'joker',  color: '#ff8fab', w: 6,  kind: 'wild', name: 'جوکر' }
}

const POOL = []
for (const [k, v] of Object.entries(SYMBOLS)) for (let i = 0; i < v.w; i++) POOL.push(k)

export const idx = (reel, row) => reel * ROWS + row

/* 8 paylines — one cell per reel, index = reel*3 + row */
export const LINES = [
  [0, 3, 6],  // top
  [1, 4, 7],  // middle
  [2, 5, 8],  // bottom
  [0, 4, 8],  // diagonal down
  [2, 4, 6],  // diagonal up
  [0, 3, 7],  // top → mid
  [2, 5, 7],  // bottom → mid
  [1, 4, 6]   // mid → top
]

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

/** 3 matching symbols (wild substitutes) on the line = win. 2 = coin sprinkle. */
export function evalLine(grid, line) {
  const syms = line.map((i) => grid[i])
  if (syms.every((s) => s === 'joker')) return { sym: 'joker', count: 3, cells: line.slice() }
  let best = null
  for (const key of Object.keys(SYMBOLS)) {
    if (key === 'joker') continue
    const cells = line.filter((i) => grid[i] === key || grid[i] === 'joker')
    if (cells.length >= 2 && (!best || cells.length > best.count)) best = { sym: key, count: cells.length, cells }
  }
  return best
}

export function evalGrid(grid) {
  const wins = []
  const pairs = []
  const winCells = new Set()
  LINES.forEach((line, li) => {
    const w = evalLine(grid, line)
    if (!w) return
    if (w.count >= 3) {
      wins.push({ ...w, line: li })
      w.cells.forEach((i) => winCells.add(i))
    } else {
      pairs.push({ ...w, line: li })
    }
  })
  const jokers = grid.filter((s) => s === 'joker').length
  const coins = grid.filter((s) => s === 'coin').length
  return { wins, pairs, winCells, scatter: { jokers, coins, coinBonus: coins >= 3 ? 30 + coins * 10 : 0, jackpot: jokers >= 4 } }
}

/** Guarantees at least one paying line so a spin never feels wasted. */
export function genGrid() {
  for (let t = 0; t < 40; t++) {
    const g = Array.from({ length: CELLS }, randomSymbol)
    if (evalGrid(g).wins.length) return g
  }
  const g = Array.from({ length: CELLS }, randomSymbol)
  const line = LINES[Math.floor(rng() * LINES.length)]
  const sym = ['sword', 'shield', 'bow', 'orb', 'coin'][Math.floor(rng() * 5)]
  for (const i of line) g[i] = sym
  return g
}
