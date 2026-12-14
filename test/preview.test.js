import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { createServer as createTcpServer } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Readable } from 'node:stream'
import test from 'node:test'
import { deflateRawSync } from 'node:zlib'
import { androidInputPacket } from '../src/android.js'
import { avcCodec } from '../src/client/video.js'
import { createDraftAnnotations } from '../src/client/draft-annotations.js'
import { drawAnnotationOverlay, drawLayoutGrid, notePosition, pointOnFrame, unrotate } from '../src/client/geometry.js'
import { hidUsage, inputQueue } from '../src/client/input.js'
import { harmonyLayout, hitLayout, iosSimulatorLayout, parentElement, similarPixels } from '../src/client/layout.js'
import { createTranslator, displayDeviceName, displayFileRoot, en, localizeMessage, zh } from '../src/client/locales.js'
import { androidButtons, harmonyButtons, iphoneButtons, shortcutKey, simulatorButtons } from '../src/device-commands.js'
import { filePath } from '../src/device-files.js'
import {
  extractZipEntry, findJpegEnd, framePacket, harmonyGestureInput, harmonyInputCommand, harmonyRpcInput, harmonyStreamScale,
  packUitestRpc, parseHarmonyProbe, parseHdcHelp, parseHdcTargets, parseHdcVersion, selectHarmonyAgentEntry,
} from '../src/harmony.js'
import { createMobileHost, validateInput } from '../src/host.js'
import { ByteReader, coreDevicePackets, imageStreamPackets, hevcConfigurationAnnexB, hevcSampleAnnexB } from '../src/packets.js'
import { startWda, wdaTargets } from '../src/wda.js'
import { bootedIosSimulators, parseAxeDisplays, parseAxeVersion, simulatorInputArgs, startSimulator } from '../src/simulator.js'
import { setupAssets } from '../src/setup-assets.js'

test('video packets survive fragmented lengths and payloads', async () => {
  const stream = (async function* () {
    yield Buffer.from([0, 0])
    yield Buffer.from([0, 3, 2, 9])
    yield Buffer.from([8, 0, 0, 0, 2, 4, 0])
  })()
  const packets = []
  for await (const packet of coreDevicePackets(new ByteReader(stream))) {
    packets.push([packet.type, ...packet.data])
  }
  assert.deepEqual(packets, [[2, 9, 8], [4, 0]])
})

test('device inventory exposes only booted, available iOS simulators', () => {
  const udid = '00000000-0000-4000-8000-000000000001'
  const device = { name: 'Demo iPhone', udid, state: 'Booted', isAvailable: true }
  assert.deepEqual(bootedIosSimulators({ devices: {
    'com.apple.CoreSimulator.SimRuntime.iOS-27-2': [
      device, { ...device, state: 'Shutdown' }, { ...device, isAvailable: false }, { ...device, udid: 'booted' },
    ],
    'com.apple.CoreSimulator.SimRuntime.watchOS-27-2': [device],
  } }), [{
    id: 'ios-simulator:' + udid, serial: udid, name: 'Demo iPhone 模拟器',
    version: '27.2', platform: 'ios', simulator: true, state: 'device',
  }])
})

test('HEVC fallback preserves parameter sets and all NAL units', () => {
  const configuration = new Uint8Array(30)
  configuration[21] = 3
  configuration[22] = 1
  configuration.set([32, 0, 1, 0, 2, 7, 8], 23)
  const { sets, lengthBytes } = hevcConfigurationAnnexB(configuration)
  assert.deepEqual([...Buffer.concat(sets)], [0, 0, 0, 1, 7, 8])
  const sample = Buffer.from([0, 0, 0, 2, 9, 10, 0, 0, 0, 1, 11])
  assert.deepEqual([...Buffer.concat([...hevcSampleAnnexB(sample, lengthBytes)])],
    [0, 0, 0, 1, 9, 10, 0, 0, 0, 1, 11])
})

test('AVC codec is derived from screencast SPS, including a 4-byte start code', () => {
  assert.equal(avcCodec(Uint8Array.of(0, 0, 0, 1, 0x67, 0x64, 0x00, 0x28)), 'avc1.640028')
})

test('touches outside the video are rejected and rotation is reversed', () => {
  const rect = { left: 10, top: 0, width: 400, height: 400 }
  assert.equal(pointOnFrame(100, 200, rect, 100, 200), null)
  assert.deepEqual(pointOnFrame(210, 200, rect, 100, 200), { x: 0.5, y: 0.5 })
  assert.deepEqual(unrotate({ x: 0.25, y: 0.8 }, 90), { x: 0.8, y: 0.75 })
})

test('annotation popup stays inside its preview and flips above a low selection', () => {
  const bounds = { left: 250, top: 100, width: 300, height: 400 }
  const frame = { left: 290, top: 120, width: 220, height: 350 }
  const form = { width: 200, height: 110 }
  const upper = { start: { x: 0.05, y: 0.13 }, end: { x: 0.12, y: 0.2 } }
  const lower = { start: { x: 0.88, y: 0.9 }, end: { x: 0.95, y: 0.96 } }
  assert.deepEqual(notePosition(frame, bounds, upper, form), { left: 8, top: 98 })
  assert.deepEqual(notePosition(frame, bounds, lower, form), { left: 92, top: 217 })
})

test('layout snapping prefers closer then smaller elements and exposes their distinct parent', () => {
  const container = { start: { x: 0.15, y: 0.15 }, end: { x: 0.8, y: 0.8 }, area: 0.4225, depth: 1 }
  const wrapper = { start: { x: 0.25, y: 0.4 }, end: { x: 0.5, y: 0.49 },
    area: 0.0225, parent: container, depth: 2 }
  const button = { ...wrapper, parent: wrapper, depth: 3 }
  const nodes = [container, wrapper, button]
  const radius = { x: 0.02, y: 0.015 }
  assert.equal(hitLayout(nodes, { x: 0.41, y: 0.44 }, radius), button)
  assert.equal(parentElement(button), container)
  assert.equal(hitLayout(nodes, { x: 0.41, y: 0.5 }, radius), container)
  assert.equal(hitLayout([button], { x: 0.41, y: 0.5 }, radius), button)
  assert.equal(hitLayout(nodes, { x: 0.02, y: 0.1 }, radius), null)
})

test('layout and selection overlays draw outlines without filling the phone pixels', () => {
  const operations = []
  const context = Object.fromEntries(['clearRect', 'save', 'restore', 'beginPath', 'rect', 'stroke', 'strokeRect']
    .map(method => [method, (...args) => operations.push([method, ...args])]))
  const canvas = { getContext: () => context }
  const frame = { width: 100, height: 200 }
  const node = { start: { x: 0.1, y: 0.2 }, end: { x: 0.5, y: 0.6 } }
  drawLayoutGrid(canvas, frame, [node, node], '#4789ff')
  assert.equal(operations.filter(([method]) => method === 'rect').length, 2)
  assert.equal(operations.filter(([method]) => method === 'stroke').length, 1)
  operations.length = 0
  drawAnnotationOverlay(canvas, frame, [], { highlight: node })
  assert.deepEqual(operations.map(([method]) => method),
    ['clearRect', 'save', 'strokeRect', 'strokeRect', 'restore'])
})

