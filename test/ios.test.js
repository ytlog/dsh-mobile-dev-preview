import { iosInstallFailure } from '../src/setup.js'
import assert from 'node:assert/strict'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { markBackgroundSimulators } from '../src/simulator.js'
import { defaultT, displayDeviceName } from '../src/client/locales.js'
import { connectedPhones, iphoneDevices, mergePhones, startIphone, xcodePhones } from '../src/ios.js'

test('Xcode excludes simulators, Macs and unavailable phones and enriches USB results', () => {
  const phone = { simulator: false, available: true, platform: 'com.apple.platform.iphoneos',
    identifier: 'AB-CD', name: 'Test', operatingSystemVersion: '27.2 (build)', interface: 'usb' }
  const entries = xcodePhones([phone, { ...phone, interface: 'network' }, { ...phone, simulator: true }, { ...phone, available: false },
    { ...phone, platform: 'com.apple.platform.macosx' }])
  assert.equal(entries.length, 1)
  assert.deepEqual(mergePhones([['abcd'], entries, ['AB-CD']]), [
    { serial: 'abcd', id: 'ios:abcd', name: 'Test', platform: 'ios', state: 'device', version: '27.2', usb: true },
  ])
})

test('failed lockdown metadata still lists USB serials and older iOS can use DVT screenshots',
  { skip: process.platform === 'win32' }, async t => {
    const toolsDir = await mkdtemp(join(tmpdir(), 'mdp-ios-'))
    t.after(() => rm(toolsDir, { recursive: true, force: true }))
    const pymobiledevice3Path = join(toolsDir, 'pmd')
    await writeFile(pymobiledevice3Path, `#!${process.execPath}
const args = process.argv.slice(2)
if (args.join(' ') === 'usbmux list --usb --simple') console.log('["test-usb"]')
else if (args.slice(0, 4).join(' ') === 'developer dvt screenshot --udid') {
  if (args[4] !== 'test-usb') process.exit(1)
  require('node:fs').writeFileSync(args[5], 'picture')
} else process.exit(1)
`, { mode: 0o700 })
    const config = { toolsDir, pymobiledevice3Path }
    const device = (await iphoneDevices(config)).find(item => item.serial === 'test-usb')
    assert.equal(device.usb, true)
    const session = await startIphone({ ...device, version: '26.1' }, config)
    assert.equal(session.mode, 'iphone-refresh')
    assert.equal((await session.screenshot()).toString(), 'picture')
  })

test('CoreDevice opens the selected phone and delivers authenticated touch and video requests',
  { skip: process.platform === 'win32' }, async t => {
    const toolsDir = await mkdtemp(join(tmpdir(), 'mdp-coredevice-'))
    t.after(() => rm(toolsDir, { recursive: true, force: true }))
    const pymobiledevice3Path = join(toolsDir, 'pmd')
    await writeFile(pymobiledevice3Path, `#!${process.execPath}
const args = process.argv.slice(2)
const option = name => args[args.indexOf(name) + 1]
if (args.slice(0, 4).join(' ') !== 'developer core-device display serve-web' ||
    option('--udid') !== 'phone-27' || option('--bind') !== '127.0.0.1') process.exit(1)
let touch
require('node:http').createServer(async (req, res) => {
  if (req.headers.authorization !== 'Basic ' + Buffer.from('dsh:' + option('--password')).toString('base64')) {
    res.writeHead(401).end()
    return
  }
  if (req.url === '/touch') {
    let body = ''
    for await (const chunk of req) body += chunk
    touch = JSON.parse(body)
  }
  res.end(req.url === '/stream.bin' ? JSON.stringify(touch) : 'ok')
}).listen(Number(option('--http-port')), option('--bind'))
`, { mode: 0o700 })
    const session = await startIphone({ serial: 'phone-27', version: '27.2' },
      { toolsDir, pymobiledevice3Path }, new AbortController().signal)
    try {
      assert.equal(session.mode, 'coredevice')
      await session.input({ kind: 'pointer', phase: 'down', x: 0.5, y: 1 })
      assert.deepEqual(await (await session.request('/stream.bin')).json(), { type: 'contact', x: 32768, y: 65535 })
    } finally {
      await session.close()
    }
  })

