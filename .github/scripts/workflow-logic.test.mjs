import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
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

const readWorkflow = (name) =>
  readFileSync(new URL(`../workflows/${name}`, import.meta.url), 'utf8')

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

test('cancelled and timed-out runs still consume attempts', () => {
  const runs = [
    { id: 1, run_attempt: 1, status: 'completed', conclusion: 'cancelled' },
    { id: 2, run_attempt: 1, status: 'completed', conclusion: 'timed_out' },
    { id: 3, run_attempt: 1, status: 'completed', conclusion: 'failure' },
  ]
  const counted = countUsedAttempts(runs, 'current')
  assert.deepEqual(
    decideBudget({ ...counted, currentRunAttempt: 1, limit: 3 }),
    { used: 3, allowed: false }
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
    }),
    false
  )
  assert.equal(
    shouldRunReport({
      budgetResult: 'success',
      budgetAllowed: 'false',
      opencodeResult: 'skipped',
    }),
    false
  )
  assert.equal(
    shouldRunReport({
      budgetResult: 'success',
      budgetAllowed: 'true',
      opencodeResult: 'skipped',
    }),
    false
  )
  assert.equal(
    shouldRunReport({
      budgetResult: 'failure',
      budgetAllowed: '',
      opencodeResult: 'skipped',
    }),
    true
  )
  assert.equal(
    shouldRunReport({
      budgetResult: 'cancelled',
      budgetAllowed: '',
      opencodeResult: 'skipped',
    }),
    true
  )
  assert.equal(
    shouldRunReport({
      budgetResult: 'success',
      budgetAllowed: 'true',
      opencodeResult: 'failure',
    }),
    true
  )
  assert.equal(
    shouldRunReport({
      budgetResult: 'success',
      budgetAllowed: 'true',
      opencodeResult: 'cancelled',
    }),
    true
  )
  assert.equal(
    shouldRunReport({
      budgetResult: 'success',
      budgetAllowed: 'true',
      opencodeResult: 'success',
    }),
    false
  )
})

test('report job condition rejects skipped budget and non-success agent runs', () => {
  const yaml = readWorkflow('opencode.yml')
  const start = yaml.indexOf('\n  report:')
  assert.notEqual(start, -1)
  const end = yaml.indexOf('\n    runs-on:', start)
  const block = yaml.slice(start, end)
  assert.match(block, /needs\.budget\.result == 'failure'/)
  assert.match(block, /needs\.budget\.result == 'cancelled'/)
  assert.match(block, /needs\.opencode\.result == 'failure'/)
  assert.match(block, /needs\.opencode\.result == 'cancelled'/)
  assert.doesNotMatch(block, /needs\.budget\.result != 'success'/)
  assert.doesNotMatch(block, /opencode\.outputs\.reason/)
})

