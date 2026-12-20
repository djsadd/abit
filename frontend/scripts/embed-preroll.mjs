// Копирует src/assets/preroll.svg в public/presentation.html между <!--preroll--> и <!--/preroll-->,
// чтобы презентация оставалась одним файлом, который открывается без сети.
// Запуск из frontend/: node scripts/embed-preroll.mjs
import { readFileSync, writeFileSync } from 'node:fs'

const svgPath = new URL('../src/assets/preroll.svg', import.meta.url)
const htmlPath = new URL('../public/presentation.html', import.meta.url)
const svg = readFileSync(svgPath, 'utf8').replace(/\r\n/g, '\n').trim()
const html = readFileSync(htmlPath, 'utf8')
const pattern = /<!--preroll-->[\s\S]*?<!--\/preroll-->/
if (!pattern.test(html)) throw new Error('presentation.html has no <!--preroll--><!--/preroll--> markers')
writeFileSync(htmlPath, html.replace(pattern, () => `<!--preroll-->${svg}<!--/preroll-->`))
console.log('embedded preroll.svg into presentation.html')
