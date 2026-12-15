import assert from 'node:assert/strict'
import test from 'node:test'
import { previewGrace } from '../src/client/preview-grace.js'

test('quick iOS tab switches reuse the stream without extending a single absence', t => {
  const clock = t.mock.timers
  clock.enable({ apis: ['setTimeout', 'Date'] })
  let releases = 0
  const grace = previewGrace(() => releases++)
  grace.hide()
  clock.tick(9000)
  grace.show()
  clock.tick(2000)
  assert.equal(releases, 0)
  grace.hide()
  clock.tick(5000)
  grace.hide()
  clock.tick(5000)
  assert.equal(releases, 1)
  grace.hide()
  clock.setTime(Date.now() + 11000)
  grace.show()
  assert.equal(releases, 2)
  grace.hide()
  grace.cancel()
  clock.tick(12000)
  assert.equal(releases, 2)
})
