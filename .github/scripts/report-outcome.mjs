import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import path from 'node:path'
import { isPullRequestTarget, outcomeReportReason } from './lib.mjs'

const env = process.env
const reason = outcomeReportReason({
  reason: env.REASON || '',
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