test('draft annotation sync retires a complete pair and leaves unrelated draft content alone', () => {
  const released = []
  const removed = []
  const annotations = createDraftAnnotations({
    releaseDraftAttachments: attachments => released.push(...attachments.map(({ id }) => id)),
  })
  const input = { draftRev: 1, draft: 'typed text', attachmentIds: ['other'], phase: 'plain' }
  const sources = new Map()
  const card = { isConnected: true, closest: () => null, querySelectorAll: () => sources.values() }
  const actions = {
    removeAttachment(id) { input.attachmentIds = input.attachmentIds.filter(existing => existing !== id) },
  }
  const unbind = annotations.bind('session', { card, actions, input: () => input })
  const links = [1, 2, 3].map(number => {
    const id = 'image-' + number
    const quoteText = '> note ' + number
    const summaryText = 'note with ' + id
    const button = { click() {
      input.draft = input.draft.replace('\n' + quoteText, '')
      sources.delete(id)
      input.draftRev++
    } }
    sources.set(id, {
      children: [{ textContent: summaryText }],
      closest: () => ({ querySelector: () => button }),
    })
    annotations.track('session', { attachments: [{ id }], draftRev: 2, quoteText, summaryText },
      () => removed.push(id))
    return { id, quoteText, button }
  })
  annotations.reconcile('session')
  assert.deepEqual(removed, [])

  input.draftRev = 2
  input.draft += '\n' + links.map(link => link.quoteText).join('\n')
  input.attachmentIds.push(...links.map(link => link.id))
  input.phase = 'sending'
  assert.throws(() => annotations.remove('session', links[0].id), /草稿正在提交/)
  assert.equal(sources.size, 3)
  input.phase = 'plain'

  annotations.remove('session', links[0].id)
  links[1].button.click()
  actions.removeAttachment(links[2].id)
  annotations.reconcile('session')
  annotations.reconcile('session')
  assert.equal(input.draft, 'typed text')
  assert.deepEqual(input.attachmentIds, ['other'])
  assert.deepEqual(released, links.map(link => link.id))
  assert.deepEqual(removed, released)
  unbind()
})

test('minor encoding differences match but a different page cannot reuse the layout', () => {
  const frozen = new Uint8Array(400).fill(16)
  const same = new Uint8Array(400).fill(21)
  const different = same.slice()
  different.fill(110, 0, 80)
  assert.equal(similarPixels(frozen, same), true)
  assert.equal(similarPixels(frozen, different), false)
})

test('scrcpy touch and UTF-8 packets use the expected wire fields', () => {
  const touch = androidInputPacket(validateInput({ kind: 'pointer', phase: 'down', x: 1, y: 0.5, width: 200, height: 400 }))
  assert.deepEqual([touch[0], touch[1], touch.readUInt32BE(10), touch.readUInt32BE(14),
    touch.readUInt16BE(18), touch.readUInt16BE(20)], [2, 0, 199, 200, 200, 400])
  const text = androidInputPacket(validateInput({ kind: 'text', text: '好' }))
  assert.equal(text[9], 1)
  assert.equal(text.readUInt32BE(10), 3)
  assert.equal(text.subarray(14).toString(), '好')
  assert.throws(() => validateInput({ kind: 'pointer', phase: 'down', x: 2, y: 0, width: 200, height: 400 }))
  assert.equal(hidUsage('KeyA'), 4)
  assert.equal(hidUsage('Digit0'), 39)
})

test('remote shortcuts only select available device buttons and preserve Android keycodes', () => {
  const combo = { altKey: true, shiftKey: true, ctrlKey: false, metaKey: false }
  assert.equal(shortcutKey({ ...combo, code: 'KeyB' }, Object.keys(androidButtons)), 'Back')
  assert.equal(shortcutKey({ ...combo, code: 'KeyB' }, Object.keys(iphoneButtons)), undefined)
  assert.equal(shortcutKey({ ...combo, shiftKey: false, code: 'KeyH' }, Object.keys(iphoneButtons)), undefined)
  assert.equal(shortcutKey({ ...combo, code: 'ArrowUp' }, Object.keys(iphoneButtons)), 'VolumeUp')
  assert.equal(shortcutKey({ ...combo, code: 'KeyP' }, Object.keys(androidButtons)), 'Power')
  assert.equal(shortcutKey({ ...combo, code: 'KeyV' }, Object.keys(androidButtons)), 'VolumeMute')
  assert.equal(shortcutKey({ ...combo, code: 'KeyP' }, Object.keys(iphoneButtons)), undefined)
  assert.equal(shortcutKey({ ...combo, code: 'KeyV' }, Object.keys(iphoneButtons)), undefined)
  for (const [key, value] of [['Back', 4], ['Home', 3], ['Menu', 82], ['RecentApps', 187],
    ['VolumeDown', 25], ['VolumeUp', 24], ['VolumeMute', 164], ['Power', 26], ['Lock', 223]]) {
    const packet = androidInputPacket(validateInput({ kind: 'key', key }))
    assert.deepEqual([packet.readUInt32BE(2), packet.readUInt32BE(16), packet[1], packet[15]], [value, value, 0, 1])
  }
})

test('device file paths accept literal names and reject traversal or invalid segments', () => {
  assert.deepEqual(filePath([]), [])
  assert.deepEqual(filePath(['Download', "测试 ' sample.txt"], true), ['Download', "测试 ' sample.txt"])
  for (const path of ['Download', [], ['..'], ['file/name'], ['file\\name'], ['bad\u0000name'], ['\ud800']]) {
    assert.throws(() => filePath(path, true), /路径无效/)
  }
})

test('input backpressure retains down and release around the newest move', async () => {
  let unlock
  const gate = new Promise(resolve => { unlock = resolve })
  const sent = []
  const queue = inputQueue(async event => {
    sent.push(event)
    if (event.phase === 'down') await gate
  }, assert.fail)
  queue.push({ phase: 'down' })
  queue.push({ phase: 'move', x: 0.1 })
  queue.push({ phase: 'move', x: 0.5 })
  queue.push({ phase: 'up' })
  unlock()
  await new Promise(resolve => setImmediate(resolve))
  assert.deepEqual(sent, [{ phase: 'down' }, { phase: 'move', x: 0.5 }, { phase: 'up' }])
})

test('device HTTP routes reject missing auth, remote clients and non-owner peers', async () => {
  const host = createMobileHost()
  try {
    for (const [peer, address, header] of [
      [null, '127.0.0.1', '1'],
      [{ principal: { kind: 'viewer' } }, '127.0.0.1', '1'],
      [{ principal: { kind: 'owner' } }, '192.0.2.1', '1'],
      [{ principal: { kind: 'owner' } }, '127.0.0.1', undefined],
    ]) {
      let code
      await host.handler({ socket: { remoteAddress: address }, headers: { 'x-dsh-mobile-preview': header } },
        { writeHead: status => { code = status }, end() {} }, peer)
      assert.equal(code, 403)
    }
  } finally {
    await host.close()
  }
})

async function setupRequest(host, options) {
  const request = Object.assign(Readable.from([Buffer.from(JSON.stringify(options))]), {
    socket: { remoteAddress: '127.0.0.1' },
    headers: { 'x-dsh-mobile-preview': '1', 'content-type': 'application/json' },
    url: '/api/mobile-dev-preview/setup', method: 'POST',
  })
  let code, message
  await host.handler(request, {
    writeHead: status => { code = status },
    end: result => { message = JSON.parse(result) },
  }, { id: 'owner', principal: { kind: 'owner' } })
  return { code, message }
}

test('setup only dispatches predefined actions', async () => {
  const host = createMobileHost()
  try {
    for (const options of [{ platform: 'other' }, { action: 'toString' }]) {
      const { code, message } = await setupRequest(host, { ...options, url: 'https://example.invalid/tool' })
      assert.equal(code, 422)
      assert.equal(message.error, '不支持此环境操作。')
    }
  } finally {
    await host.close()
  }
})

test('iPhone setup mounts the developer image only on the selected USB device',
  { skip: process.platform === 'win32' }, async () => {
    const directory = await mkdtemp(join(tmpdir(), 'mobile-setup-test-'))
    const binary = join(directory, 'pymobiledevice3')
    const log = join(directory, 'mount.json')
    const host = createMobileHost({ pymobiledevice3Path: binary, toolsDir: directory })
    try {
      await writeFile(binary, `#!${process.execPath}\n` + `
const { writeFileSync } = require('node:fs')
const args = process.argv.slice(2)
if (args.join(' ') === 'version') console.log('11.75.0')
else if (args.join(' ') === 'usbmux list --usb') {
  console.log(JSON.stringify([{ Identifier: 'device-a' }, { Identifier: 'device-b' }]))
} else if (args[0] === 'mounter' && args[1] === 'auto-mount') {
  writeFileSync(${JSON.stringify(log)}, JSON.stringify(args))
} else process.exit(1)
`, { mode: 0o700 })
      const missing = await setupRequest(host, { action: 'mount', deviceId: 'ios:disconnected' })
      assert.equal(missing.code, 422)
      await assert.rejects(readFile(log), { code: 'ENOENT' })

      const mounted = await setupRequest(host, { action: 'mount', deviceId: 'ios:device-b' })
      assert.equal(mounted.code, 200)
      assert.equal(mounted.message.ios.canMount, true)
      assert.deepEqual(JSON.parse(await readFile(log, 'utf8')), ['mounter', 'auto-mount', '--udid=device-b'])
    } finally {
      await host.close()
      await rm(directory, { recursive: true, force: true })
    }
  })

