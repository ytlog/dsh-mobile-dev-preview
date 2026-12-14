import { createHash } from 'node:crypto'
import { spawn } from 'node:child_process'
import { chmod, mkdir, mkdtemp, readdir, readFile, rename, rm, stat } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { simulatorButtons } from './device-commands.js'
import { axePath, command, executable } from './process.js'
import { managedPaths } from './tool-paths.js'

const XCRUN = '/usr/bin/xcrun'
const CLANG = '/usr/bin/clang'
const STREAM_SOURCE = join(dirname(fileURLToPath(import.meta.url)), 'ios-sim-stream.m')
const IOS_RUNTIME = /^com\.apple\.CoreSimulator\.SimRuntime\.iOS-(\d+(?:-\d+)*)$/u
const UUID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/iu
const SIMULATOR_KEYS = Object.freeze({
  Enter: 40,
  Escape: 41,
  Backspace: 42,
  Tab: 43,
  Delete: 76,
  ArrowRight: 79,
  ArrowLeft: 80,
  ArrowDown: 81,
  ArrowUp: 82,
})

const clampPoint = (ratio, size) => Math.max(0, Math.min(size, Math.round(ratio * size)))
let buildPromise

export function bootedIosSimulators(inventory) {
  return Object.entries(inventory.devices ?? {}).flatMap(([runtime, devices]) => {
    const version = runtime.match(IOS_RUNTIME)?.[1].replaceAll('-', '.')
    if (!version || !Array.isArray(devices)) return []
    return devices.flatMap(device => {
      if (device.state !== 'Booted' || device.isAvailable === false ||
          !UUID.test(device.udid) || typeof device.name !== 'string') return []
      return [{
        id: 'ios-simulator:' + device.udid, serial: device.udid, name: device.name + ' 模拟器',
        version, platform: 'ios', simulator: true, state: 'device',
      }]
    })
  })
}

// CoreSimulator keeps booted devices alive after Simulator.app exits. Only
// inspect on-screen Simulator windows. macOS can redact their titles, in
// which case we cannot infer which individual device owns a visible window.
const simulatorWindows = `
ObjC.import('CoreGraphics')
const list = $.CGWindowListCopyWindowInfo(1, 0)
const windows = ObjC.deepUnwrap(ObjC.castRefToObject(list))
JSON.stringify(windows.filter(w => w.kCGWindowOwnerName === 'Simulator' && w.kCGWindowLayer === 0)
  .map(w => w.kCGWindowName || null))
`

export function markBackgroundSimulators(devices, titles) {
  if (!Array.isArray(titles) || titles.some(title => !title)) return devices
  const visible = devices.filter(device => {
    const name = device.name.slice(0, -4)
    return titles.some(title => title === name || title.startsWith(name + ' (') || title.startsWith(name + ' – '))
  })
  if (titles.length && !visible.length) return devices
  return devices.map(device => visible.includes(device) ? device : { ...device, background: true })
}

export async function simulatorDevices() {
  if (process.platform !== 'darwin' || !executable(XCRUN)) return []
  try {
    const { stdout } = await command(XCRUN, ['simctl', 'list', 'devices', 'booted', '--json'], { timeout: 3000 })
    const devices = bootedIosSimulators(JSON.parse(stdout))
    if (!devices.length) return devices
    const titles = await command('/usr/bin/osascript', ['-l', 'JavaScript', '-e', simulatorWindows], { timeout: 1000 })
      .then(result => JSON.parse(result.stdout)).catch(() => undefined)
    return markBackgroundSimulators(devices, titles)
  } catch {
    // Macs without a configured Xcode or runtime can still use physical devices.
    return []
  }
}

export function parseAxeVersion(output) {
  const text = String(output || '')
  return text.match(/\bv?(\d+\.\d+(?:\.\d+)?)\b/i)?.[1] || undefined
}

