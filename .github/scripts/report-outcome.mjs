import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import path from 'node:path'
import {
  classifyOutcome,
  isPullRequestTarget,
  outcomeReportReason,
  shouldRunReport,
} from './lib.mjs'

const env = process.env
if (
  !shouldRunReport({
    budgetResult: env.BUDGET_RESULT,
    budgetAllowed: env.BUDGET_ALLOWED,
    opencodeResult: env.OPENCODE_RESULT,
  })
) {
  console.log('Report is not required for this run.')
  process.exit(0)
}
const classified = classifyOutcome({
  preflight: env.OPENCODE_PREFLIGHT,
  checkout: env.OPENCODE_CHECKOUT,
  node: env.OPENCODE_NODE,
  installOpencode: env.OPENCODE_INSTALL_OPENCODE,
  installSkills: env.OPENCODE_INSTALL_SKILLS,
  gitAuthor: env.OPENCODE_GIT_AUTHOR,
  agent: env.OPENCODE_AGENT,
  agentExitCode: env.OPENCODE_AGENT_EXIT_CODE,
})
const reason = outcomeReportReason({
  reason: classified === 'success' ? '' : classified,
  budgetResult: env.BUDGET_RESULT,
  opencodeResult: env.OPENCODE_RESULT,
})
const isPr = isPullRequestTarget(env.EVENT_NAME, env.ISSUE_IS_PR)
const sha = isPr
  ? execFileSync(
      'gh',
      ['pr', 'view', env.NUMBER, '--json', 'headRefOid', '--jq', '.headRefOid'],
      { encoding: 'utf8' }
    ).trim()
  : env.EVENT_SHA
const runUrl = `${env.GITHUB_SERVER_URL}/${env.GITHUB_REPOSITORY}/actions/runs/${env.GITHUB_RUN_ID}`
const body = [
  `Запуск агента завершился без ответа: \`${reason}\`.`,
  '',
  `- Причина: \`${reason}\`.`,
  `- Последний SHA: \`${sha}\`.`,
  '- Статус: нужен человек.',
  `- Логи: ${runUrl}`,
  '',
  'Автоматического повтора и исправлений нет; следующее действие выбирает человек.',
  '',
].join('\n')
const report = path.join(env.RUNNER_TEMP, 'outcome-report.md')
writeFileSync(report, body)
const commentArgs = isPr
  ? ['pr', 'comment', env.NUMBER, '--body-file', report]
  : ['issue', 'comment', env.NUMBER, '--body-file', report]
execFileSync('gh', commentArgs, { stdio: 'inherit' })
