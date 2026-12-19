export function isPullRequestTarget(eventName, issueIsPr) {
  return (
    eventName === 'pull_request_review_comment' ||
    issueIsPr === true ||
    issueIsPr === 'true'
  )
}

export function countUsedAttempts(runs, currentRunId) {
  let used = 0
  let seenCurrent = false
  for (const run of runs) {
    const attempt = Number(run.run_attempt ?? run.runAttempt ?? 1)
    if (String(run.id) === String(currentRunId)) {
      seenCurrent = true
      used += attempt - 1
    } else {
      used += attempt
    }
  }
  return { used, seenCurrent }
}

export function decideBudget({
  used,
  seenCurrent,
  currentRunAttempt,
  limit,
}) {
  const attempt = Number(currentRunAttempt || 1)
  const total = used + (seenCurrent ? 0 : attempt - 1)
  return { used: total, allowed: total < Number(limit) }
}

export function classifyOutcome({
  preflight,
  checkout,
  node,
  installOpencode,
  installSkills,
  gitAuthor,
  agent,
  agentExitCode,
}) {
  const code = String(agentExitCode ?? '')
  if (code === '124' || code === '137') return 'timeout'
  if (agent === 'failure' && code === '') return 'timeout'
  const setup = [
    preflight,
    checkout,
    node,
    installOpencode,
    installSkills,
    gitAuthor,
  ]
  if (setup.some((outcome) => outcome !== 'success')) return 'infra'
  if (agent !== 'success') return 'agent_failed'
  return 'success'
}

export function outcomeReportReason({ reason, budgetResult, opencodeResult }) {
  if (reason) return reason
  if (budgetResult !== 'success') return 'infra'
  if (opencodeResult === 'cancelled') return 'agent_failed'
  return 'infra'
}

export function shouldRunReport({ budgetResult, budgetAllowed, opencodeResult }) {
  if (budgetResult === 'failure' || budgetResult === 'cancelled') return true
  if (budgetResult !== 'success' || budgetAllowed !== 'true') return false
  return opencodeResult === 'failure' || opencodeResult === 'cancelled'
}

export function browserVerificationOutcome({
  expectedHead,
  actualHead,
  testExitCode,
}) {
  const passed =
    String(testExitCode ?? '') === '0' &&
    Boolean(expectedHead) &&
    actualHead === expectedHead
  return { passed, result: passed ? 'passed' : 'failed' }
}

export function stripAnsi(text) {
  const pattern = new RegExp(`${String.fromCharCode(27)}\\[[0-9;]*[mK]`, 'g')
  return String(text).replace(pattern, '')
}

export function extractMarkedReview(logText, startMarker, endMarker) {
  const clean = stripAnsi(logText)
  const lines = clean.split(/\r?\n/)
  let capture = false
  const out = []
  for (const line of lines) {
    const startAt = line.indexOf(startMarker)
    if (startAt !== -1) {
      capture = true
      const rest = line.slice(startAt + startMarker.length)
      if (rest.length > 0) out.push(rest)
      continue
    }
    const endAt = line.indexOf(endMarker)
    if (endAt !== -1) {
      capture = false
      const before = line.slice(0, endAt)
      if (before.length > 0) out.push(before)
      continue
    }
    if (capture) out.push(line)
  }
  return out.join('\n').trim()
}
