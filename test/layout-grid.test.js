import assert from 'node:assert/strict'
import test from 'node:test'
import { harmonyLayout, hitLayout } from '../src/client/layout.js'
import { visualRegions } from '../src/client/visual-layout.js'

test('HarmonyOS grids handle multiple window roots, spaced bounds and boolean password flags', () => {
  const nodes = harmonyLayout([
    { bounds: '[10, 20] [100, 80]', type: 'Button', id: 'ok' },
    { attributes: { bounds: '[5,100][90,150]', password: true, text: 'secret' } },
  ], 200, 400)
  assert.equal(nodes.length, 2)
  assert.deepEqual(nodes[0].end, { x: 0.5, y: 0.2 })
  assert.equal(nodes[1].label, '')
})

test('estimated layout locates visible edges without inventing metadata or selecting blank cells', () => {
  const image = { width: 120, height: 80, data: new Uint8ClampedArray(120 * 80 * 4) }
  assert.deepEqual(visualRegions(image, 'Region'), [])
  for (let y = 10; y < 30; y++) {
    for (let x = 15; x < 90; x++) image.data[(y * 120 + x) * 4] = 255
  }
  const nodes = visualRegions(image, 'Region')
  assert.equal(nodes.length, 1)
  const region = hitLayout(nodes, { x: 0.5, y: 0.25 }, { x: 0.01, y: 0.01 })
  assert.deepEqual(region.start, { x: 15 / 120, y: 10 / 80 })
  assert.deepEqual(region.end, { x: 90 / 120, y: 30 / 80 })
  assert.equal(region.identifier, '')
  assert.equal(region.label, '')
})