test('configured WDA uses an existing local session and never starts or destroys it', async () => {
  const calls = []
  const server = createServer(async (request, response) => {
    const buffers = []
    for await (const chunk of request) buffers.push(chunk)
    const raw = Buffer.concat(buffers).toString()
    calls.push([request.method, request.url, raw ? JSON.parse(raw) : null])
    const value = request.url.endsWith('/window/rect') ? { width: 400, height: 800 } :
      request.url.endsWith('/screenshot') ? Buffer.from([0x89, 0x50]).toString('base64') : {}
    response.end(JSON.stringify({ value }))
  }).listen(0, '127.0.0.1')
  await once(server, 'listening')
  try {
    assert.throws(() => wdaTargets({ a: { url: 'http://192.0.2.1:8100', sessionId: 'owned' } }))
    const devices = wdaTargets({ a: { url: 'http://127.0.0.1:' + server.address().port, sessionId: 'owned' } })
    const signal = AbortSignal.timeout(5000)
    const connection = await startWda(devices.a, signal)
    await connection.screenshot(signal)
    assert.equal((await connection.layout(signal)).format, 'wda')
    await connection.input({ kind: 'pointer', phase: 'down', x: 0.25, y: 0.5 })
    await connection.input({ kind: 'pointer', phase: 'up', x: 0.5, y: 0.8 })
    await connection.input({ kind: 'key', key: 'VolumeUp' })
    await assert.rejects(connection.input({ kind: 'key', key: 'Menu' }))
    connection.close()
    assert.deepEqual(calls.map(([method, path]) => [method, path]), [
      ['GET', '/session/owned'], ['GET', '/session/owned/screenshot'], ['GET', '/session/owned/source'],
      ['GET', '/session/owned/screenshot'], ['GET', '/session/owned/window/rect'],
      ['POST', '/session/owned/actions'], ['POST', '/session/owned/wda/pressButton'],
    ])
    assert.deepEqual(calls.at(-1)[2], { name: 'volumeup' })
    const moves = calls.at(-2)[2].actions[0].actions.filter(action => action.type === 'pointerMove')
    assert.deepEqual(moves.map(({ x, y }) => [x, y]), [[100, 400], [200, 640]])
  } finally {
    await new Promise(resolve => server.close(resolve))
  }
})

test('reconnecting replaces an old preview and stops renewing abandoned sessions', async t => {
  t.mock.timers.enable({ apis: ['Date', 'setInterval'] })
  const wda = createServer((_, response) => response.end('{"value":{}}')).listen(0, '127.0.0.1')
  t.after(() => new Promise(resolve => wda.close(resolve)))
  await once(wda, 'listening')
  const host = createMobileHost({
    wdaTargets: { 'test-reconnect': { url: 'http://127.0.0.1:' + wda.address().port, sessionId: 'external' } },
  })
  t.after(() => host.close())
  const relay = createServer((request, response) => {
    void host.handler(request, response, { id: request.headers['test-window'], principal: { kind: 'owner' } })
  }).listen(0, '127.0.0.1')
  t.after(() => new Promise(resolve => relay.close(resolve)))
  await once(relay, 'listening')
  function request(path, window, method, body) {
    return fetch('http://127.0.0.1:' + relay.address().port + '/api/mobile-dev-preview/sessions' + path, {
      method, headers: { 'x-dsh-mobile-preview': '1', 'test-window': window, 'content-type': 'application/json' },
      body: body && JSON.stringify(body),
    })
  }
  const open = (window, replace) => request('', window, 'POST', { deviceId: 'ios:test-reconnect', replace })
  const heartbeat = (id, window) => request('/' + id + '/heartbeat', window, 'POST')

  const old = await open('old-window')
  assert.equal(old.status, 201)
  const first = (await old.json()).id
  assert.equal((await open('reopened-window', false)).status, 409)
  assert.equal((await heartbeat(first, 'reopened-window')).status, 404)

  const replacement = await open('reopened-window', true)
  assert.equal(replacement.status, 201)
  const second = (await replacement.json()).id
  assert.notEqual(first, second)
  assert.equal((await request('/' + first, 'old-window', 'DELETE')).status, 404)

  t.mock.timers.tick(20000)
  assert.equal((await heartbeat(second, 'reopened-window')).status, 204)
  t.mock.timers.tick(20000)
  assert.equal((await open('third-window', false)).status, 409)
  t.mock.timers.tick(5000)
  assert.equal((await heartbeat(second, 'reopened-window')).status, 404)
  assert.equal((await open('third-window', false)).status, 201)
})

test('harmony parsers extract hdc version, capabilities, targets and device probe output', () => {
  assert.equal(parseHdcVersion('Ver: 3.1.0e\n'), '3.1.0e')
  assert.equal(parseHdcVersion(''), undefined)
  assert.deepEqual(parseHdcHelp('fport ls\nfile recv remote local\nshell cmd\n'), {
    fport: true, fileRecv: true, shell: true,
  })
  assert.deepEqual(parseHdcTargets('[Empty]\n'), [])
  assert.deepEqual(parseHdcTargets('[Empty]\r\thdc\n'), [])
  assert.deepEqual(parseHdcTargets([
    'FMR0224001\tUSB\tConnected\tlocalhost',
    '127.0.0.1:5555\tTCP\tUnauthorized\tlocalhost',
    'OLD001\tUSB\tOffline\tlocalhost',
  ].join('\n')), [
    { serial: 'FMR0224001', transport: 'usb', state: 'device' },
    { serial: '127.0.0.1:5555', transport: 'tcp', state: 'unauthorized' },
    { serial: 'OLD001', transport: 'usb', state: 'offline' },
  ])
  assert.deepEqual(parseHarmonyProbe([
    'model=ALN-AL00',
    'version=HarmonyOS 5.0.0',
    'api=12',
    'snapshot=1',
    'uitest=1',
    'dumpLayout=1',
    'uiInput=1',
    'screenCap=1',
    'files=/storage/media/100/local/files',
  ].join('\n')), {
    model: 'ALN-AL00',
    osVersion: 'HarmonyOS 5.0.0',
    apiVersion: 12,
    snapshotDisplay: true,
    screenCap: true,
    uitest: true,
    dumpLayout: true,
    uiInput: true,
    filesRoot: '/storage/media/100/local/files',
  })
  assert.deepEqual(parseHarmonyProbe('model=Get parameter "const.product.model" fail\napi=bad\nfiles=\n'), {
    model: undefined,
    osVersion: undefined,
    apiVersion: undefined,
    snapshotDisplay: false,
    screenCap: false,
    uitest: false,
    dumpLayout: false,
    uiInput: false,
    filesRoot: undefined,
  })
})

async function setupGetRequest(host, query = '') {
  const request = Object.assign(Readable.from([]), {
    socket: { remoteAddress: '127.0.0.1' },
    headers: { 'x-dsh-mobile-preview': '1' },
    url: '/api/mobile-dev-preview/setup' + query, method: 'GET',
  })
  let code, message
  await host.handler(request, {
    writeHead: status => { code = status },
    end: result => { message = JSON.parse(result) },
  }, { id: 'owner', principal: { kind: 'owner' } })
  return { code, message }
}

