import test from 'node:test'
import assert from 'node:assert/strict'
import { buildBootstrap, stripFrontmatter } from '../index.js'

test('stripFrontmatter removes a YAML header', () => {
  const input = '---\nname: demo\ndescription: demo skill\n---\n\n# Body\nDo it.\n'
  assert.equal(stripFrontmatter(input).trim(), '# Body\nDo it.')
})

test('stripFrontmatter handles CRLF and a BOM', () => {
  const input = '\uFEFF---\r\nname: demo\r\n---\r\nBody\r\n'
  assert.equal(stripFrontmatter(input).trim(), 'Body')
})

test('stripFrontmatter keeps text without frontmatter', () => {
  assert.equal(stripFrontmatter('# Just a body'), '# Just a body')
})

test('buildBootstrap wraps the skill and the DSH tool mapping', () => {
  const output = buildBootstrap('# Skill\n\nUse the process.')
  assert.match(output, /^<EXTREMELY_IMPORTANT>/)
  assert.match(output, /Use the process\./)
  assert.match(output, /## Tool Mapping for DeepSeek Harness/)
  assert.match(output, /subagent_fork/)
  assert.match(output, /## Precedence/)
  assert.match(output, /<\/EXTREMELY_IMPORTANT>$/)
})

test('buildBootstrap refuses an empty body', () => {
  assert.throws(() => buildBootstrap('   '), /empty/)
})
