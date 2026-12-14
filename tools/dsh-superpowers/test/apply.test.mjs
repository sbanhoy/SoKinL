import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { apply } from '../index.js'

async function fixture() {
  const dir = await mkdtemp(join(tmpdir(), 'dsh-superpowers-'))
  const path = join(dir, 'SKILL.md')
  await writeFile(path, '---\nname: using-superpowers\n---\n\n# Superpowers\nUse it.\n')
  return { dir, path }
}

function fakeContext(roots) {
  let listener
  const logs = []
  const ctx = {
    on(name, fn) {
      assert.equal(name, 'agent/created')
      listener = fn
      return () => {}
    },
    get(name) {
      return name === 'agents' ? { roots: () => roots } : undefined
    },
    logger: {
      info: (message) => logs.push(['info', message]),
      warn: (message) => logs.push(['warn', message]),
    },
  }
  return { ctx, logs, fire: (payload) => listener(payload) }
}

test('injects one bootstrap context into a root agent', async () => {
  const { dir, path } = await fixture()
  try {
    const injected = []
    const root = { id: 'root-1', inject: async (payload) => injected.push(payload) }
    const { ctx, fire } = fakeContext([root])

    apply(ctx, { skillPath: path })
    await fire({ agent: root, source: 'startup' })

    assert.equal(injected.length, 1)
    // DSH persist payload nguyên văn thành user/message và validate id/role khi nạp lại.
    assert.equal(injected[0].role, 'user')
    assert.equal(typeof injected[0].id, 'string')
    assert.ok(injected[0].id.length >= 8)
    assert.equal(injected[0].source.kind, 'superpowers')
    assert.match(injected[0].content[0].text, /# Superpowers/)
    assert.match(injected[0].content[0].text, /Tool Mapping for DeepSeek Harness/)
    assert.doesNotMatch(injected[0].content[0].text, /^---$/m)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('does not inject into a child agent by default', async () => {
  const { dir, path } = await fixture()
  try {
    const injected = []
    const parent = { id: 'root-2', inject: async (payload) => injected.push(payload) }
    const child = { id: 'child-2', inject: async (payload) => injected.push(payload) }
    const { ctx, fire } = fakeContext([parent])

    apply(ctx, { skillPath: path })
    await fire({ agent: child, source: 'startup' })

    assert.equal(injected.length, 0)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('enabled:false registers no listener', async () => {
  const { dir, path } = await fixture()
  try {
    const { ctx } = fakeContext([])
    const result = apply(ctx, { enabled: false, skillPath: path })
    assert.equal(result, undefined)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('a missing skill file logs a warning and does not throw', async () => {
  const { dir } = await fixture()
  try {
    const injected = []
    const root = { id: 'root-3', inject: async (payload) => injected.push(payload) }
    const { ctx, logs, fire } = fakeContext([root])

    apply(ctx, { skillPath: join(dir, 'missing.md') })
    await fire({ agent: root, source: 'startup' })

    assert.equal(injected.length, 0)
    assert.equal(logs.length, 1)
    assert.equal(logs[0][0], 'warn')
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('DSH_SUPERPOWERS=0 skips injection (phieu co khi, anh Long duyet 14/12)', async () => {
  const { dir, path } = await fixture()
  const prev = process.env.DSH_SUPERPOWERS
  try {
    process.env.DSH_SUPERPOWERS = '0'
    const injected = []
    const root = { id: 'root-1', inject: async (payload) => injected.push(payload) }
    const { ctx, fire, logs } = fakeContext([root])
    apply(ctx, { skillPath: path })
    await fire({ agent: root, source: 'startup' })
    assert.equal(injected.length, 0)
    assert.ok(logs.some(([level, m]) => level === 'info' && m.includes('DSH_SUPERPOWERS=0')))
  } finally {
    if (prev === undefined) delete process.env.DSH_SUPERPOWERS
    else process.env.DSH_SUPERPOWERS = prev
    await rm(dir, { recursive: true, force: true })
  }
})