export function parseAxeDisplays(output) {
  const text = String(output || '').trim()
  if (!text) return undefined
  try {
    const parsed = JSON.parse(text)
    const screen = parsed?.data?.result?.activeScreen
    if (screen?.width > 0 && screen?.height > 0) {
      return {
        width: Number(screen.width),
        height: Number(screen.height),
        scale: Number(screen.scale) || undefined,
        ...(screen.id !== undefined ? { id: Number(screen.id) } : {}),
        ...(typeof screen.uuid === 'string' && screen.uuid ? { uuid: screen.uuid } : {}),
      }
    }
  } catch {}
  const match = text.match(/(\d+(?:\.\d+)?)\s*[x×]\s*(\d+(?:\.\d+)?)\s*pt/i)
  if (match) return { width: Number(match[1]), height: Number(match[2]) }
}

async function axeVersion(axe, signal) {
  if (!axe) return undefined
  try {
    const { stdout, stderr } = await command(axe, ['--version'], { signal, timeout: 3000 })
    return parseAxeVersion(stdout || stderr)
  } catch {
    signal?.throwIfAborted()
  }
}

export async function simulatorCapabilities(config = {}, { target: requestedTarget, signal } = {}) {
  if (process.platform !== 'darwin') return undefined
  const hasSimctl = !!executable(XCRUN)
  const hasClang = !!(executable(CLANG) || executable('clang'))
  const streamStatus = hasSimctl && hasClang && config.simulatorStream !== false ? 'existing' : 'optional'
  const axe = axePath(config)
  const managedAxe = managedPaths(config).axe
  const axeStatus = axe ? (axe === managedAxe ? 'managed' : 'existing') : 'optional'
  const [devices, version] = await Promise.all([
    hasSimctl ? simulatorDevices() : [],
    axeVersion(axe, signal),
  ])
  const targets = devices.map(device => ({
    serial: device.serial,
    name: device.name,
    version: device.version,
    background: device.background,
    state: device.state,
  }))
  const selected = (requestedTarget && targets.find(entry => entry.serial === requestedTarget)) || targets[0]
  if (!hasSimctl) {
    return {
      simctl: 'missing',
      stream: streamStatus,
      axe: axeStatus,
      axeVersion: version,
      device: 'pending',
      target: undefined,
      targets: [],
      capabilities: { snapshot: 'unavailable', input: 'pending', layout: 'pending', files: 'unavailable' },
      details: {},
    }
  }
  if (!selected) {
    return {
      simctl: 'existing',
      stream: streamStatus,
      axe: axeStatus,
      axeVersion: version,
      device: 'pending',
      target: undefined,
      targets: [],
      capabilities: { snapshot: 'pending', input: 'pending', layout: 'pending', files: 'pending' },
      details: {},
    }
  }
  const native = axe ? null : await startNativeInput(selected.serial, config, signal)
  native?.close()
  let points
  if (axe) {
    try {
      const { stdout } = await command(axe, ['--output', 'json', 'displays', '--udid', selected.serial],
        { signal, timeout: 4000 })
      points = parseAxeDisplays(stdout)
    } catch {
      signal?.throwIfAborted()
    }
  }
  return {
    simctl: 'existing',
    stream: streamStatus,
    axe: axeStatus,
    axeVersion: version,
    device: 'existing',
    target: selected,
    targets,
    capabilities: {
      snapshot: 'existing',
      input: axe || native ? 'existing' : 'optional',
      layout: axe ? 'existing' : 'optional',
      files: 'existing',
    },
    details: { points },
  }
}