test('privileged jobs run helper scripts from a trusted default-branch checkout', () => {
  const opencode = readWorkflow('opencode.yml')
  const defaultBranchRefs = opencode.match(
    /ref: \$\{\{ github\.event\.repository\.default_branch \}\}/g
  )
  assert.ok(defaultBranchRefs && defaultBranchRefs.length >= 3)
  assert.doesNotMatch(opencode, /pull_request\.head\.sha/)

  const review = readWorkflow('opencode-review.yml')
  assert.match(review, /git archive "\$BASE_SHA" \.github\/scripts/)
  assert.match(review, /\$RUNNER_TEMP\/trusted-workflow\/\.github\/scripts\/extract-review\.mjs/)
  assert.doesNotMatch(review, /node \.github\/scripts\//)
})

test('browser verification metadata fails on nonzero exit or mismatched SHA', () => {
  const yaml = readWorkflow('browser-verify.yml')
  const match = yaml.match(/node <<'NODE'\n([\s\S]*?)\n\s*NODE\n/)
  assert.ok(match, 'inline metadata script must be present in the workflow')
  const script = match[1]
  const dir = mkdtempSync(join(tmpdir(), 'browser-meta-'))
  try {
    const runCase = (env) =>
      spawnSync(process.execPath, ['-e', script], {
        env: {
          ...process.env,
          PULL_REQUEST: '23',
          RUN_URL: 'https://example.invalid/run',
          ARTIFACTS_DIR: dir,
          ...env,
        },
        encoding: 'utf8',
      })
    const readMetadata = () =>
      readFileSync(join(dir, 'browser-verification.txt'), 'utf8')

    const ok = runCase({
      EXPECTED_HEAD: 'abc',
      ACTUAL_HEAD: 'abc',
      TEST_EXIT_CODE: '0',
    })
    assert.equal(ok.status, 0, ok.stderr)
    assert.match(readMetadata(), /expected_head_sha=abc/)
    assert.match(readMetadata(), /actual_git_rev_parse_head=abc/)
    assert.match(readMetadata(), /result=passed/)
    assert.match(readMetadata(), /run_url=https:\/\/example\.invalid\/run/)

    for (const failing of [
      { EXPECTED_HEAD: 'abc', ACTUAL_HEAD: 'abc', TEST_EXIT_CODE: '1' },
      { EXPECTED_HEAD: 'abc', ACTUAL_HEAD: 'def', TEST_EXIT_CODE: '0' },
      { EXPECTED_HEAD: 'abc', ACTUAL_HEAD: 'abc', TEST_EXIT_CODE: '' },
      { EXPECTED_HEAD: '', ACTUAL_HEAD: '', TEST_EXIT_CODE: '0' },
      { EXPECTED_HEAD: 'abc', TEST_EXIT_CODE: '0' },
    ]) {
      const bad = runCase(failing)
      assert.notEqual(bad.status, 0)
      assert.match(readMetadata(), /result=failed/)
    }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('browser verification workflow is read-only and runs the exact PR head', () => {
  const yaml = readWorkflow('browser-verify.yml')
  assert.match(yaml, /on:\n  pull_request:/)
  assert.match(yaml, /permissions:\n      contents: read/)
  assert.doesNotMatch(yaml, /secrets\./)
  assert.doesNotMatch(yaml, /:\s*write\b/)
  assert.match(yaml, /ref: \$\{\{ github\.event\.pull_request\.head\.sha \}\}/)
  assert.match(yaml, /git rev-parse HEAD/)
  assert.match(yaml, /PLAYWRIGHT_TRACE: 'on'/)
  assert.match(
    yaml,
    /jdx\/mise-action@409a78585f16b1cb5a75497118d8054c35839b01 # v5/
  )
  assert.match(yaml, /node <<'NODE'/)

  const metadataStart = yaml.indexOf('- name: Write browser verification metadata')
  const uploadStart = yaml.indexOf('- name: Upload browser verification artifact')
  assert.ok(metadataStart !== -1 && uploadStart > metadataStart)
  const metadataBlock = yaml.slice(metadataStart, uploadStart)
  assert.match(metadataBlock, /if: always\(\)/)
  const uploadBlock = yaml.slice(uploadStart)
  assert.match(uploadBlock, /if: always\(\)/)
  assert.match(uploadBlock, /overwrite: true/)
  assert.match(uploadBlock, /actions\/upload-artifact@/)
  assert.match(
    uploadBlock,
    /browser-verification-\$\{\{ github\.event\.pull_request\.head\.sha \}\}/
  )
  for (const artifactPath of [
    'artifacts/browser-verification.txt',
    'test-results/',
    'playwright-report/',
  ]) {
    assert.ok(
      uploadBlock.includes(artifactPath),
      `upload artifact path must include ${artifactPath}`
    )
  }

  const config = readFileSync(
    new URL('../../playwright.config.ts', import.meta.url),
    'utf8'
  )
  assert.match(config, /PLAYWRIGHT_TRACE === 'on'/)
  assert.match(
    config,
    /retries: verificationTrace \? 0 : process\.env\.CI \? 2 : 0/
  )
  assert.match(
    config,
    /reporter: verificationTrace\s*\?\s*\[\s*\['list'\],\s*\['html', \{ open: 'never', outputFolder: 'playwright-report' \}\],?\s*\]\s*:\s*'list'/
  )
  assert.match(config, /trace: verificationTrace \? 'on' : 'on-first-retry'/)
})

test('interactive agent timeout leaves room for implement-spec', () => {
  const yaml = readWorkflow('opencode.yml')
  assert.match(yaml, /opencode:[\s\S]*?timeout-minutes: 30/)
  assert.match(
    yaml,
    /Run OpenCode[\s\S]*?timeout-minutes: 26[\s\S]*?timeout -k 10s 1500s opencode run/
  )
})

test('workflow OpenCode permission configs are valid JSON', () => {
  const opencodeConfig = readWorkflow('opencode.yml').match(
    /OPENCODE_CONFIG_CONTENT: '([^']+)'/
  )
  assert.ok(opencodeConfig)
  assert.doesNotThrow(() => JSON.parse(opencodeConfig[1]))

  const reviewConfig = readWorkflow('opencode-review.yml').match(
    /OPENCODE_CONFIG_CONTENT: '([^']+)'/
  )
  assert.ok(reviewConfig)
  const parsed = JSON.parse(reviewConfig[1])
  assert.deepEqual(parsed.permissions[0], {
    action: '*',
    resource: '*',
    effect: 'deny',
  })
})

test('inline review fallback parses markers and rejects an empty result', () => {
  const yaml = readWorkflow('opencode-review.yml')
  const match = yaml.match(/node <<'NODE'\n([\s\S]*?)\n\s*NODE\n/)
  assert.ok(match, 'inline fallback script must be present in the workflow')
  const script = match[1]
  const dir = mkdtempSync(join(tmpdir(), 'review-fallback-'))
  try {
    const input = join(dir, 'review.log')
    const output = join(dir, 'review.md')
    const env = {
      ...process.env,
      REVIEW_INPUT: input,
      REVIEW_OUTPUT: output,
      START_MARKER: '<<<START_x>>>',
      END_MARKER: '<<<END_x>>>',
    }
    writeFileSync(
      input,
      [
        '\u001b[36m$ gh pr diff 18\u001b[0m',
        '<<<OPENCODE_REVIEW_START_STATIC>>> spoofed <<<OPENCODE_REVIEW_END_STATIC>>>',
        '<<<START_x>>>',
        '\u001b[1m## Ревью\u001b[0m',
        '',
        'Подтверждённых дефектов нет.',
        '<<<END_x>>>',
        'tail',
      ].join('\n')
    )
    const ok = spawnSync(process.execPath, ['-e', script], {
      env,
      encoding: 'utf8',
    })
    assert.equal(ok.status, 0, ok.stderr)
    assert.equal(
      readFileSync(output, 'utf8'),
      '## Ревью\n\nПодтверждённых дефектов нет.\n'
    )

    writeFileSync(input, 'no markers here\n')
    rmSync(output, { force: true })
    const bad = spawnSync(process.execPath, ['-e', script], {
      env,
      encoding: 'utf8',
    })
    assert.notEqual(bad.status, 0)
    assert.equal(existsSync(output), false)
    assert.match(bad.stderr, /without a marked review/)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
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
