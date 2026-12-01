import chromium from '@sparticuz/chromium'
import puppeteer from 'puppeteer-core'
const path = await chromium.executablePath()
const browser = await puppeteer.launch({
  args: [...chromium.args, '--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
  defaultViewport: { width: 430, height: 880, deviceScaleFactor: 2 }, executablePath: path, headless: 'shell'
})
const page = await browser.newPage()
page.on('pageerror', e => console.log('ERR', e.message))
await page.goto('http://127.0.0.1:5173/', { waitUntil: 'domcontentloaded' })
await new Promise(r => setTimeout(r, 1400))
await page.click('#playBtn')
await new Promise(r => setTimeout(r, 900))
await page.evaluate(() => {
  const G = window.__G
  G.bench = ['sword', 'archer', 'mage', 'shield', 'bomber']
})
await page.evaluate(() => { window.__game.selectBench(0); window.__game.placeAt(0, 1) })
await page.evaluate(() => { window.__game.selectBench(0); window.__game.placeAt(2, 1) })
await page.evaluate(() => { window.__game.selectBench(0); window.__game.placeAt(0, 2) })
await page.evaluate(() => { window.__game.selectBench(0); window.__game.placeAt(2, 2) })
await new Promise(r => setTimeout(r, 900))
await page.screenshot({ path: 'shot-beauty.png' })
await page.screenshot({ path: 'shot-full.png', clip: { x: 0, y: 300, width: 430, height: 330 } })
console.log('ok')
await browser.close()
