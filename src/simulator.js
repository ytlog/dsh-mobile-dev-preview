import { spawn } from 'node:child_process'
import { accessSync, constants } from 'node:fs'
import { mkdtemp, readFile, rm, stat } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { basename, dirname, isAbsolute, join } from 'node:path'
import { simulatorButtons } from './device-commands.js'
import { axePath, command, executable } from './process.js'
import { managedPaths } from './tool-paths.js'

const XCRUN = '/usr/bin/xcrun'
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

export async function simulatorDevices() {
  if (process.platform !== 'darwin' || !executable(XCRUN)) return []
  try {
    const { stdout } = await command(XCRUN, ['simctl', 'list', 'devices', 'booted', '--json'], { timeout: 3000 })
    return bootedIosSimulators(JSON.parse(stdout))
  } catch {
    // Macs without a configured Xcode or runtime can still use physical devices.
    return []
  }
}

export function parseAxeVersion(output) {
  return String(output || '').trim().match(/v?(\d+\.\d+(?:\.\d+)?[a-z0-9._-]*)/i)?.[1] || undefined
}

export function parseAxeDisplays(output) {
  const text = String(output || '').trim()
  if (!text) return undefined
  try {
    const parsed = JSON.parse(text)
    const screen = parsed?.data?.result?.activeScreen
    if (screen?.width > 0 && screen?.height > 0) {
      return { width: Number(screen.width), height: Number(screen.height), scale: Number(screen.scale) || undefined }
    }
  } catch {}
  const match = text.match(/(\d+(?:\.\d+)?)\s*[x×]\s*(\d+(?:\.\d+)?)\s*pt/i)
  if (match) return { width: Number(match[1]), height: Number(match[2]) }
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

async function simctlAvailable(signal) {
  if (process.platform !== 'darwin' || !executable(XCRUN)) return false
  try {
    await command(XCRUN, ['simctl', 'help'], { signal, timeout: 2500 })
    return true
  } catch {
    signal?.throwIfAborted()
    return false
  }
}

async function simulatorMediaReadable(serial, signal) {
  try {
    const { stdout } = await command(XCRUN, ['simctl', 'getenv', serial, 'HOME'], { signal, timeout: 3000 })
    const data = stdout.trim()
    if (!isAbsolute(data) || basename(data) !== 'data' || basename(dirname(data)).toLowerCase() !== serial.toLowerCase()) {
      return false
    }
    const media = join(data, 'Media')
    const info = await stat(media)
    if (!info.isDirectory()) return false
    accessSync(media, constants.R_OK | constants.X_OK)
    return true
  } catch {
    signal?.throwIfAborted()
    return false
  }
}

async function axeVersion(axe, signal) {
  if (!axe) return undefined
  try {
    const { stdout, stderr } = await command(axe, ['--version'], { signal, timeout: 3000 })
    return parseAxeVersion(stdout || stderr)
  } catch {
    signal?.throwIfAborted()
    return undefined
  }
}

export async function simulatorCapabilities(config = {}, { target: requestedTarget, signal } = {}) {
  if (process.platform !== 'darwin') return undefined
  const paths = managedPaths(config)
  const axe = axePath(config)
  const [hasSimctl, targets, version] = await Promise.all([
    simctlAvailable(signal),
    simulatorDevices(),
    axeVersion(axe, signal),
  ])

  const axeStatus = axe ? (axe === paths.axe ? 'managed' : 'existing') : 'optional'
  const selected = (requestedTarget && targets.find(entry => entry.serial === requestedTarget)) || targets[0]

  if (!hasSimctl) {
    return {
      simctl: 'missing',
      axe: axeStatus,
      axeVersion: version,
      device: 'pending',
      target: undefined,
      targets: [],
      capabilities: {
        snapshot: 'pending',
        input: axe ? 'pending' : 'optional',
        layout: axe ? 'pending' : 'optional',
        files: 'pending',
      },
      details: {},
    }
  }

  if (!selected) {
    return {
      simctl: 'existing',
      axe: axeStatus,
      axeVersion: version,
      device: 'pending',
      target: undefined,
      targets,
      capabilities: {
        snapshot: 'pending',
        input: axe ? 'pending' : 'optional',
        layout: axe ? 'pending' : 'optional',
        files: 'pending',
      },
      details: {},
    }
  }

  const [mediaOk, display, layoutOk] = await Promise.all([
    simulatorMediaReadable(selected.serial, signal),
    axe ? command(axe, ['--output', 'json', 'displays', '--udid', selected.serial], { signal, timeout: 4500 })
      .then(({ stdout }) => parseAxeDisplays(stdout))
      .catch(() => undefined) : undefined,
    axe ? command(axe, ['describe-ui', '--minimal-keys', '--udid', selected.serial],
      { signal, timeout: 8000, maxBuffer: 8 * 1024 * 1024 })
      .then(({ stdout }) => {
        const parsed = JSON.parse(stdout)
        return Array.isArray(parsed) ? parsed.length > 0 : !!(parsed && typeof parsed === 'object')
      })
      .catch(() => false) : false,
  ])

  return {
    simctl: 'existing',
    axe: axeStatus,
    axeVersion: version,
    device: 'existing',
    target: {
      serial: selected.serial,
      name: selected.name,
      version: selected.version,
    },
    targets: targets.map(({ serial, name, version: osVersion }) => ({ serial, name, version: osVersion })),
    capabilities: {
      snapshot: 'existing',
      input: axe ? (display ? 'existing' : 'unavailable') : 'optional',
      layout: axe ? (layoutOk ? 'existing' : 'unavailable') : 'optional',
      files: mediaOk ? 'existing' : 'unavailable',
    },
    details: {
      points: display ? { width: display.width, height: display.height, scale: display.scale } : undefined,
    },
  }
}

export function startSimulator(device, config = {}) {
  const axe = axePath(config)
  let activeDown
  let cachedScreen

  async function screenshot(signal) {
    const directory = await mkdtemp(join(tmpdir(), 'dsh-simulator-'))
    const picture = join(directory, 'screen.png')
    try {
      await command(XCRUN, ['simctl', 'io', device.serial, 'screenshot', '--type=png', picture],
        { signal, timeout: 4500 })
      return await readFile(picture, { signal })
    } catch {
      signal?.throwIfAborted()
      throw new Error('无法读取 iOS 模拟器画面。请确认模拟器仍在运行。')
    } finally { await rm(directory, { recursive: true, force: true }) }
  }

  async function readDisplay(signal, expectedAspect) {
    if (cachedScreen && expectedAspect) {
      const sameOrientation = (cachedScreen.width > cachedScreen.height) === (expectedAspect > 1)
      if (sameOrientation) return cachedScreen
    } else if (cachedScreen && !expectedAspect) {
      return cachedScreen
    }
    const { stdout } = await command(axe, ['--output', 'json', 'displays', '--udid', device.serial],
      { signal, timeout: 5000 })
    const screen = parseAxeDisplays(stdout)
    if (!screen) throw new Error('无法获取 iOS 模拟器屏幕尺寸。')
    cachedScreen = screen
    return screen
  }

  const base = {
    mode: 'simulator',
    screenshot,
    close() { activeDown = undefined; cachedScreen = undefined },
  }

  if (!axe) return base

  return {
    ...base,
    buttons: Object.keys(simulatorButtons),
    async layout(signal) {
      let tree
      let screen
      try {
        const [{ stdout }, display] = await Promise.all([
          command(axe, ['describe-ui', '--minimal-keys', '--udid', device.serial],
            { signal, timeout: 12000, maxBuffer: 8 * 1024 * 1024 }),
          readDisplay(signal).catch(() => undefined),
        ])
        tree = JSON.parse(stdout)
        screen = display
      } catch {
        signal?.throwIfAborted()
        throw new Error('读取 iOS 模拟器布局超时或失败。')
      }
      const picture = await screenshot(signal).catch(() => {
        signal?.throwIfAborted()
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
      if (value.kind === 'pointer') {
        if (value.phase === 'down') {
          activeDown = { ...value, at: Date.now() }
          return
        }
        if (value.phase === 'move') return
        const down = activeDown
        activeDown = undefined
        if (!down) return
        const screen = await readDisplay(undefined, value.width / value.height)
        const args = simulatorInputArgs({ ...value, at: Date.now() }, down, screen, device.serial)
        if (!args) return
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
          await command(axe, ['key-combo', '--modifiers', '227', '--key', '25', '--udid', device.serial],
            { timeout: 6000 })
          return
        } catch {
          throw new Error('iOS 模拟器无法处理此文本输入。')
        }
      }
      const args = simulatorInputArgs(value, undefined, undefined, device.serial)
      if (!args) return
      try {
        await command(axe, args, { timeout: 6000 })
      } catch {
        throw new Error('iOS 模拟器无法处理此输入。')
      }
    },
  }
}