test('setup reports HarmonyOS host and device underlying capabilities via hdc',
  { skip: process.platform === 'win32' }, async () => {
    const directory = await mkdtemp(join(tmpdir(), 'mobile-harmony-setup-'))
    const binary = join(directory, 'hdc')
    const host = createMobileHost({ hdcPath: binary, toolsDir: directory })
    try {
      await writeFile(binary, `#!${process.execPath}\n` + `
const args = process.argv.slice(2)
if (args[0] === '-v') {
  console.log('Ver: 3.1.0e')
} else if (args[0] === '-h') {
  console.log('fport localnode remotenode\\nfile recv remote local\\nshell [COMMAND]')
} else if (args.join(' ') === 'list targets -v') {
  console.log('127.0.0.1:5555\\tTCP\\tUnauthorized\\tlocalhost')
  console.log('FMR0224001\\tUSB\\tConnected\\tlocalhost')
} else if (args[0] === '-t' && args[1] === 'FMR0224001' && args[2] === 'shell') {
  console.log([
    'model=HUAWEI Mate 60',
    'version=HarmonyOS 5.0.0',
    'api=12',
    'snapshot=1',
    'uitest=1',
    'dumpLayout=1',
    'uiInput=1',
    'screenCap=0',
    'files=/storage/media/100/local/files',
  ].join('\\n'))
} else {
  process.exit(1)
}
`, { mode: 0o700 })

      const first = await setupGetRequest(host)
      assert.equal(first.code, 200)
      assert.equal(first.message.harmony.hdc, 'existing')
      assert.equal(first.message.harmony.version, '3.1.0e')
      assert.equal(first.message.harmony.fport, 'existing')
      assert.ok(['existing', 'optional'].includes(first.message.harmony.stream))
      if (process.platform === 'darwin') {
        assert.ok(['existing', 'optional'].includes(first.message.simulator.stream))
      }
      assert.equal(first.message.harmony.device, 'existing')
      assert.equal(first.message.harmony.target.serial, 'FMR0224001')
      assert.equal(first.message.harmony.target.model, 'HUAWEI Mate 60')
      assert.equal(first.message.harmony.target.apiVersion, 12)
      assert.deepEqual(first.message.harmony.capabilities, {
        snapshot: 'existing',
        uiInput: 'existing',
        dumpLayout: 'existing',
        files: 'existing',
      })
      assert.deepEqual(first.message.harmony.details, {
        snapshotMethod: 'snapshot_display',
        filesRoot: '/storage/media/100/local/files',
      })

      const unauthorized = await setupGetRequest(host, '?harmonyTarget=127.0.0.1:5555')
      assert.equal(unauthorized.code, 200)
      assert.equal(unauthorized.message.harmony.device, 'unauthorized')
      assert.equal(unauthorized.message.harmony.target.serial, '127.0.0.1:5555')
      assert.deepEqual(unauthorized.message.harmony.capabilities, {
        snapshot: 'pending',
        uiInput: 'pending',
        dumpLayout: 'pending',
        files: 'pending',
      })

      const unknown = await setupGetRequest(host, '?harmonyTarget=not-a-device')
      assert.equal(unknown.code, 200)
      assert.equal(unknown.message.harmony.target.serial, 'FMR0224001')
    } finally {
      await host.close()
      await rm(directory, { recursive: true, force: true })
    }
  })

test('harmony input commands format click, longClick, swipe, keys and shell-safe text', () => {
  const down = { kind: 'pointer', phase: 'down', x: 0.5, y: 0.25, width: 1000, height: 2000, at: 1000 }
  assert.equal(harmonyInputCommand(down), null)
  assert.equal(
    harmonyInputCommand({ kind: 'pointer', phase: 'up', x: 0.5, y: 0.25, width: 1000, height: 2000, at: 1120 }, down),
    'uitest uiInput click 500 500',
  )
  assert.equal(
    harmonyInputCommand({ kind: 'pointer', phase: 'up', x: 0.5, y: 0.25, width: 1000, height: 2000, at: 1700 }, down),
    'uitest uiInput longClick 500 500',
  )
  assert.equal(
    harmonyInputCommand({ kind: 'pointer', phase: 'up', x: 0.5, y: 0.75, width: 1000, height: 2000, at: 1500 }, down),
    'uitest uiInput swipe 500 500 500 1500 2000',
  )
  assert.equal(harmonyInputCommand({ kind: 'key', key: 'Back' }), 'uitest uiInput keyEvent Back')
  assert.equal(harmonyInputCommand({ kind: 'key', key: 'VolumeUp' }), 'uitest uiInput keyEvent 16')
  assert.equal(harmonyInputCommand({ kind: 'key', key: 'Enter' }), 'uitest uiInput keyEvent 2054')
  assert.throws(() => harmonyInputCommand({ kind: 'key', key: 'Menu' }))
  assert.equal(harmonyInputCommand({ kind: 'text', text: "a'b\nc" }), "uitest uiInput text 'a'\\''b c'")
  assert.equal(shortcutKey({ altKey: true, shiftKey: true, ctrlKey: false, metaKey: false, code: 'KeyB' },
    Object.keys(harmonyButtons)), 'Back')
})

test('harmonyLayout parses ArkUI JSON tree, redacts passwords, and supports snapping', () => {
  const tree = {
    attributes: { bounds: '[0,0][1000,2000]', type: 'root' },
    children: [
      {
        attributes: { bounds: '[100,200][900,800]', type: 'Column', id: 'card' },
        children: [
          { attributes: { bounds: '[150,300][450,420]', type: 'Button', key: 'submit_btn', text: '提交' }, children: [] },
          { attributes: { bounds: '[150,460][850,560]', type: 'TextInput', id: 'pwd', text: 'secret', password: 'true' }, children: [] },
        ],
      },
    ],
  }
  const nodes = harmonyLayout(tree, 1000, 2000)
  assert.equal(nodes.length, 3)
  const button = hitLayout(nodes, { x: 0.3, y: 0.18 }, { x: 0.02, y: 0.02 })
  assert.equal(button.type, 'Button')
  assert.equal(button.identifier, 'submit_btn')
  assert.equal(button.label, '提交')
  assert.equal(parentElement(button).identifier, 'card')
  const pwd = nodes.find(node => node.identifier === 'pwd')
  assert.equal(pwd.label, '')
})

