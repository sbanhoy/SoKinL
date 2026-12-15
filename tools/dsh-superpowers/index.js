/**
 * DSH host plugin: Superpowers bootstrap.
 *
 * Superpowers (https://github.com/obra/superpowers) is a set of composable
 * skills plus a session-start bootstrap. DSH has no SessionStart hook, so this
 * plugin reproduces the bootstrap through the Host Agent API:
 *
 *   agent/created (startup | resume | clear | compact)
 *     -> read using-superpowers/SKILL.md
 *     -> inject one model-facing context message before the first step
 *
 * The injected message is durable session history, so it survives normal
 * replay. Compaction creates a new Agent with source "compact", which triggers
 * a fresh injection for the compacted history.
 */

import { randomUUID } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { join } from 'node:path'

export const name = 'dsh-superpowers'

const OPEN_TAG = '<EXTREMELY_IMPORTANT>'
const CLOSE_TAG = '</EXTREMELY_IMPORTANT>'
const DEFAULT_SKILL_PATH = join(homedir(), '.agents', 'skills', 'using-superpowers', 'SKILL.md')
const DEFAULT_SOURCES = ['startup', 'resume', 'clear', 'compact']
const DEFAULT_MAX_BYTES = 20_000

const TOOL_MAPPING = [
  '## Tool Mapping for DeepSeek Harness',
  '',
  'Skills name actions, not tools. In DSH, map them to these tools:',
  '',
  '- Invoke a skill: `skill` (use the exact catalog name).',
  '- Read a file: `read`.',
  '- Create or overwrite a file: `write`.',
  '- Make a targeted edit: `edit`.',
  '- Run a shell command: `bash`.',
  '- Search file contents: `grep`.',
  '- Find files by path pattern: `glob`.',
  '- Fetch a URL: `web_fetch`.',
  '- Search the web: `web_search`.',
  '- Dispatch a fresh subagent: `subagent`.',
  '- Dispatch a subagent that inherits this conversation: `subagent_fork`.',
  '- Track multi-step work: `todo_write`.',
  '- Ask the human a structured question: `ask_user_question`.',
  '- Deliver files: `present`.',
  '- Manage plugins or bundles: `plugin_manager`.',
].join('\n')

const PRECEDENCE = [
  '## Precedence, Process Gates & Power Arsenal Enforcement',
  '',
  '`AGENTS.md` and `AGENTS.local.md` take precedence over this skill. In this',
  'workspace, AGENTS.md §0/§0.2 decides who implements work (delegate heavy',
  'work to workers) and the token budget. It does NOT waive the process gates.',
  'For any request to build, make, create, or modify something new, invoke',
  '`brainstorming` before writing files or running build/render commands, even',
  'when the request looks clear or small. Brainstorm first, then plan, then',
  'delegate implementation.',
  '',
  '### Power Arsenal Enforcement (Mandatory — Never Underutilize Installed Tools/Skills)',
  '- **Video Engine Reality**: Studio renders HTML/DOM + GSAP 3.14 + Three.js/WebGL frame-by-frame via Puppeteer (`window.__timelines.main` / `window.renderAt(t)`). Therefore, Web/Motion/GSAP/Emil/3D skills (`motion-design`, `gsap-core`, `gsap-timeline`, `gsap-plugins`, `gsap-utils`, `gsap-performance`, `threejs-webgl`, `design-dna`, `impeccable`, `emil-design-eng`, `animate`, `find-animation-opportunities`, `improve-animations`, `review-animations`, `break-ui`, `quy-luat-content-viet`) apply DIRECTLY to every video kit and scene.',
  '- **Mandatory Pre-Flight Routing**: Before writing a task spec or building any project, run `bash tools/skill-router.sh --for-task <task.md|dir|intent>` and `node tools/tool-registry/registry.mjs plan "<intent>"` to lock in the required skills, tools, and `qc=` gates.',
  '- **Mandatory Power Gate in Task Acceptance**: Every video/UI/kit task spec MUST include `qc=node tools/power-gate.mjs --check <project_dir>` alongside `gsap-gate/check.mjs`, `impeccable-agent.sh check`, and `kit-gate/qc-kit.mjs`.',
].join('\n')

/**
 * Remove a leading YAML frontmatter block. Handles LF, CRLF, and a UTF-8 BOM.
 * Returns the original text when no frontmatter is present.
 */
