import { readFileSync, writeFileSync } from 'node:fs'
import { extractMarkedReview, stripAnsi } from './lib.mjs'

const [inputPath, outputPath, startMarker, endMarker] = process.argv.slice(2)
const logText = readFileSync(inputPath, 'utf8')
const review = extractMarkedReview(logText, startMarker, endMarker)
if (!review) {
  const lines = stripAnsi(logText).split(/\r?\n/)
  console.error('OpenCode finished without a marked review. Last output lines:')
  console.error(lines.slice(-100).join('\n'))
  process.exit(1)
}
writeFileSync(outputPath, `${review}\n`)