test('harmony session supports preview, layout, touch/key/text input, and device files via hdc',
  { skip: process.platform === 'win32' }, async () => {
    const directory = await mkdtemp(join(tmpdir(), 'mobile-harmony-session-'))
    const binary = join(directory, 'hdc')
    const log = join(directory, 'commands.jsonl')
    const host = createMobileHost({ hdcPath: binary, toolsDir: directory })
    try {
      await writeFile(binary, `#!${process.execPath}\n` + `
const { appendFileSync, writeFileSync } = require('node:fs')
const args = process.argv.slice(2)
appendFileSync(${JSON.stringify(log)}, JSON.stringify(args) + '\\n')
if (args.join(' ') === 'list targets -v') {
  console.log('127.0.0.1:5555\\tTCP\\tConnected\\tlocalhost')
} else if (args[0] === '-t' && args[1] === '127.0.0.1:5555' && args[2] === 'shell') {
  const cmd = args.slice(3).join(' ')
  if (cmd.includes('const.product.model')) {
    console.log('model=emulator\\nversion=7.0.0\\napi=26')
  } else if (cmd.startsWith('snapshot_display') || cmd.startsWith('uitest ') || cmd.startsWith('rm -f')) {
    console.log('ok')
  } else if (cmd.includes('printf "OK\\\\n"')) {
    console.log('OK\\nfolder\\t0\\tlogs\\nfile\\t5\\thello.txt')
  } else if (cmd.includes('printf "OK\\\\t%s\\\\n"')) {
    console.log('OK\\t/data/local/tmp/hello.txt')
  } else {
    process.exit(1)
  }
} else if (args[0] === '-t' && args[1] === '127.0.0.1:5555' && args[2] === 'file' && args[3] === 'recv') {
  const remote = args[4], local = args[5]
  if (remote.endsWith('.jpeg')) writeFileSync(local, Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]))
  else if (remote.endsWith('.json')) writeFileSync(local, JSON.stringify({ attributes: { bounds: '[0,0][100,200]', type: 'Button', id: 'ok' }, children: [] }))
  else writeFileSync(local, 'hello')
} else {
  process.exit(1)
}
`, { mode: 0o700 })

      const call = async (method, path, payload) => {
        const headers = { 'x-dsh-mobile-preview': '1' }
        if (payload !== undefined) headers['content-type'] = 'application/json'
        const request = Object.assign(Readable.from(payload !== undefined ? [Buffer.from(JSON.stringify(payload))] : []), {
          socket: { remoteAddress: '127.0.0.1' }, headers,
          url: '/api/mobile-dev-preview' + path, method,
        })
        let code, resHeaders = {}, body
        await host.handler(request, {
          writeHead: (status, h) => { code = status; resHeaders = h || {} },
          end: result => { body = result },
          once() {},
          off() {},
        }, { id: 'owner', principal: { kind: 'owner' } })
        return { code, headers: resHeaders, body }
      }

      const devices = await call('GET', '/devices')
      assert.equal(devices.code, 200)
      const list = JSON.parse(devices.body)
      const harmony = list.devices.find(entry => entry.platform === 'harmony')
      assert.deepEqual(harmony, {
        id: 'harmony:127.0.0.1:5555', serial: '127.0.0.1:5555',
        name: 'HarmonyOS 模拟器', version: 'API 26', platform: 'harmony', simulator: true, state: 'device',
      })

      const opened = await call('POST', '/sessions', { deviceId: harmony.id })
      assert.equal(opened.code, 201)
      const session = JSON.parse(opened.body)
      assert.equal(session.mode, 'harmony')
      assert.equal(session.layout, true)
      assert.deepEqual(session.buttons, Object.keys(harmonyButtons))
      assert.equal(session.files.root, '鸿蒙文件')

      const snap = await call('GET', `/sessions/${session.id}/snapshot`)
      assert.equal(snap.code, 200)
      assert.equal(snap.headers['content-type'], 'image/jpeg')

      const layout = await call('GET', `/sessions/${session.id}/layout`)
      assert.equal(layout.code, 200)
      const layoutData = JSON.parse(layout.body)
      assert.equal(layoutData.format, 'harmony')
      assert.equal(layoutData.mime, 'image/jpeg')
      assert.equal(layoutData.tree.attributes.id, 'ok')

      assert.equal((await call('POST', `/sessions/${session.id}/input`,
        { kind: 'pointer', phase: 'down', x: 0.5, y: 0.5, width: 100, height: 200 })).code, 200)
      assert.equal((await call('POST', `/sessions/${session.id}/input`,
        { kind: 'pointer', phase: 'up', x: 0.5, y: 0.5, width: 100, height: 200 })).code, 200)
      assert.equal((await call('POST', `/sessions/${session.id}/input`, { kind: 'key', key: 'Home' })).code, 200)
      assert.equal((await call('POST', `/sessions/${session.id}/input`, { kind: 'text', text: 'hi' })).code, 200)

      const files = await call('POST', `/sessions/${session.id}/files`, { path: [] })
      assert.equal(files.code, 200)
      assert.deepEqual(JSON.parse(files.body).entries, [
        { kind: 'folder', bytes: 0, name: 'logs' },
        { kind: 'file', bytes: 5, name: 'hello.txt' },
      ])
      const downloaded = await call('POST', `/sessions/${session.id}/download`, { path: ['hello.txt'] })
      assert.equal(downloaded.code, 200)
      assert.equal(downloaded.body.toString('utf8'), 'hello')

      assert.equal((await call('DELETE', `/sessions/${session.id}`)).code, 200)
      const logged = (await readFile(log, 'utf8')).trim().split('\n').map(line => JSON.parse(line))
      assert.ok(logged.some(args => args.includes('uitest uiInput click 50 100')))
      assert.ok(logged.some(args => args.includes('uitest uiInput keyEvent Home')))
      assert.ok(logged.some(args => args.includes("uitest uiInput text 'hi'")))
    } finally {
      await host.close()
      await rm(directory, { recursive: true, force: true })
    }
  })

test('iOS simulator AXe helpers format touch, swipe, keys and parse accessibility layout', () => {
  assert.equal(parseAxeVersion('v2.2.0\n'), '2.2.0')
  assert.equal(parseAxeVersion(''), undefined)
  const screen = parseAxeDisplays(JSON.stringify({
    data: { result: { activeScreen: { width: 402, height: 874, scale: 3 } } },
  }))
  assert.deepEqual(screen, { width: 402, height: 874, scale: 3 })
  assert.deepEqual(parseAxeDisplays('Active  main  393×852 pt @3x'), { width: 393, height: 852 })

  const udid = '00000000-0000-4000-8000-000000000001'
  const down = { kind: 'pointer', phase: 'down', x: 0.5, y: 0.5, width: 1206, height: 2622, at: 1000 }
  assert.equal(simulatorInputArgs(down, undefined, screen, udid), null)
  assert.deepEqual(
    simulatorInputArgs({ kind: 'pointer', phase: 'up', x: 0.5, y: 0.5, width: 1206, height: 2622, at: 1120 }, down, screen, udid),
    ['tap', '-x', '201', '-y', '437', '--udid', udid],
  )
  assert.deepEqual(
    simulatorInputArgs({ kind: 'pointer', phase: 'up', x: 0.5, y: 0.5, width: 1206, height: 2622, at: 1800 }, down, screen, udid),
    ['tap', '-x', '201', '-y', '437', '--hold', '0.80', '--udid', udid],
  )
  assert.deepEqual(
    simulatorInputArgs({ kind: 'pointer', phase: 'up', x: 0.5, y: 0.2, width: 1206, height: 2622, at: 1350 }, down, screen, udid),
    ['swipe', '--start-x', '201', '--start-y', '437', '--end-x', '201', '--end-y', '175', '--duration', '0.35', '--udid', udid],
  )
  assert.deepEqual(simulatorInputArgs({ kind: 'key', key: 'Home' }, undefined, undefined, udid),
    ['button', 'home', '--udid', udid])
  assert.deepEqual(simulatorInputArgs({ kind: 'key', key: 'Enter' }, undefined, undefined, udid),
    ['key', '40', '--udid', udid])
  assert.throws(() => simulatorInputArgs({ kind: 'key', key: 'Menu' }, undefined, undefined, udid))
  assert.equal(shortcutKey({ altKey: true, shiftKey: true, ctrlKey: false, metaKey: false, code: 'KeyH' },
    Object.keys(simulatorButtons)), 'Home')

  const tree = [{
    type: 'Application', role: 'AXApplication', frame: { x: 0, y: 0, width: 402, height: 874 },
    children: [{
      type: 'Group', role: 'AXGroup', AXUniqueId: 'loginForm', frame: { x: 20, y: 100, width: 362, height: 300 },
      children: [
        { type: 'Button', role: 'AXButton', AXUniqueId: 'signInBtn', AXLabel: 'Sign In', frame: { x: 40, y: 200, width: 200, height: 48 }, children: [] },
        { type: 'SecureTextField', role: 'AXSecureTextField', AXUniqueId: 'pwdField', AXValue: 'secret', frame: { x: 40, y: 130, width: 300, height: 44 }, children: [] },
      ],
    }],
  }]
  const nodes = iosSimulatorLayout(tree, 402, 874)
  assert.equal(nodes.length, 3)
  const btn = hitLayout(nodes, { x: 100 / 402, y: 224 / 874 }, { x: 0.02, y: 0.02 })
  assert.equal(btn.identifier, 'signInBtn')
  assert.equal(btn.label, 'Sign In')
  assert.equal(parentElement(btn).identifier, 'loginForm')
  assert.equal(nodes.find(n => n.identifier === 'pwdField').label, '')
})

