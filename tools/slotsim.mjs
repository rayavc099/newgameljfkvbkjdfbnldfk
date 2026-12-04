import { genGrid, evalGrid, setRng, mulberry32, SYMBOLS } from '../src/slot.js'
setRng(mulberry32(4242))
const N = 200000
let zero = 0, units = 0, coinPay = 0, jack = 0
const hist = {}
for (let i = 0; i < N; i++) {
  const g = genGrid()
  const { wins, pairs, scatter } = evalGrid(g)
  hist[wins.length] = (hist[wins.length] || 0) + 1
  if (!wins.length) zero++
  for (const w of wins) if (SYMBOLS[w.sym].kind === 'unit' || w.sym === 'joker') units++
  coinPay += pairs.length
  if (scatter.jackpot) jack++
}
console.log('units/spin', (units / N).toFixed(2), '| pair-lines/spin', (coinPay / N).toFixed(2),
  '| dist', Object.entries(hist).sort((a, b) => a[0] - b[0]).map(([k, v]) => k + '=' + (v / N * 100).toFixed(0) + '%').join(' '),
  '| jackpot', (jack / N * 100).toFixed(2) + '%')
