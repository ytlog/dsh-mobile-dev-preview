import assert from 'node:assert/strict'
import test from 'node:test'
import { buildMarketIndex, validateMarketIndex } from '../scripts/generate-market-index.mjs'

test('market index generator produces a valid DSH format-1 index from release tags', async () => {
  const index = await buildMarketIndex()
  validateMarketIndex(index)
  assert.equal(index.format, 1)
  assert.equal(index.plugins.length, 1)
  const [plugin] = index.plugins
  assert.equal(plugin.name, 'dsh-mobile-dev-preview')
  assert.ok(plugin.icon.startsWith('data:image/svg+xml;base64,'))
  assert.ok(plugin.versions.length >= 1)
  assert.equal(plugin.versions[0].source.type, 'git')
  assert.match(plugin.versions[0].source.commit, /^[0-9a-f]{40}$/u)
  assert.ok(plugin.versions.some(entry => entry.version === '0.1.0-alpha.5'))
})