test('startSimulator enables AXe input when configured and stays screenshot-only without AXe',
  { skip: process.platform !== 'darwin' }, async () => {
    const directory = await mkdtemp(join(tmpdir(), 'mobile-sim-axe-'))
    const binary = join(directory, 'axe')
    const log = join(directory, 'axe.jsonl')
    try {
      await writeFile(binary, `#!${process.execPath}\n` + `
const { appendFileSync } = require('node:fs')
const args = process.argv.slice(2)
appendFileSync(${JSON.stringify(log)}, JSON.stringify(args) + '\\n')
if (args.includes('displays')) {
  console.log(JSON.stringify({ data: { result: { activeScreen: { width: 402, height: 874, scale: 3 } } } }))
} else {
  console.log('ok')
}
`, { mode: 0o700 })

      const udid = '00000000-0000-4000-8000-000000000001'
      const plain = await startSimulator({ serial: udid }, { axePath: join(directory, 'missing'), toolsDir: directory, simulatorStream: false })
      assert.equal(plain.mode, 'simulator')
      assert.equal(plain.input, undefined)

      const interactive = await startSimulator({ serial: udid }, { axePath: binary, toolsDir: directory, simulatorStream: false })
      assert.equal(interactive.mode, 'simulator')
      assert.deepEqual(interactive.buttons, Object.keys(simulatorButtons))
      assert.equal(typeof interactive.input, 'function')
      assert.equal(typeof interactive.layout, 'function')

      await interactive.input({ kind: 'pointer', phase: 'down', x: 0.5, y: 0.5, width: 1206, height: 2622 })
      await interactive.input({ kind: 'pointer', phase: 'up', x: 0.5, y: 0.5, width: 1206, height: 2622 })
      await interactive.input({ kind: 'key', key: 'Home' })
      await interactive.input({ kind: 'text', text: 'hello' })
      await interactive.close()

      const logged = (await readFile(log, 'utf8')).trim().split('\n').map(line => JSON.parse(line))
      assert.ok(logged.some(args => args[0] === 'tap' && args.includes('201') && args.includes('437')))
      assert.ok(logged.some(args => args[0] === 'button' && args[1] === 'home'))
      assert.ok(logged.some(args => args[0] === 'type' && args[1] === 'hello'))

      const host = createMobileHost({ axePath: binary, toolsDir: directory })
      try {
        const report = await setupGetRequest(host)
        assert.equal(report.code, 200)
        assert.equal(report.message.simulator.axe, 'existing')
        assert.equal(report.message.simulator.canInstallAxe, false)
        assert.ok(['existing', 'missing'].includes(report.message.simulator.simctl))
        assert.ok(['existing', 'pending'].includes(report.message.simulator.device))
      } finally {
        await host.close()
      }
    } finally {
      await rm(directory, { recursive: true, force: true })
    }
  })

test('client locales keep zh and en keys aligned and localize host strings', () => {
  assert.deepEqual(Object.keys(en).sort(), Object.keys(zh).sort())
  for (const key of Object.keys(zh)) {
    assert.equal(typeof zh[key], 'string')
    assert.equal(typeof en[key], 'string')
    assert.ok(zh[key].length > 0, `empty zh key: ${key}`)
    assert.ok(en[key].length > 0, `empty en key: ${key}`)
  }
  const tEn = createTranslator(en)
  const tZh = createTranslator(zh)
  assert.equal(tEn('popup.aria', { id: 3 }), 'Note for annotation 3')
  assert.equal(tZh('popup.aria', { id: 3 }), '标注 3 备注')
  assert.equal(displayDeviceName({ name: 'iPhone 17 模拟器', simulator: true }, tEn), 'iPhone 17 Simulator')
  assert.equal(displayDeviceName({ name: 'iPhone 17 模拟器', simulator: true }, tZh), 'iPhone 17 模拟器')
  assert.equal(displayFileRoot('共享存储', tEn), 'Shared storage')
  assert.equal(displayFileRoot('模拟器媒体', tEn), 'Simulator Media')
  assert.equal(displayFileRoot('iPhone 媒体', tEn), 'iPhone Media')
  assert.equal(displayFileRoot('鸿蒙文件', tEn), 'HarmonyOS files')
  assert.equal(localizeMessage('HarmonyOS · 找不到 HarmonyOS 的 hdc。请打开「环境配置」查看路径设置。', tEn),
    'HarmonyOS · Could not find HarmonyOS hdc. Open Environment Setup to check path settings.')
  assert.equal(localizeMessage('找不到 Android SDK 的 adb。', tEn), 'Could not find Android SDK adb.')
  assert.equal(localizeMessage('Android · 找不到 Android SDK 的 adb。', tEn), 'Android · Could not find Android SDK adb.')
  assert.equal(localizeMessage('iPhone 输入失败，状态 502', tEn), 'iPhone input failed with status 502')
  assert.equal(localizeMessage('找不到 Android SDK 的 adb。', tZh), '找不到 Android SDK 的 adb。')
})

function buildTestZip(files) {
  const locals = []
  const centrals = []
  let offset = 0
  for (const { name, data, deflate } of files) {
    const nameBuf = Buffer.from(name, 'utf8')
    const body = deflate ? deflateRawSync(data) : data
    const method = deflate ? 8 : 0
    const local = Buffer.alloc(30 + nameBuf.length)
    local.writeUInt32LE(0x04034b50, 0)
    local.writeUInt16LE(20, 4)
    local.writeUInt16LE(method, 8)
    local.writeUInt32LE(body.length, 18)
    local.writeUInt32LE(data.length, 22)
    local.writeUInt16LE(nameBuf.length, 26)
    nameBuf.copy(local, 30)
    locals.push(local, body)

    const central = Buffer.alloc(46 + nameBuf.length)
    central.writeUInt32LE(0x02014b50, 0)
    central.writeUInt16LE(20, 4)
    central.writeUInt16LE(20, 6)
    central.writeUInt16LE(method, 10)
    central.writeUInt32LE(body.length, 20)
    central.writeUInt32LE(data.length, 24)
    central.writeUInt16LE(nameBuf.length, 28)
    central.writeUInt32LE(offset, 42)
    nameBuf.copy(central, 46)
    centrals.push(central)
    offset += local.length + body.length
  }
  const cdBuffer = Buffer.concat(centrals)
  const eocd = Buffer.alloc(22)
  eocd.writeUInt32LE(0x06054b50, 0)
  eocd.writeUInt16LE(files.length, 8)
  eocd.writeUInt16LE(files.length, 10)
  eocd.writeUInt32LE(cdBuffer.length, 12)
  eocd.writeUInt32LE(offset, 16)
  return Buffer.concat([...locals, cdBuffer, eocd])
}