test('iPhone setup classifies failures by stage without exposing credentials or local paths', () => {
  for (const [stage, stderr, expected] of [
    ['venv', 'venv failed', /创建/],
    ['dependencies', 'Failed to download: invalid peer certificate: UnknownIssuer', /证书/],
    ['dependencies', 'Failed to fetch https://user:secret@example.org/', /pypi.org/],
    ['dependencies', 'No solution found when resolving dependencies', /不兼容/],
    ['dependencies', 'No space left on device', /空间/],
    ['dependencies', 'Permission denied /private/tools', /写入权限/],
    ['verify', 'unexpected version', /版本验证/],
  ]) {
    const message = iosInstallFailure({ stderr }, stage)
    assert.match(message, expected)
    assert.doesNotMatch(message, /secret|private/)
  }
  assert.match(iosInstallFailure({ killed: true }, 'dependencies'), /超时/)
  assert.match(iosInstallFailure({ killed: true }, 'verify'), /版本验证/)
})

test('iOS 18.6 continuously delivers frames and enables input only for available services',
  { skip: process.platform === 'win32', timeout: 15000 }, async t => {
    const { fileURLToPath } = await import('node:url')
    const { ByteReader } = await import('../src/packets.js')
    const toolsDir = await mkdtemp(join(tmpdir(), 'mdp-bridge-'))
    t.after(() => rm(toolsDir, { recursive: true, force: true }))
    const pythonPath = join(toolsDir, 'python')
    const fixture = fileURLToPath(new URL('./ios-preview-fixture.py', import.meta.url))
    await writeFile(pythonPath, `#!/bin/sh
shift 2
exec python3 -I -B "${fixture}" "$@"
`, { mode: 0o700 })
    for (const serial of ['hid', 'wda', 'idle', 'view']) {
      const session = await startIphone({ serial, version: '18.6' }, { toolsDir, pythonPath }, t.signal)
      try {
        assert.equal(session.mode, 'iphone-stream')
        const reader = new ByteReader(session.video)
        for (let i = 0; i < 2; i++) {
          assert.equal(Buffer.from(await reader.read(4)).readUInt32BE(), 4)
          assert.equal(Buffer.from(await reader.read(4)).toString('hex'), '89504e47')
        }
        if (serial === 'view') assert.equal(session.input, undefined)
        else {
          await session.input({ kind: 'pointer', phase: 'down', x: 0.25, y: 0.5 })
          await session.input({ kind: 'pointer', phase: 'up', x: 0.5, y: 0.75 })
          if (serial === 'wda' || serial === 'idle') {
            const capture = await session.layout(t.signal)
            assert.equal(capture.format, 'wda')
            assert.match(capture.xml, /XCUIElementTypeApplication/)
            assert.equal(capture.picture, 'iVBORw==')
          }
        }
      } finally {
        await session.close()
        await session.ended
      }
    }
  })

test('a successful empty USB scan overrides stale Xcode and go-ios entries', () => {
  const cached = [{ Identifier: 'AB-CD', DeviceName: 'iPhone 18', ConnectionType: 'USB' }]
  assert.deepEqual(connectedPhones([], cached, ['abcd']), [])
  assert.deepEqual(connectedPhones(undefined, [], ['abcd']), [])
  assert.equal(connectedPhones(undefined, cached)[0].serial, 'AB-CD')
  assert.equal(connectedPhones(undefined, undefined, ['abcd'])[0].serial, 'abcd')
  const current = connectedPhones(['abcd'], [...cached, 'obsolete'])
  assert.equal(current.length, 1)
  assert.equal(current[0].name, 'iPhone 18')
})

test('booted simulators remain selectable when their windows close', () => {
  const devices = ['One', 'Two'].map(name => ({ name: name + ' 模拟器', simulator: true, state: 'device' }))
  const closed = markBackgroundSimulators(devices, [])
  assert.ok(closed.every(device => device.background && device.state === 'device'))
  assert.equal(displayDeviceName(closed[0], defaultT), 'One 模拟器（后台运行）')
  const mixed = markBackgroundSimulators(devices, ['One (18.6)'])
  assert.equal(mixed[0].background, undefined)
  assert.equal(mixed[1].background, true)
  assert.deepEqual(markBackgroundSimulators(devices, [null]), devices)
  assert.deepEqual(markBackgroundSimulators(devices, undefined), devices)
})