export function simulatorInputArgs(input, down, screen, serial) {
  if (input.kind === 'pointer') {
    if (input.phase !== 'up' || !down) return null
    if (!(screen?.width > 0 && screen?.height > 0)) throw new Error('无法获取 iOS 模拟器屏幕尺寸。')
    const x1 = clampPoint(down.x, screen.width)
    const y1 = clampPoint(down.y, screen.height)
    const x2 = clampPoint(input.x, screen.width)
    const y2 = clampPoint(input.y, screen.height)
    const distance = Math.hypot(x2 - x1, y2 - y1)
    const elapsed = Math.max(80, Math.min(3000, (input.at ?? Date.now()) - (down.at ?? Date.now())))
    if (distance >= 8) {
      const duration = (Math.max(120, Math.min(1500, elapsed)) / 1000).toFixed(2)
      return ['swipe', '--start-x', String(x1), '--start-y', String(y1),
        '--end-x', String(x2), '--end-y', String(y2), '--duration', duration, '--udid', serial]
    }
    if (elapsed >= 550) {
      const hold = (Math.max(550, Math.min(3000, elapsed)) / 1000).toFixed(2)
      return ['tap', '-x', String(x1), '-y', String(y1), '--hold', hold, '--udid', serial]
    }
    return ['tap', '-x', String(x1), '-y', String(y1), '--udid', serial]
  }
  if (input.kind === 'key') {
    if (Object.hasOwn(simulatorButtons, input.key)) {
      return ['button', simulatorButtons[input.key], '--udid', serial]
    }
    if (Object.hasOwn(SIMULATOR_KEYS, input.key)) {
      return ['key', String(SIMULATOR_KEYS[input.key]), '--udid', serial]
    }
    throw new Error('该按键不受支持。')
  }
  if (input.kind === 'text') {
    const cleaned = input.text.replaceAll('\0', '')
    if (!cleaned) return null
    return ['type', cleaned, '--udid', serial]
  }
  throw new Error('无法识别该设备输入。')
}

function pbcopy(serial, text, signal) {
  return new Promise((resolve, reject) => {
    const child = spawn(XCRUN, ['simctl', 'pbcopy', serial], { stdio: ['pipe', 'ignore', 'pipe'], signal })
    let stderr = ''
    child.stderr.on('data', chunk => { stderr += chunk.toString() })
    child.on('error', reject)
    child.once('close', code => code === 0 ? resolve() : reject(new Error(stderr.trim() || 'pbcopy failed')))
    child.stdin.end(text)
  })
}

async function ensureSimStreamBinary(config, signal) {
  if (process.platform !== 'darwin') return undefined
  const clang = executable(CLANG) || executable('clang')
  if (!clang) return undefined
  const source = await readFile(STREAM_SOURCE, { signal }).catch(() => undefined)
  if (!source) return undefined
  const hash = createHash('sha256').update(source).digest('hex').slice(0, 12)
  const cacheDir = managedPaths(config).root
  const target = join(cacheDir, `ios-sim-stream-${hash}`)
  try {
    const info = await stat(target)
    if (info.isFile() && info.size > 0) return target
  } catch {}

  if (!buildPromise) {
    buildPromise = (async () => {
      let destDir = cacheDir
      try {
        await mkdir(destDir, { recursive: true })
      } catch {
        destDir = tmpdir()
      }
      const outPath = join(destDir, `ios-sim-stream-${hash}`)
      try {
        const info = await stat(outPath)
        if (info.isFile() && info.size > 0) return outPath
      } catch {}
      const staging = join(destDir, `ios-sim-stream-${hash}-${process.pid}-${Date.now()}`)
      try {
        await command(clang, [
          '-O2', '-fobjc-arc',
          '-framework', 'Foundation',
          '-framework', 'CoreGraphics',
          '-framework', 'IOSurface',
          '-framework', 'CoreVideo',
          '-framework', 'CoreMedia',
          '-framework', 'VideoToolbox',
          STREAM_SOURCE, '-o', staging,
        ], { timeout: 20000 })
        await chmod(staging, 0o755)
        await rename(staging, outPath).catch(async () => {
          await rm(staging, { force: true }).catch(() => {})
        })
        // Prune stale cached binaries from previous ios-sim-stream.m versions.
        const keep = `ios-sim-stream-${hash}`
        const existing = await readdir(destDir).catch(() => [])
        for (const name of existing) {
          if (name.startsWith('ios-sim-stream-') && name !== keep) {
            await rm(join(destDir, name), { force: true }).catch(() => {})
          }
        }
        return outPath
      } catch {
        await rm(staging, { force: true }).catch(() => {})
        return undefined
      }
    })().finally(() => { buildPromise = undefined })
  }
  return buildPromise
}