test('harmony stream helpers parse JPEG boundaries, ZIP agents, scale and RPC inputs', async () => {
  // JPEG with APP0 (containing fake FF D9 bytes) and SOS (containing stuffed FF 00 bytes)
  const sampleJpeg = Buffer.from([
    0xff, 0xd8,
    0xff, 0xe0, 0x00, 0x06, 0xff, 0xd9, 0x01, 0x02,
    0xff, 0xda, 0x00, 0x04, 0x00, 0x00,
    0x12, 0xff, 0x00, 0x34, 0xff, 0xd9,
  ])
  const trailing = Buffer.concat([sampleJpeg, Buffer.from([0x0a, 0xff, 0xd8])])
  assert.equal(findJpegEnd(trailing, 0), sampleJpeg.length)
  assert.equal(findJpegEnd(sampleJpeg.subarray(0, sampleJpeg.length - 1), 0), -1)

  const packet = framePacket(sampleJpeg)
  const stream = (async function* () {
    yield packet.subarray(0, 3)
    yield packet.subarray(3, 11)
    yield packet.subarray(11)
  })()
  const decoded = []
  for await (const frame of imageStreamPackets(new ByteReader(stream))) decoded.push(Buffer.from(frame))
  assert.equal(decoded.length, 1)
  assert.deepEqual(decoded[0], sampleJpeg)

  const entries = ['uitest_agent_1.1.5.so', 'uitest_agent_1.2.6.so', 'uitest_agent_x86_1.1.12.so', 'a/b.class']
  assert.equal(selectHarmonyAgentEntry(entries, 'aarch64'), 'uitest_agent_1.2.6.so')
  assert.equal(selectHarmonyAgentEntry(entries, 'x86_64'), 'uitest_agent_x86_1.1.12.so')

  const zip = buildTestZip([
    { name: 'uitest_agent_1.1.5.so', data: Buffer.from('old-arm'), deflate: false },
    { name: 'uitest_agent_1.2.6.so', data: Buffer.from('new-arm-agent'), deflate: true },
    { name: 'uitest_agent_x86_1.1.12.so', data: Buffer.from('x86-agent'), deflate: true },
  ])
  const arm = extractZipEntry(zip, names => selectHarmonyAgentEntry(names, 'aarch64'))
  assert.equal(arm.name, 'uitest_agent_1.2.6.so')
  assert.equal(arm.data.toString('utf8'), 'new-arm-agent')
  const x86 = extractZipEntry(zip, names => selectHarmonyAgentEntry(names, 'x86_64'))
  assert.equal(x86.name, 'uitest_agent_x86_1.1.12.so')
  assert.equal(x86.data.toString('utf8'), 'x86-agent')

  assert.equal(harmonyStreamScale(1280, 2832), 0.5)
  assert.equal(harmonyStreamScale(720, 1280), 1)
  assert.equal(harmonyStreamScale(3120, 2080), 0.45)

  const rpc = packUitestRpc(7, { api: 'ping' })
  assert.ok(rpc.subarray(0, 28).toString('utf8') === '_uitestkit_rpc_message_head_')
  assert.equal(rpc.readUInt32BE(28), 7)
  assert.ok(rpc.subarray(rpc.length - 28).toString('utf8') === '_uitestkit_rpc_message_tail_')

  // Pointer coordinates scale to physical screen dimensions (and swap on rotation)
  const screen = { width: 1280, height: 2832 }
  const down = { kind: 'pointer', phase: 'down', x: 0.5, y: 0.5, width: 640, height: 1416, at: 1000 }
  assert.deepEqual(
    harmonyRpcInput({ kind: 'pointer', phase: 'up', x: 0.5, y: 0.5, width: 640, height: 1416, at: 1100 }, down, screen),
    { api: 'Driver.click', args: [640, 1416] },
  )
  const landDown = { kind: 'pointer', phase: 'down', x: 0.5, y: 0.5, width: 1416, height: 640, at: 1000 }
  assert.deepEqual(
    harmonyRpcInput({ kind: 'pointer', phase: 'up', x: 0.5, y: 0.5, width: 1416, height: 640, at: 1100 }, landDown, screen),
    { api: 'Driver.click', args: [1416, 640] },
  )
  assert.deepEqual(harmonyRpcInput({ kind: 'key', key: 'Back' }), { api: 'Driver.pressBack', args: [] })
  assert.deepEqual(harmonyRpcInput({ kind: 'key', key: 'Home' }), { api: 'Driver.triggerKey', args: [1] })

  // Live Gestures RPC coordinates for touchDown / touchMove / touchUp (portrait & landscape)
  assert.deepEqual(
    harmonyGestureInput({ kind: 'pointer', phase: 'down', x: 0.5, y: 0.25, width: 640, height: 1416 }, screen),
    { method: 'Gestures', params: { api: 'touchDown', args: { x: 640, y: 708 } } },
  )
  assert.deepEqual(
    harmonyGestureInput({ kind: 'pointer', phase: 'move', x: 0.25, y: 0.5, width: 640, height: 1416 }, screen),
    { method: 'Gestures', params: { api: 'touchMove', args: { x: 320, y: 1416 } } },
  )
  assert.deepEqual(
    harmonyGestureInput({ kind: 'pointer', phase: 'up', x: 0.5, y: 0.5, width: 1416, height: 640 }, screen),
    { method: 'Gestures', params: { api: 'touchUp', args: { x: 1416, y: 640 } } },
  )
})

test('harmony session streams MJPEG frames and dispatches RPC input when uitest_agent is available',
  { skip: process.platform === 'win32' }, async () => {
    const directory = await mkdtemp(join(tmpdir(), 'mobile-harmony-stream-'))
    const binary = join(directory, 'hdc')
    const agentFile = join(directory, 'uitest_agent_1.2.6.so')
    const log = join(directory, 'commands.jsonl')
    const rpcCalls = []
    const sampleJpeg = Buffer.from([
      0xff, 0xd8, 0xff, 0xc0, 0x00, 0x0b, 0x08, 0x05, 0x88, 0x02, 0x80, 0x01, 0x01, 0x11, 0x00,
      0xff, 0xda, 0x00, 0x04, 0x00, 0x00, 0x00, 0xff, 0xd9,
    ])
    await writeFile(agentFile, Buffer.from('fake-harmony-agent-binary'))

    let rejectGestures = false
    const agentServer = createTcpServer(socket => {
      let buf = Buffer.alloc(0)
      socket.on('data', chunk => {
        buf = Buffer.concat([buf, chunk])
        const head = Buffer.from('_uitestkit_rpc_message_head_')
        const tail = Buffer.from('_uitestkit_rpc_message_tail_')
        while (buf.length > 0) {
          const tailIdx = buf.indexOf(tail)
          if (tailIdx < 0) break
          const body = JSON.parse(buf.subarray(head.length + 8, tailIdx).toString('utf8'))
          buf = buf.subarray(tailIdx + tail.length)
          rpcCalls.push(body)
          if (body.method === 'Captures' && body.params.api === 'startCaptureScreen') {
            socket.write(Buffer.concat([
              Buffer.from('{"result":true,"pts":1}\n'),
              sampleJpeg,
              Buffer.from('\n'),
              sampleJpeg,
              Buffer.from('\n'),
            ]))
          } else if (body.method === 'Captures' && body.params.api === 'stopCaptureScreen') {
            socket.write('{"result":true,"pts":2}\n')
          } else if (body.method === 'Gestures' && rejectGestures) {
            socket.write('{"result":null,"exception":"Illegal gesture api","pts":6}\n')
          } else if (body.params.api === 'Driver.create') {
            socket.write('{"result":"Driver#0","pts":3}\n')
          } else if (body.params.api === 'Driver.getDisplaySize') {
            socket.write('{"result":{"displayId":0,"x":1280,"y":2832},"pts":4}\n')
          } else {
            socket.write('{"result":null,"pts":5}\n')
          }
        }
      })
    }).listen(0, '127.0.0.1')
    await once(agentServer, 'listening')
    const agentPort = agentServer.address().port

    // Proxy server spawned by fake hdc fport forwards allocated local port -> agentPort.
    const proxies = new Map()
    const host = createMobileHost({ hdcPath: binary, harmonyAgentPath: agentFile, toolsDir: directory })
    const relay = createServer((request, response) => {
      void host.handler(request, response, { id: 'owner', principal: { kind: 'owner' } })
    }).listen(0, '127.0.0.1')
    await once(relay, 'listening')

    try {
      await writeFile(binary, `#!${process.execPath}\n` + `
const { appendFileSync, createReadStream } = require('node:fs')
const net = require('node:net')
const args = process.argv.slice(2)
appendFileSync(${JSON.stringify(log)}, JSON.stringify(args) + '\\n')
if (args.join(' ') === 'list targets -v') {
  console.log('127.0.0.1:5555\\tTCP\\tConnected\\tlocalhost')
} else if (args[0] === '-t' && args[1] === '127.0.0.1:5555' && args[2] === 'shell') {
  const cmd = args.slice(3).join(' ')
  if (cmd.includes('const.product.model')) console.log('model=emulator\\nversion=7.0.0\\napi=26')
  else if (cmd.includes('uname -m')) console.log('arch=aarch64\\nsize=25\\nsock=1\\ntcp8012=0')
  else console.log('ok')
} else if (args[0] === '-t' && args[1] === '127.0.0.1:5555' && args[2] === 'fport' && args[3] === 'rm') {
  console.log('Remove forward ruler success')
} else if (args[0] === '-t' && args[1] === '127.0.0.1:5555' && args[2] === 'fport') {
  const port = Number(args[3].slice(4))
  // Signal parent test harness via a tiny bridge server using detached child? Instead bind directly in detached process.
  const { spawn } = require('node:child_process')
  const child = spawn(process.execPath, ['-e', \`
    const net = require('node:net')
    const s = net.createServer(c => {
      const up = net.createConnection(${agentPort}, '127.0.0.1')
      c.pipe(up); up.pipe(c)
      c.on('error', () => up.destroy()); up.on('error', () => c.destroy())
    }).listen(\${port}, '127.0.0.1', () => process.stdout.write('READY'))
    setTimeout(() => process.exit(0), 5000).unref()
  \`], { detached: true, stdio: ['ignore', 'pipe', 'ignore'] })
  child.stdout.once('data', () => { child.unref(); console.log('Forwardport result:OK'); process.exit(0) })
} else {
  process.exit(1)
}
`, { mode: 0o700 })

      const base = 'http://127.0.0.1:' + relay.address().port + '/api/mobile-dev-preview'
      const headers = { 'x-dsh-mobile-preview': '1', 'content-type': 'application/json' }
      const opened = await fetch(base + '/sessions', {
        method: 'POST', headers, body: JSON.stringify({ deviceId: 'harmony:127.0.0.1:5555' }),
      })
      assert.equal(opened.status, 201)
      const session = await opened.json()
      assert.equal(session.mode, 'harmony-stream')

      // Read first streamed JPEG packet from /video
      const videoAbort = new AbortController()
      const videoRes = await fetch(base + `/sessions/${session.id}/video`, {
        headers: { 'x-dsh-mobile-preview': '1' }, signal: videoAbort.signal,
      })
      assert.equal(videoRes.status, 200)
      const reader = new ByteReader(videoRes.body)
      const iter = imageStreamPackets(reader)
      const first = await iter.next()
      assert.equal(first.done, false)
      assert.deepEqual(Buffer.from(first.value), sampleJpeg)

      // 1. Live drag via Gestures RPC (touchDown -> touchMove -> touchUp)
      assert.equal((await fetch(base + `/sessions/${session.id}/input`, {
        method: 'POST', headers,
        body: JSON.stringify({ kind: 'pointer', phase: 'down', x: 0.5, y: 0.5, width: 640, height: 1416 }),
      })).status, 200)
      assert.equal((await fetch(base + `/sessions/${session.id}/input`, {
        method: 'POST', headers,
        body: JSON.stringify({ kind: 'pointer', phase: 'move', x: 0.25, y: 0.5, width: 640, height: 1416 }),
      })).status, 200)
      assert.equal((await fetch(base + `/sessions/${session.id}/input`, {
        method: 'POST', headers,
        body: JSON.stringify({ kind: 'pointer', phase: 'up', x: 0.25, y: 0.5, width: 640, height: 1416 }),
      })).status, 200)

      // 2. Fallback to Driver.click when Gestures returns "Illegal gesture api"
      rejectGestures = true
      assert.equal((await fetch(base + `/sessions/${session.id}/input`, {
        method: 'POST', headers,
        body: JSON.stringify({ kind: 'pointer', phase: 'down', x: 0.5, y: 0.5, width: 640, height: 1416 }),
      })).status, 200)
      assert.equal((await fetch(base + `/sessions/${session.id}/input`, {
        method: 'POST', headers,
        body: JSON.stringify({ kind: 'pointer', phase: 'up', x: 0.5, y: 0.5, width: 640, height: 1416 }),
      })).status, 200)
      assert.equal((await fetch(base + `/sessions/${session.id}/input`, {
        method: 'POST', headers,
        body: JSON.stringify({ kind: 'key', key: 'Back' }),
      })).status, 200)

      videoAbort.abort()
      await fetch(base + `/sessions/${session.id}`, { method: 'DELETE', headers: { 'x-dsh-mobile-preview': '1' } })

      assert.ok(rpcCalls.some(c => c.method === 'Gestures' && c.params?.api === 'touchDown' && c.params.args?.x === 640 && c.params.args?.y === 1416))
      assert.ok(rpcCalls.some(c => c.method === 'Gestures' && c.params?.api === 'touchMove' && c.params.args?.x === 320 && c.params.args?.y === 1416))
      assert.ok(rpcCalls.some(c => c.method === 'Gestures' && c.params?.api === 'touchUp' && c.params.args?.x === 320 && c.params.args?.y === 1416))
      assert.ok(rpcCalls.some(c => c.params?.api === 'Driver.click' && c.params.args[0] === 640 && c.params.args[1] === 1416))
      assert.ok(rpcCalls.some(c => c.params?.api === 'Driver.pressBack'))
      const logged = (await readFile(log, 'utf8')).trim().split('\n').map(line => JSON.parse(line))
      assert.ok(logged.some(args => args.includes('fport') && args.includes('rm')))
    } finally {
      for (const p of proxies.values()) p.close()
      await host.close()
      await new Promise(resolve => relay.close(resolve))
      await new Promise(resolve => agentServer.close(resolve))
      await rm(directory, { recursive: true, force: true })
    }
  })

