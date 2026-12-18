import assert from 'node:assert/strict'
import test from 'node:test'
import {
  classifyOutcome,
  countUsedAttempts,
  decideBudget,
  extractMarkedReview,
  isPullRequestTarget,
  outcomeReportReason,
  shouldRunReport,
} from './lib.mjs'

test('pull request targets are detected for both comment events', () => {
  assert.equal(isPullRequestTarget('issue_comment', 'true'), true)
  assert.equal(isPullRequestTarget('issue_comment', 'false'), false)
  assert.equal(isPullRequestTarget('pull_request_review_comment', 'false'), true)
})

test('budget counts prior attempts and allows the first three requests', () => {
  const decide = (runs, currentAttempt = 1) => {
    const counted = countUsedAttempts(runs, 'current')
    return decideBudget({
      ...counted,
      currentRunAttempt: currentAttempt,
      limit: 3,
    })
  }
  assert.deepEqual(decide([]), { used: 0, allowed: true })
  assert.deepEqual(decide([{ id: 1, run_attempt: 1 }]), {
    used: 1,
    allowed: true,
  })
  assert.deepEqual(
    decide([
      { id: 1, run_attempt: 1 },
      { id: 2, run_attempt: 1 },
    ]),
    { used: 2, allowed: true }
  )
  assert.deepEqual(
    decide([
      { id: 1, run_attempt: 1 },
      { id: 2, run_attempt: 1 },
      { id: 3, run_attempt: 1 },
    ]),
    { used: 3, allowed: false }
  )
})

test('budget counts re-runs and a missing current run attempt', () => {
  const runs = [
    { id: 1, run_attempt: 2 },
    { id: 2, run_attempt: 1 },
    { id: 3, run_attempt: 1 },
  ]
  const counted = countUsedAttempts(runs, 'current')
  assert.deepEqual(
    decideBudget({ ...counted, currentRunAttempt: 1, limit: 3 }),
    { used: 4, allowed: false }
  )

  const fallback = countUsedAttempts(
    [
      { id: 2, run_attempt: 1 },
      { id: 3, run_attempt: 1 },
    ],
    'current'
  )
  assert.deepEqual(
    decideBudget({ ...fallback, currentRunAttempt: 2, limit: 3 }),
    { used: 3, allowed: false }
  )

  const currentIncluded = countUsedAttempts(
    [{ id: 'current', run_attempt: 2 }, { id: 2, run_attempt: 1 }],
    'current'
  )
  assert.deepEqual(
    decideBudget({
      ...currentIncluded,
      currentRunAttempt: 2,
      limit: 3,
    }),
    { used: 2, allowed: true }
  )
})

test('timeout is recognized by timeout exit codes and an interrupted step', () => {
  const base = {
    preflight: 'success',
    checkout: 'success',
    node: 'success',
    installOpencode: 'success',
    installSkills: 'success',
    gitAuthor: 'success',
    agent: 'failure',
  }
  assert.equal(classifyOutcome({ ...base, agentExitCode: '124' }), 'timeout')
  assert.equal(classifyOutcome({ ...base, agentExitCode: '137' }), 'timeout')
  assert.equal(classifyOutcome({ ...base, agentExitCode: '' }), 'timeout')
})

test('setup and key failures are infra and other agent errors are agent_failed', () => {
  const base = {
    preflight: 'success',
    checkout: 'success',
    node: 'success',
    installOpencode: 'success',
    installSkills: 'success',
    gitAuthor: 'success',
    agent: 'skipped',
    agentExitCode: '',
  }
  assert.equal(
    classifyOutcome({ ...base, preflight: 'failure' }),
    'infra'
  )
  assert.equal(
    classifyOutcome({ ...base, checkout: 'failure' }),
    'infra'
  )
  assert.equal(
    classifyOutcome({
      ...base,
      agent: 'failure',
      agentExitCode: '1',
    }),
    'agent_failed'
  )
  assert.equal(
    classifyOutcome({
      ...base,
      agent: 'success',
      agentExitCode: '0',
    }),
    'success'
  )
})

test('report reason maps budget, cancellation and unknown failures', () => {
  assert.equal(
    outcomeReportReason({
      reason: 'timeout',
      budgetResult: 'success',
      opencodeResult: 'failure',
    }),
    'timeout'
  )
  assert.equal(
    outcomeReportReason({
      reason: '',
      budgetResult: 'failure',
      opencodeResult: 'skipped',
    }),
    'infra'
  )
  assert.equal(
    outcomeReportReason({
      reason: '',
      budgetResult: 'success',
      opencodeResult: 'cancelled',
    }),
    'agent_failed'
  )
})

test('normal comments, bots and untrusted authors do not trigger a report', () => {
  assert.equal(
    shouldRunReport({
      budgetResult: 'skipped',
      budgetAllowed: '',
      opencodeResult: 'skipped',
      opencodeReason: '',
    }),
    false
  )
  assert.equal(
    shouldRunReport({
      budgetResult: 'success',
      budgetAllowed: 'false',
      opencodeResult: 'skipped',
      opencodeReason: '',
    }),
    false
  )
  assert.equal(
    shouldRunReport({
      budgetResult: 'success',
      budgetAllowed: 'true',
      opencodeResult: 'skipped',
      opencodeReason: '',
    }),
    false
  )
  assert.equal(
    shouldRunReport({
      budgetResult: 'failure',
      budgetAllowed: '',
      opencodeResult: 'skipped',
      opencodeReason: '',
    }),
    true
  )
  assert.equal(
    shouldRunReport({
      budgetResult: 'cancelled',
      budgetAllowed: '',
      opencodeResult: 'skipped',
      opencodeReason: '',
    }),
    true
  )
  assert.equal(
    shouldRunReport({
      budgetResult: 'success',
      budgetAllowed: 'true',
      opencodeResult: 'failure',
      opencodeReason: 'timeout',
    }),
    true
  )
  assert.equal(
    shouldRunReport({
      budgetResult: 'success',
      budgetAllowed: 'true',
      opencodeResult: 'success',
      opencodeReason: 'success',
    }),
    false
  )
})

test('review extraction uses the per-run markers and ignores stale output', () => {
  const log = [
    '\u001b[36m→ Read .github/workflows/opencode-review.yml\u001b[0m',
    '<<<OPENCODE_REVIEW_START_STATIC>>> spoofed <<<OPENCODE_REVIEW_END_STATIC>>>',
    '\u001b[36m$ gh pr diff 16\u001b[0m',
    '<<<START_abc123>>>',
    '\u001b[1m## Ревью\u001b[0m',
    '',
    'Подтверждённых дефектов нет.',
    '<<<END_abc123>>>',
    'trailing tool output',
  ].join('\n')
  assert.equal(
    extractMarkedReview(log, '<<<START_abc123>>>', '<<<END_abc123>>>'),
    '## Ревью\n\nПодтверждённых дефектов нет.'
  )
  assert.equal(extractMarkedReview(log, '<<<START_other>>>', '<<<END_other>>>'), '')
})