async function startSimulatorStream(serial, config, signal) {
  if (process.platform !== 'darwin' || config.simulatorStream === false) return null
  const binary = await ensureSimStreamBinary(config, signal)
  if (!binary) return null
  signal?.throwIfAborted()

  const child = spawn(binary, [serial], { stdio: ['ignore', 'pipe', 'pipe'] })
  const stopped = new Promise(resolve => child.once('close', resolve))

  function stop() {
    if (child.exitCode === null && child.signalCode === null) child.kill('SIGTERM')
  }

  try {
    await new Promise((resolve, reject) => {
      let settled = false
      let initial = Buffer.alloc(0)
      const timer = setTimeout(() => fail(new Error('iOS 模拟器视频流启动超时。')), 2500)
      const onAbort = () => fail(signal.reason || new Error('预览请求已取消。'))
      signal?.addEventListener('abort', onAbort, { once: true })

      function cleanup() {
        clearTimeout(timer)
        signal?.removeEventListener('abort', onAbort)
        child.stdout.off('data', onData)
        child.off('error', onError)
        child.off('close', onClose)
      }
      function fail(error) {
        if (settled) return
        settled = true
        cleanup()
        reject(error)
      }
      function onError(error) { fail(error) }
      function onClose() { fail(new Error('iOS 模拟器视频流进程已退出。')) }
      function onData(chunk) {
        initial = initial.length ? Buffer.concat([initial, chunk]) : chunk
        if (initial.length < 4) return
        if (initial.subarray(0, 4).toString('ascii') !== 'h264') {
          fail(new Error('iOS 模拟器未输出 H.264 流。'))
          return
        }
        settled = true
        cleanup()
        child.stdout.pause()
        child.stdout.unshift(initial)
        resolve()
      }

      child.stdout.on('data', onData)
      child.once('error', onError)
      child.once('close', onClose)
    })

    return {
      video: child.stdout,
      ended: stopped,
      async close() {
        stop()
        child.stdout.destroy()
        await Promise.race([stopped, new Promise(resolve => setTimeout(resolve, 600))])
      },
    }
  } catch {
    stop()
    signal?.throwIfAborted()
    return null
  }
}

async function startAxeServe(axe, serial, signal) {
  const child = spawn(axe, ['serve', '--udid', serial], { stdio: ['pipe', 'pipe', 'pipe'] })
  let buffer = ''
  let pending
  let closed = false

  function failPending(error) {
    if (!pending) return
    const current = pending
    pending = undefined
    clearTimeout(current.timer)
    current.reject(error)
  }

  function close() {
    if (closed) return
    closed = true
    failPending(new Error('AXe serve 已关闭。'))
    try { child.stdin.end() } catch {}
    if (child.exitCode === null && child.signalCode === null) child.kill('SIGTERM')
  }

  function pump() {
    if (!pending) return
    const newline = buffer.indexOf('\n')
    if (newline < 0) return
    const line = buffer.slice(0, newline).trim()
    buffer = buffer.slice(newline + 1)
    if (!line) { pump(); return }
    const current = pending
    pending = undefined
    clearTimeout(current.timer)
    current.resolve(line)
  }

  child.stdout.on('data', chunk => {
    buffer += chunk.toString('utf8')
    pump()
  })
  child.on('error', error => {
    closed = true
    failPending(error)
  })
  child.on('close', () => {
    closed = true
    failPending(new Error('AXe serve 已退出。'))
  })

  function readLine(timeoutMs = 3000) {
    return new Promise((resolve, reject) => {
      if (closed) return reject(new Error('AXe serve 未运行。'))
      const timer = setTimeout(() => {
        if (pending) {
          const current = pending
          pending = undefined
          current.reject(new Error('AXe serve 响应超时。'))
        }
      }, timeoutMs)
      pending = { resolve, reject, timer }
      pump()
    })
  }

  try {
    const onAbort = () => close()
    signal?.addEventListener('abort', onAbort, { once: true })
    let readyLine
    try {
      readyLine = await readLine(2500)
    } finally {
      signal?.removeEventListener('abort', onAbort)
    }
    const ready = JSON.parse(readyLine)
    if (ready?.didError || !ready?.data?.result?.ready) {
      close()
      return null
    }
  } catch {
    close()
    return null
  }

  let queue = Promise.resolve()
  function runLine(line, timeoutMs = 6000) {
    const task = queue.catch(() => {}).then(async () => {
      if (closed) throw new Error('AXe serve 已关闭。')
      child.stdin.write(line + '\n')
      const raw = await readLine(timeoutMs)
      const parsed = JSON.parse(raw)
      if (parsed?.didError) throw new Error(parsed.error?.message || 'AXe 命令执行失败。')
      return parsed
    })
    queue = task
    return task
  }

  return {
    get alive() { return !closed },
    runLine,
    close,
  }
}

