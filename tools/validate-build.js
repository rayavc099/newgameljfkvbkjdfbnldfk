import assert from 'node:assert/strict'
import { access, readFile, readdir } from 'node:fs/promises'
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptDir = dirname(fileURLToPath(import.meta.url))
const rootDir = resolve(scriptDir, '..')
const outputDir = join(rootDir, 'docs')
const assetsDir = join(outputDir, 'assets')
const publicDir = join(rootDir, 'public')
const sourceMainPath = join(rootDir, 'src', 'main.js')
const html = await readFile(join(outputDir, 'index.html'), 'utf8')
const sourceMain = await readFile(sourceMainPath, 'utf8')
const viteConfig = await readFile(join(rootDir, 'vite.config.js'), 'utf8')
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

function isInsideOutput(filePath) {
  const pathFromOutput = relative(outputDir, filePath)
  return pathFromOutput === '' || (pathFromOutput !== '..' && !pathFromOutput.startsWith(`..${sep}`) && !isAbsolute(pathFromOutput))
}

async function listFilesRecursively(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  const nested = await Promise.all(entries.map((entry) => {
    const fullPath = join(directory, entry.name)
    return entry.isDirectory() ? listFilesRecursively(fullPath) : [fullPath]
  }))
  return nested.flat()
}

async function validateCssUrls(source, baseDirectory, label) {
  const matches = source.matchAll(/url\(\s*(?:(['"])(.*?)\1|([^)]*?))\s*\)/gi)
  for (const match of matches) {
    const assetUrl = (match[2] ?? match[3] ?? '').trim()
    if (!assetUrl || /^(?:data:|https?:|\/\/|#)/i.test(assetUrl)) continue
    assert.ok(!assetUrl.startsWith('/'), `${label} URL must be relative for GitHub Pages: ${assetUrl}`)
    const pathPart = decodeURIComponent(assetUrl.split(/[?#]/, 1)[0])
    const filePath = resolve(baseDirectory, pathPart)
    assert.ok(isInsideOutput(filePath), `${label} URL escapes docs/: ${assetUrl}`)
    await access(filePath)
  }
}

// GitHub Pages serves this site below /<repository>/, not at the host root.
assert.match(viteConfig, /\bbase\s*:\s*['"]\.\/['"]/, 'Vite base must stay relative so the project Pages path works')
assert.match(html, /Vazirmatn Variable/, 'The built page must use the local Vazirmatn family')
assert.doesNotMatch(builtText, /(?:https?:)?\/\/fonts\.(?:googleapis|gstatic)\.com/i, 'Google Fonts must not be a runtime dependency')

const htmlBundleRefs = [...html.matchAll(/\b(?:src|href)=["']([^"']+)["']/gi)].map((match) => match[1])
assert.ok(htmlBundleRefs.length > 0, 'Built HTML must reference its CSS and JavaScript bundles')
for (const assetUrl of htmlBundleRefs) {
  assert.ok(assetUrl.startsWith('./'), `Built HTML bundle links must stay relative: ${assetUrl}`)
  const filePath = resolve(outputDir, decodeURIComponent(assetUrl.split(/[?#]/, 1)[0]))
  assert.ok(isInsideOutput(filePath), `Built HTML URL escapes docs/: ${assetUrl}`)
  await access(filePath)
}

const inlineStyles = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((match) => match[1])
for (const style of inlineStyles) await validateCssUrls(style, outputDir, 'Built inline CSS')
await validateCssUrls(css, assetsDir, 'Built CSS')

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

// All public/ files are deployed by Vite into docs/; verify the copy instead of only checking the hero assets.
const publicFiles = await listFilesRecursively(publicDir)
assert.ok(publicFiles.length > 0, 'public/ should contain deployable assets')
for (const file of publicFiles) {
  const pathInPublic = relative(publicDir, file)
  await access(join(outputDir, pathInPublic))
}

// Every model and audio file referenced by the game must exist in the Pages artifact.
const modelBlock = sourceMain.match(/const MODEL_FILES = \{([\s\S]*?)\n\}/)?.[1]
assert.ok(modelBlock, 'Could not read the MODEL_FILES table')
const modelPaths = [...modelBlock.matchAll(/:\s*['"](\.\/models\/[^'"]+\.glb)['"]/g)].map((match) => match[1])
assert.ok(modelPaths.length > 0, 'MODEL_FILES should contain model paths')
for (const assetUrl of modelPaths) await access(join(outputDir, assetUrl.slice(2)))

const propBlock = sourceMain.match(/const PROP_FILES = \[([\s\S]*?)\]/)?.[1]
assert.ok(propBlock, 'Could not read the PROP_FILES list')
const propNames = [...propBlock.matchAll(/['"]([^'"]+)['"]/g)].map((match) => match[1])
assert.ok(propNames.length > 0, 'PROP_FILES should contain arena prop names')
for (const name of propNames) await access(join(outputDir, 'models', 'dungeon', `${name}.glb`))

const sampleBlock = sourceMain.match(/const SAMPLE_FILES = \{([\s\S]*?)\n\}/)?.[1]
assert.ok(sampleBlock, 'Could not read the SAMPLE_FILES table')
const sampleFiles = [...new Set([...sampleBlock.matchAll(/:\s*['"]([^'"]+\.ogg)['"]/g)].map((match) => match[1]))]
assert.ok(sampleFiles.length > 0, 'SAMPLE_FILES should contain audio paths')
for (const file of sampleFiles) await access(join(outputDir, 'sfx', file))

const licensePath = join(outputDir, 'fonts', 'LICENSE.txt')
const license = await readFile(licensePath, 'utf8')
assert.match(license, /SIL OPEN FONT LICENSE/i, 'The redistributed font license must ship with the build')
await access(join(outputDir, '.nojekyll'))

console.log(`Build asset validation passed: relative Pages paths, ${publicFiles.length} copied public files, ${modelPaths.length} character models, ${propNames.length} arena props, ${sampleFiles.length} audio files, local Vazirmatn subsets/license, and no Google Fonts URLs.`)
