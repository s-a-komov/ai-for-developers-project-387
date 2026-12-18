import { execFileSync } from 'node:child_process'
import { appendFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import {
  countUsedAttempts,
  decideBudget,
  isPullRequestTarget,
} from './lib.mjs'

const env = process.env
const output = env.GITHUB_OUTPUT
const isPr = isPullRequestTarget(env.EVENT_NAME, env.ISSUE_IS_PR)

if (!isPr) {
  appendFileSync(output, 'allowed=true\n')
  console.log('Not a pull request: PR run limit does not apply.')
  process.exit(0)
}

const number = env.NUMBER
const runTitle = env.RUN_TITLE
const jq = `.workflow_runs[] | select(.display_title == ${JSON.stringify(runTitle)}) | [.id, .run_attempt] | @tsv`
const raw = execFileSync(
  'gh',
  [
    'api',
    '--paginate',
    `repos/${env.GITHUB_REPOSITORY}/actions/workflows/opencode.yml/runs?per_page=100`,
    '--jq',
    jq,
  ],
  { encoding: 'utf8' }
)
const runs = raw
  .split(/\r?\n/)
  .filter(Boolean)
  .map((line) => {
    const [id, attempt] = line.split('\t')
    return { id, run_attempt: Number(attempt) }
  })

const counted = countUsedAttempts(runs, env.CURRENT_RUN_ID)
const decision = decideBudget({
  ...counted,
  currentRunAttempt: env.CURRENT_RUN_ATTEMPT,
  limit: env.PR_AGENT_LIMIT,
})
console.log(
  `PR #${number}: used=${decision.used} limit=${env.PR_AGENT_LIMIT} current_run_attempt=${env.CURRENT_RUN_ATTEMPT}`
)
if (decision.allowed) {
  appendFileSync(output, 'allowed=true\n')
  process.exit(0)
}

appendFileSync(output, 'allowed=false\n')
const sha = execFileSync(
  'gh',
  ['pr', 'view', number, '--json', 'headRefOid', '--jq', '.headRefOid'],
  { encoding: 'utf8' }
).trim()
const runUrl = `${env.GITHUB_SERVER_URL}/${env.GITHUB_REPOSITORY}/actions/runs/${env.GITHUB_RUN_ID}`
const body = [
  'Лимит запусков агента на этот PR исчерпан: `limit_exhausted`.',
  '',
  `- Причина: \`limit_exhausted\` (использовано ${decision.used} из ${env.PR_AGENT_LIMIT} попыток).`,
  `- Последний SHA: \`${sha}\`.`,
  '- Статус: нужен человек.',
  `- Логи: ${runUrl}`,
  '',
  'Новая команда `/oc` не вызывала модель. Следующее действие выбирает человек.',
  '',
].join('\n')
const report = path.join(env.RUNNER_TEMP, 'limit-report.md')
writeFileSync(report, body)
execFileSync(
  'gh',
  ['pr', 'comment', number, '--body-file', report],
  { stdio: 'inherit' }
)