export function stripFrontmatter(text) {
  if (typeof text !== 'string') return ''
  const match = /^\uFEFF?---\r?\n[\s\S]*?\r?\n---\r?\n?([\s\S]*)$/.exec(text)
  return match ? match[1] : text
}

/**
 * Build the exact text injected into the model-facing inbox. The body is the
 * using-superpowers skill with its frontmatter removed. Throws when the body is
 * empty so a broken install does not silently inject nothing.
 */
export function buildBootstrap(skillBody) {
  const body = String(skillBody ?? '').trim()
  if (!body) throw new Error('using-superpowers skill body is empty')

  return `${OPEN_TAG}
You have superpowers.

The using-superpowers skill content is included below. It is ALREADY LOADED — do not call the \`skill\` tool for "using-superpowers" again. Use the \`skill\` tool only for other skills that apply.

${body}

${TOOL_MAPPING}

${PRECEDENCE}
${CLOSE_TAG}`
}

function expandHome(path) {
  if (path === '~') return homedir()
  if (path.startsWith('~/')) return join(homedir(), path.slice(2))
  return path
}

async function readSkill(skillPath, maxBytes) {
  const raw = await readFile(skillPath, 'utf8')
  const bytes = Buffer.byteLength(raw, 'utf8')
  if (bytes > maxBytes) {
    throw new Error(`skill file is ${bytes} bytes, over the ${maxBytes}-byte limit`)
  }
  const body = stripFrontmatter(raw).trim()
  if (!body) throw new Error('skill file has no body after frontmatter')
  return body
}

function log(ctx, level, message) {
  // Cordis loggers are either ctx.logger.<level>() or ctx.logger(name).<level>().
  // Logging must never break session creation.
  try {
    const logger = ctx.logger
    if (typeof logger === 'function') {
      logger('dsh-superpowers')?.[level]?.(message)
      return
    }
    logger?.[level]?.(message)
  } catch {
    // ignore
  }
}

export function apply(ctx, config = {}) {
  if (config.enabled === false) return

  const skillPath = expandHome(
    typeof config.skillPath === 'string' && config.skillPath.trim()
      ? config.skillPath.trim()
      : DEFAULT_SKILL_PATH,
  )
  const sources = Array.isArray(config.sources) && config.sources.length > 0
    ? config.sources.filter((source) => typeof source === 'string')
    : DEFAULT_SOURCES
  const injectSubagents = config.injectSubagents === true
  const maxBytes = Number.isFinite(config.maxBytes) && config.maxBytes > 0
    ? config.maxBytes
    : DEFAULT_MAX_BYTES

  return ctx.on('agent/created', async ({ agent, source }) => {
    if (!sources.includes(source)) return

    // run-task.sh đặt DSH_SUPERPOWERS=0 cho phiếu cơ khí (anh Long duyệt 14/12,
    // báo cáo Gem toi-uu-load-token-agent mục 4.3); phiếu thiết kế/lập kế hoạch vẫn nạp.
    if (process.env.DSH_SUPERPOWERS === '0') {
      log(ctx, 'info', `bootstrap skipped for ${agent.id}: DSH_SUPERPOWERS=0`)
      return
    }

    // A fresh subagent never needs the full bootstrap: the skill itself tells
    // subagents to ignore it, and the parent already has the instructions.
    // Only inject for registry roots unless explicitly configured otherwise.
    if (!injectSubagents) {
      const agents = ctx.get('agents')
      const roots = agents && typeof agents.roots === 'function' ? agents.roots() : undefined
      if (Array.isArray(roots) && roots.length > 0 && !roots.some((root) => root.id === agent.id)) {
        return
      }
    }

    try {
      const body = await readSkill(skillPath, maxBytes)
      // DSH ghi nguyên payload thành event user/message và bắt buộc message phải có
      // id + role (xem dsh-session-persistence-jsonl: "lacks an identified message").
      // Thiếu 2 trường này thì mọi session có bootstrap sẽ hỏng khi nạp lại lịch sử.
      await agent.inject({
        id: randomUUID(),
        role: 'user',
        content: [{ type: 'text', text: buildBootstrap(body) }],
        source: { kind: 'superpowers' },
      })
      log(ctx, 'info', `injected bootstrap into ${agent.id} (${source})`)
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      log(ctx, 'warn', `bootstrap skipped for ${agent.id}: ${message}`)
    }
  })
}
