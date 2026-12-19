import { mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { browserVerificationOutcome } from './lib.mjs'

const env = process.env
const { passed, result } = browserVerificationOutcome({
  expectedHead: env.EXPECTED_HEAD || '',
  actualHead: env.ACTUAL_HEAD || '',
  testExitCode: env.TEST_EXIT_CODE || '',
})
const outDir = env.ARTIFACTS_DIR || 'artifacts'
mkdirSync(outDir, { recursive: true })
const lines = [
  `pull_request=${env.PULL_REQUEST || ''}`,
  `expected_head_sha=${env.EXPECTED_HEAD || ''}`,
  `actual_git_rev_parse_head=${env.ACTUAL_HEAD || 'unknown'}`,
  `result=${result}`,
  `test_exit_code=${env.TEST_EXIT_CODE || 'missing'}`,
  'command=PLAYWRIGHT_TRACE=on mise run test:browser',
  'scenarios=e2e/*.spec.ts',
  `run_url=${env.RUN_URL || ''}`,
  `recorded_at=${new Date().toISOString()}`,
]
const content = `${lines.join('\n')}\n`
writeFileSync(path.join(outDir, 'browser-verification.txt'), content)
process.stdout.write(content)
if (!passed) process.exit(1)