// Keep native HID separate from the encoder. A missing runtime service should
// only disable native input, never interrupt an otherwise usable video stream.
async function startNativeInput(serial, config, signal) {
  if (process.platform !== 'darwin' || config.simulatorStream === false) return null
  const binary = await ensureSimStreamBinary(config, signal)
  if (!binary) return null
  signal?.throwIfAborted()
  const child = spawn(binary, [serial, '--input'], { stdio: ['pipe', 'pipe', 'ignore'] })
  const close = () => child.kill()
  signal?.addEventListener('abort', close, { once: true })
  child.once('close', () => signal?.removeEventListener('abort', close))
  child.stdin.on('error', close)
  const ready = await new Promise(resolve => {
    const timer = setTimeout(() => done(false), 1800)
    const cancel = () => done(false)
    function done(ok) {
      clearTimeout(timer)
      signal?.removeEventListener('abort', cancel)
      resolve(ok)
    }
    signal?.addEventListener('abort', cancel, { once: true })
    child.once('error', cancel)
    child.once('close', cancel)
    child.stdout.once('data', chunk => done(chunk.toString().trim() === 'ready'))
  })
  if (!ready) {
    close()
    return null
  }

  function write(line) {
    if (!child.stdin.writable) throw new Error('模拟器输入服务已断开，请重新连接。')
    return new Promise((resolve, reject) => {
      child.stdin.write(line + '\n', error => error ? reject(error) : resolve())
    })
  }

  return {
    close,
    get alive() { return child.stdin.writable },
    async input(value) {
      if (value.kind === 'pointer') {
        return write(`touch ${value.phase === 'up' ? 2 : 1} ${clampPoint(value.x, 65535)} ${clampPoint(value.y, 65535)}`)
      }
      if (value.kind === 'text') {
        const text = value.text.replaceAll('\0', '')
        if (!text) return
        await pbcopy(serial, text, signal)
        return write('key 1 227\nkey 1 25\nkey 2 25\nkey 2 227')
      }
      const button = value.key === 'Home' ? 64 : value.key === 'Lock' ? 48 : undefined
      if (button) {
        await write('button 1 ' + button)
        await new Promise(resolve => setTimeout(resolve, 60))
        return write('button 2 ' + button)
      }
      if (!Object.hasOwn(SIMULATOR_KEYS, value.key)) throw new Error('该按键不受支持。')
      const code = SIMULATOR_KEYS[value.key]
      return write(`key 1 ${code}\nkey 2 ${code}`)
    },
  }
}