test('startSimulator uses persistent axe serve for live touch down/move/up and parses screen ids',
  { skip: process.platform !== 'darwin' }, async () => {
    const directory = await mkdtemp(join(tmpdir(), 'mobile-sim-serve-'))
    const binary = join(directory, 'axe')
    const log = join(directory, 'serve.jsonl')
    try {
      await writeFile(binary, `#!${process.execPath}\n` + `
const { appendFileSync } = require('node:fs')
const readline = require('node:readline')
const args = process.argv.slice(2)
if (args[0] !== 'serve') process.exit(1)
process.stdout.write(JSON.stringify({ command: 'serve', data: { result: { ready: true } }, didError: false }) + '\\n')
const rl = readline.createInterface({ input: process.stdin })
rl.on('line', line => {
  appendFileSync(${JSON.stringify(log)}, JSON.stringify(line) + '\\n')
  if (line === 'displays') {
    process.stdout.write(JSON.stringify({
      command: 'displays',
      data: { result: { activeScreen: { width: 402, height: 874, scale: 3, id: 1, uuid: 'screen-uuid-1' } } },
      didError: false,
    }) + '\\n')
  } else if (line.startsWith('touch ') && line.includes('--down') && !line.includes('--contact-token')) {
    process.stdout.write(JSON.stringify({
      command: 'touch',
      data: { result: { outcome: 'completed', token: 'tok-42' } },
      didError: false,
    }) + '\\n')
  } else {
    process.stdout.write(JSON.stringify({ command: 'ok', data: { result: {} }, didError: false }) + '\\n')
  }
})
`, { mode: 0o700 })

      const udid = '00000000-0000-4000-8000-000000000001'
      const sim = await startSimulator({ serial: udid }, { axePath: binary, toolsDir: directory, simulatorStream: false })
      await sim.input({ kind: 'pointer', phase: 'down', x: 0.5, y: 0.5, width: 662, height: 1440 })
      await sim.input({ kind: 'pointer', phase: 'move', x: 0.25, y: 0.5, width: 662, height: 1440 })
      await sim.input({ kind: 'pointer', phase: 'up', x: 0.25, y: 0.5, width: 662, height: 1440 })
      await sim.input({ kind: 'key', key: 'Home' })
      await sim.close()

      const lines = (await readFile(log, 'utf8')).trim().split('\n').map(line => JSON.parse(line))
      assert.deepEqual(lines, [
        'displays',
        'touch -x 201 -y 437 --down --input-mode selected --screen-id 1 --screen-uuid screen-uuid-1',
        'touch -x 101 -y 437 --down --input-mode selected --screen-id 1 --screen-uuid screen-uuid-1 --contact-token tok-42',
        'touch -x 101 -y 437 --up --input-mode selected --screen-id 1 --screen-uuid screen-uuid-1 --contact-token tok-42',
        'button home',
      ])
    } finally {
      await rm(directory, { recursive: true, force: true })
    }
  })

test('setupAssets defines verified download targets for macOS, Windows, and Ubuntu Linux', () => {
  for (const key of ['darwin-arm64', 'darwin-x64', 'win32-x64', 'win32-arm64', 'linux-x64', 'linux-arm64']) {
    const entry = setupAssets[key]
    assert.ok(entry, `missing setupAssets for ${key}`)
    for (const tool of ['uv', 'ffmpeg']) {
      assert.match(entry[tool].url, /^https:\/\//)
      assert.match(entry[tool].sha256, /^[0-9a-f]{64}$/)
    }
  }
  assert.equal(setupAssets['linux-x64'].goIos.binary, 'ios-amd64')
  assert.equal(setupAssets['linux-arm64'].goIos.binary, 'ios-arm64')
  assert.equal(setupAssets['win32-x64'].goIos.binary, 'ios.exe')
  assert.equal(setupAssets['darwin-arm64'].goIos.binary, 'ios')
})
