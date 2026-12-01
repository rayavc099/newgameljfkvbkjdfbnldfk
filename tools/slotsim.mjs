import { genGrid, evalGrid, setRng, mulberry32, SYMBOLS, setMode, MODE } from '../src/slot.js'
for (const m of [MODE.LEFT, MODE.WINDOW, MODE.ANY]) {
  setMode(m); setRng(mulberry32(999))
  const N = 150000
  let zero = 0, total = 0
  const stars = {1:0,2:0,3:0}
  let jack = 0
  for (let i = 0; i < N; i++) {
    const g = genGrid(); const { wins, scatter } = evalGrid(g)
    total += wins.length; if (!wins.length) zero++
    for (const w of wins) if (SYMBOLS[w.sym].kind === 'unit' || w.sym === 'joker') stars[Math.min(3, w.count - 2)]++
    if (scatter.jackpot) jack++
  }
  const all = stars[1]+stars[2]+stars[3]
  console.log(m.padEnd(7), 'wins/spin', (total/N).toFixed(2), '| noWin', (zero/N*100).toFixed(1)+'%',
    '| ★', [1,2,3].map(k=>(stars[k]/all*100).toFixed(0)).join('/'), '| jackpot', (jack/N*100).toFixed(2)+'%')
}