export async function startSimulator(device, config = {}, signal) {
  const axe = axePath(config)
  let activeDown
  let activeTouch
  let cachedScreen
  let closed = false

  const [stream, initialServe, native] = await Promise.all([
    startSimulatorStream(device.serial, config, signal),
    axe ? startAxeServe(axe, device.serial, signal) : null,
    startNativeInput(device.serial, config, signal),
  ])
  let serve = initialServe
  const supportsServe = !!initialServe

  async function activeServe() {
    if (closed || !axe || !supportsServe) return null
    if (serve?.alive) return serve
    serve = await startAxeServe(axe, device.serial).catch(() => null)
    return serve?.alive ? serve : null
  }

  async function screenshot(requestSignal) {
    const directory = await mkdtemp(join(tmpdir(), 'dsh-simulator-'))
    const picture = join(directory, 'screen.png')
    try {
      await command(XCRUN, ['simctl', 'io', device.serial, 'screenshot', '--type=png', picture],
        { signal: requestSignal, timeout: 4500 })
      return await readFile(picture, { signal: requestSignal })
    } catch {
      requestSignal?.throwIfAborted()
      throw new Error('无法读取 iOS 模拟器画面。请确认模拟器仍在运行。')
    } finally { await rm(directory, { recursive: true, force: true }) }
  }

  let displayPending

  async function readDisplay(requestSignal, expectedAspect) {
    if (cachedScreen && expectedAspect) {
      const sameOrientation = (cachedScreen.width > cachedScreen.height) === (expectedAspect > 1)
      if (sameOrientation) return cachedScreen
    } else if (cachedScreen && !expectedAspect) {
      return cachedScreen
    }
    if (displayPending) return displayPending
    displayPending = (async () => {
      const runner = await activeServe()
      if (runner) {
        try {
          const result = await runner.runLine('displays', 4000)
          const screen = parseAxeDisplays(JSON.stringify(result))
          if (screen) {
            cachedScreen = screen
            return screen
          }
        } catch {}
      }
      const { stdout } = await command(axe, ['--output', 'json', 'displays', '--udid', device.serial],
        { signal: requestSignal, timeout: 5000 })
      const screen = parseAxeDisplays(stdout)
      if (!screen) throw new Error('无法获取 iOS 模拟器屏幕尺寸。')
      cachedScreen = screen
      return screen
    })().finally(() => { displayPending = undefined })
    return displayPending
  }

  // Pre-warm display dimensions so the first tap skips an extra round-trip.
  if (serve?.alive) void readDisplay(signal).catch(() => {})

  async function close() {
    closed = true
    activeDown = undefined
    activeTouch = undefined
    cachedScreen = undefined
    native?.close()
    serve?.close()
    await stream?.close().catch(() => {})
  }

  const base = {
    mode: stream ? 'simulator-stream' : 'simulator',
    ...(stream ? { video: stream.video, ended: stream.ended } : { screenshot }),
    close,
  }

  if (!axe) return native ? { ...base, buttons: Object.keys(simulatorButtons), input: native.input } : base

  return {
    ...base,
    buttons: Object.keys(simulatorButtons),
    async layout(requestSignal) {
      let tree
      let screen
      try {
        const runner = await activeServe()
        const describePromise = runner
          ? runner.runLine('describe-ui --minimal-keys', 12000)
            .then(result => result?.data?.result ?? result?.data ?? result)
            .catch(async () => {
              const { stdout } = await command(axe, ['describe-ui', '--minimal-keys', '--udid', device.serial],
                { signal: requestSignal, timeout: 12000, maxBuffer: 8 * 1024 * 1024 })
              return JSON.parse(stdout)
            })
          : command(axe, ['describe-ui', '--minimal-keys', '--udid', device.serial],
            { signal: requestSignal, timeout: 12000, maxBuffer: 8 * 1024 * 1024 })
            .then(({ stdout }) => JSON.parse(stdout))
        const [parsedTree, display] = await Promise.all([
          describePromise,
          readDisplay(requestSignal).catch(() => undefined),
        ])
        tree = parsedTree
        screen = display
      } catch {
        requestSignal?.throwIfAborted()
        throw new Error('读取 iOS 模拟器布局超时或失败。')
      }
      const picture = await screenshot(requestSignal).catch(() => {
        requestSignal?.throwIfAborted()
        throw new Error('无法取得用于核对布局的 iOS 模拟器画面。')
      })
      return {
        format: 'ios-simulator',
        tree,
        points: screen ? { width: screen.width, height: screen.height } : undefined,
        picture: picture.toString('base64'),
        mime: 'image/png',
      }
    },
    async input(value) {
      if (native?.alive && value.kind === 'pointer') return native.input(value)
      if (value.kind === 'pointer') {
        if (value.phase === 'down') {
          activeDown = { ...value, at: Date.now() }
          activeTouch = undefined
          const runner = await activeServe()
          if (runner) {
            try {
              const screen = await readDisplay(undefined, value.width / value.height)
              if (screen.id !== undefined && screen.uuid) {
                const x = clampPoint(value.x, screen.width)
                const y = clampPoint(value.y, screen.height)
                const res = await runner.runLine(
                  `touch -x ${x} -y ${y} --down --input-mode selected --screen-id ${screen.id} --screen-uuid ${screen.uuid}`,
                  4000,
                )
                const token = res?.data?.result?.token
                if (token) activeTouch = { token, screen }
              }
            } catch {}
          }
          return
        }
        if (value.phase === 'move') {
          const runner = activeTouch ? await activeServe() : null
          if (activeTouch && runner) {
            const { token, screen } = activeTouch
            const x = clampPoint(value.x, screen.width)
            const y = clampPoint(value.y, screen.height)
            try {
              await runner.runLine(
                `touch -x ${x} -y ${y} --down --input-mode selected --screen-id ${screen.id} --screen-uuid ${screen.uuid} --contact-token ${token}`,
                3000,
              )
            } catch {}
          }
          return
        }
        const down = activeDown
        const touch = activeTouch
        activeDown = undefined
        activeTouch = undefined
        const runner = await activeServe()
        if (touch && runner) {
          const { token, screen } = touch
          const x = clampPoint(value.x, screen.width)
          const y = clampPoint(value.y, screen.height)
          try {
            await runner.runLine(
              `touch -x ${x} -y ${y} --up --input-mode selected --screen-id ${screen.id} --screen-uuid ${screen.uuid} --contact-token ${token}`,
              4000,
            )
            return
          } catch {}
        }
        if (!down) return
        const screen = await readDisplay(undefined, value.width / value.height)
        const args = simulatorInputArgs({ ...value, at: Date.now() }, down, screen, device.serial)
        if (!args) return
        if (runner) {
          try {
            await runner.runLine(args.slice(0, -2).join(' '), 6000)
            return
          } catch {}
        }
        try {
          await command(axe, args, { timeout: 6000 })
        } catch {
          throw new Error('iOS 模拟器无法处理此触控操作。')
        }
        return
      }
      if (value.kind === 'text') {
        const cleaned = value.text.replaceAll('\0', '')
        if (!cleaned) return
        const ascii = /^[\x20-\x7e\n\t]+$/u.test(cleaned)
        if (ascii) {
          try {
            await command(axe, ['type', cleaned, '--udid', device.serial], { timeout: 8000 })
            return
          } catch {}
        }
        try {
          await pbcopy(device.serial, cleaned)
          const runner = await activeServe()
          if (runner) {
            await runner.runLine('key-combo --modifiers 227 --key 25', 6000)
          } else {
            await command(axe, ['key-combo', '--modifiers', '227', '--key', '25', '--udid', device.serial],
              { timeout: 6000 })
          }
          return
        } catch {
          throw new Error('iOS 模拟器无法处理此文本输入。')
        }
      }
      const args = simulatorInputArgs(value, undefined, undefined, device.serial)
      if (!args) return
      const runner = await activeServe()
      if (runner) {
        try {
          await runner.runLine(args.slice(0, -2).join(' '), 6000)
          return
        } catch {}
      }
      try {
        await command(axe, args, { timeout: 6000 })
      } catch {
        throw new Error('iOS 模拟器无法处理此输入。')
      }
    },
  }
}
