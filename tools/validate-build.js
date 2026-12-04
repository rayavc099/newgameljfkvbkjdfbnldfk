import assert from 'node:assert/strict'
import { access, readFile, readdir } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const outputDir = fileURLToPath(new URL('../docs/', import.meta.url))
const assetsDir = join(outputDir, 'assets')
const html = await readFile(join(outputDir, 'index.html'), 'utf8')
const assetFiles = await readdir(assetsDir)
const cssFiles = assetFiles.filter((file) => file.endsWith('.css'))
const jsFiles = assetFiles.filter((file) => file.endsWith('.js'))
assert.ok(cssFiles.length > 0, 'Vite CSS output is missing')
assert.ok(jsFiles.length > 0, 'Vite JavaScript output is missing')
const cssParts = await Promise.all(cssFiles.map((file) => readFile(join(assetsDir, file), 'utf8')))
const jsParts = await Promise.all(jsFiles.map((file) => readFile(join(assetsDir, file), 'utf8')))
const css = cssParts.join('\n')
const js = jsParts.join('\n')
const builtText = `${html}\n${css}\n${js}`

assert.match(html, /Vazirmatn Variable/, 'The built page must use the local Vazirmatn family')
assert.doesNotMatch(builtText, /(?:https?:)?\/\/fonts\.(?:googleapis|gstatic)\.com/i, 'Google Fonts must not be a runtime dependency')
assert.doesNotMatch(html, /(?:src|href)=["']\/(?:ui|assets)\//i, 'Built HTML bundle links must remain relative for base: ./')
assert.doesNotMatch(builtText, /url\(\s*["']?\/(?:ui|assets)\//i, 'Built CSS asset URLs must remain relative for base: ./')

const fontPrefixes = [
  'vazirmatn-arabic-wght-normal-',
  'vazirmatn-latin-wght-normal-',
  'vazirmatn-latin-ext-wght-normal-'
]
const fontFiles = assetFiles.filter((file) => file.endsWith('.woff2'))
for (const prefix of fontPrefixes) {
  const file = fontFiles.find((candidate) => candidate.startsWith(prefix))
  assert.ok(file, `Missing WOFF2 subset: ${prefix}`)
  assert.ok(css.includes(`url(./${file})`), `Font CSS must reference ${file} relatively`)
}

const uiFiles = [
  'panel_gold.png', 'btn_gold.png', 'btn_purple.png', 'btn_red.png',
  'panel_purple.png', 'panel_cab.png', 'btn_teal.png'
]
for (const file of uiFiles) {
  await access(join(outputDir, 'ui', file))
  assert.ok(html.includes(`url(ui/${file})`), `Built CSS must reference ui/${file} relatively`)
}

const licensePath = join(outputDir, 'fonts', 'LICENSE.txt')
const license = await readFile(licensePath, 'utf8')
assert.match(license, /SIL OPEN FONT LICENSE/i, 'The redistributed font license must ship with the build')
await access(join(outputDir, '.nojekyll'))

console.log('Build asset validation passed: local Vazirmatn subsets/license, relative UI URLs, and no Google Fonts URLs.')
