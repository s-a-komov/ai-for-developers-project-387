import { appendFileSync } from 'node:fs'
import { classifyOutcome } from './lib.mjs'

const env = process.env
const reason = classifyOutcome({
  preflight: env.PREFLIGHT_OUTCOME,
  checkout: env.CHECKOUT_OUTCOME,
  node: env.NODE_OUTCOME,
  installOpencode: env.INSTALL_OPENCODE_OUTCOME,
  installSkills: env.INSTALL_SKILLS_OUTCOME,
  gitAuthor: env.GIT_AUTHOR_OUTCOME,
  agent: env.AGENT_OUTCOME,
  agentExitCode: env.AGENT_EXIT_CODE,
})
appendFileSync(env.GITHUB_OUTPUT, `reason=${reason}\n`)
console.log(`Agent outcome: ${reason}`)
