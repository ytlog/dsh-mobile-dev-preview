import { randomBytes } from 'node:crypto'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawn } from 'node:child_process'
import { createInterface } from 'node:readline'
import { fileURLToPath } from 'node:url'
import { iphoneButtons, wdaButtons } from './device-commands.js'
import { childProcess, command, ffmpegPath, goIosPath, iosTool, sleep } from './process.js'

export function xcodePhones(entries) {
  return entries.filter(item => item.simulator === false && item.platform === 'com.apple.platform.iphoneos' &&
    item.available === true && item.interface === 'usb' && !item.ignored).map(item => ({
    Identifier: item.identifier, DeviceName: item.name || item.modelName,
    ProductVersion: item.operatingSystemVersion?.split(' ')[0],
    ConnectionType: 'USB',
  }))
}

export function mergePhones(sources) {
  const phones = new Map()
  for (const source of sources) {
    for (const entry of source) {
      const info = typeof entry === 'string' ? { Identifier: entry } : entry
      const serial = info?.UniqueDeviceID || info?.Identifier || info?.UDID
      if (typeof serial !== 'string' || !/^[a-z0-9-]+$/i.test(serial)) continue
      const key = serial.toLowerCase().replaceAll('-', '')
      const phone = phones.get(key) || { id: 'ios:' + serial, serial, platform: 'ios', state: 'device' }
      phone.name ||= info.DeviceName || info.ProductType
      phone.version ||= info.ProductVersion
      if (info.ConnectionType === 'USB') phone.usb = true
      phones.set(key, phone)
    }
  }
  return [...phones.values()].map(phone => ({ ...phone, name: phone.name || 'iPhone' }))
}

// USB inventory decides presence. Xcode may keep paired Wi-Fi devices after
// unplugging, and go-ios list does not distinguish the transport.
export function connectedPhones(usb, xcode, goIos) {
  if (usb === undefined) return mergePhones([xcode ?? goIos ?? []])
  const connected = new Set(mergePhones([usb]).map(phone => phone.id))
  return mergePhones([usb, xcode ?? []]).filter(phone => connected.has(phone.id))
}

export async function iphoneDevices(config, signal) {
  const tool = iosTool(config)
  const ios = goIosPath(config)
  const list = async extra => {
    const { stdout } = await command(tool.file, tool.prefix.concat(['usbmux', 'list', '--usb', ...extra]),
      { signal, timeout: 3000 })
    return JSON.parse(stdout).map(item => ({
      ...(typeof item === 'string' ? { Identifier: item } : item), ConnectionType: 'USB',
    }))
  }
  let usb, usbError
  if (tool) {
    try {
      usb = await list([]).catch(() => {
        signal?.throwIfAborted()
        return list(['--simple'])
      })
      // A complete USB inventory (including zero phones) needs no Xcode scan.
      if (usb.every(item => item.ProductVersion && item.DeviceName)) return connectedPhones(usb)
    } catch (error) {
      signal?.throwIfAborted()
      usbError = error
    }
  }
  if (process.platform === 'darwin') {
    try {
      const { stdout } = await command('/usr/bin/xcrun', ['xcdevice', 'list', '--timeout', '1'],
        { signal, timeout: 3000 })
      return connectedPhones(usb, xcodePhones(JSON.parse(stdout)))
    } catch {
      signal?.throwIfAborted()
    }
  }
  if (usb) return connectedPhones(usb)
  if (ios) {
    const { stdout } = await command(ios, ['list'], { signal, timeout: 3000 })
    return connectedPhones(undefined, undefined, JSON.parse(stdout).deviceList)
  }
  if (usbError) throw usbError
  return []
}

async function freePort() {
  const server = createServer()
  return await new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address()
      server.close(error => error ? reject(error) : resolve(port))
    })
  })
}

export async function iphoneScreenshot(device, config, signal) {
  const ios = goIosPath(config)
  const tool = iosTool(config)
  if (!ios && !tool) throw new Error('请在「环境配置」中安装 iPhone 预览工具。')
  const directory = await mkdtemp(join(tmpdir(), 'dsh-mobile-'))
  try {
    const path = join(directory, 'frame.png')
    if (tool) {
      try {
        await command(tool.file, tool.prefix.concat(['developer', 'dvt', 'screenshot', '--udid', device.serial, path]),
          { signal, timeout: 15000 })
        return await readFile(path)
      } catch (error) {
        signal?.throwIfAborted()
        if (!ios) throw new Error('iPhone 截图失败，请检查信任、开发者模式和开发者镜像。', { cause: error })
      }
    }
    await command(ios, ['screenshot', '--udid=' + device.serial, '--output=' + path], { signal })
    return await readFile(path)
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
}

const previewScript = fileURLToPath(new URL('./ios-preview.py', import.meta.url))

async function instrumentsPreview(device, tool, signal) {
  // The bundled runtime exposes the Python APIs in addition to the CLI.
  if (!tool?.prefix.includes('-m')) return null
  const major = Number.parseInt(device.version, 10) || 17
  const child = spawn(tool.file, ['-I', '-B', previewScript, device.serial, String(major)],
    { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true })
  const ended = new Promise(resolve => child.once('close', resolve))
  let pending, layoutReply, control
  const controls = Promise.withResolvers()
  const lines = createInterface({ input: child.stderr })
  function finish(value) {
    pending?.(value)
    pending = undefined
  }
  function close() {
    finish(null)
    if (child.exitCode === null && child.signalCode === null) child.kill()
    child.stdout.destroy()
  }
  function receive(timeout) {
    return new Promise(resolve => {
      const timer = setTimeout(() => { finish(null); close() }, timeout)
      pending = value => { clearTimeout(timer); resolve(value) }
    })
  }
  child.once('error', close)
  child.stdin.on('error', close)
  lines.on('line', line => {
    if (['MDP wda', 'MDP hid', 'MDP view'].includes(line)) controls.resolve(line.slice(4))
    else if (line.startsWith('MDP layout ')) layoutReply?.(line.slice(11))
    else if (line.startsWith('MDP ')) finish(line.slice(4))
  })
  signal?.addEventListener('abort', close, { once: true })
  ended.then(() => {
    controls.resolve('view')
    layoutReply?.(null)
    finish(null)
    signal?.removeEventListener('abort', close)
  })
  const ready = await receive(25000)
  signal?.throwIfAborted()
  if (ready !== 'video') {
    close()
    return null
  }
  const stream = {
    mode: 'iphone-stream', video: child.stdout, ended,
    async close() {
      if (control === 'wda' && child.stdin.writable) {
        child.stdin.end('close\n')
        child.stdout.resume()
        await Promise.race([ended, sleep(1500)])
      }
      close()
    },
  }
  async function layout(requestSignal) {
    requestSignal.throwIfAborted()
    if (layoutReply || !child.stdin.writable) throw new Error('正在读取设备布局。')
    const raw = await new Promise(resolve => {
      const timer = setTimeout(() => layoutReply?.(null), 11000)
      layoutReply = line => {
        clearTimeout(timer)
        layoutReply = undefined
        resolve(line)
      }
      child.stdin.write('layout\n')
    })
    requestSignal.throwIfAborted()
    const capture = JSON.parse(raw)
    if (!capture) throw new Error('当前页面未提供可读取的系统布局。')
    return capture
  }
  // Deliver frames while WDA/HID discovery is still pending. The host
  // advertises input only once the selected phone has confirmed support.
  stream.controlsReady = controls.promise.then(kind => {
    control = kind
    if (kind === 'view') return
    signal?.removeEventListener('abort', close)
    const buttons = Object.keys(kind === 'wda' ? wdaButtons : iphoneButtons)
    stream.buttons = buttons
    if (kind === 'wda') stream.layout = layout
    stream.input = async value => {
      if (value.kind !== 'pointer' && !(value.kind === 'key' && buttons.includes(value.key))) {
        throw new Error('iPhone 无法处理此输入。')
      }
      if (!child.stdin.writable || pending) throw new Error('设备输入繁忙。')
      const result = receive(layoutReply ? 15000 : 5000)
      child.stdin.write(JSON.stringify(value) + '\n')
      if (await result !== 'ok') throw new Error('iPhone 无法处理此输入。')
    }
  })
  return stream
}

export async function startIphone(device, config, signal, compatibility = false) {
  signal?.throwIfAborted()
  const tool = iosTool(config)
  if (compatibility || !tool || (device.version && Number(device.version.split('.')[0]) < 27)) {
    if (!tool && !goIosPath(config)) throw new Error('请在「环境配置」中安装 iPhone 预览工具。')
    const preview = await instrumentsPreview(device, tool, signal)
    if (preview) return preview
    return {
      mode: 'iphone-refresh',
      screenshot: requestSignal => iphoneScreenshot(device, config, requestSignal),
      close() {},
    }
  }
  return startDisplay(device, config, tool, signal, true)
}

export async function mountIphoneImage(device, tool, signal) {
  try {
    await command(tool.file, [...tool.prefix, 'mounter', 'auto-mount', '--udid=' + device.serial],
      { signal, timeout: 180000 })
  } catch (error) {
    signal.throwIfAborted()
    if (/developer[ _-]?mode/i.test(error.stderr || '')) throw new Error('请在 iPhone 上打开开发者模式。')
    throw new Error('无法准备 iPhone，请检查 USB 连接和网络后重试。')
  }
}

async function startDisplay(device, config, tool, signal, canMount) {
  const port = await freePort()
  const password = randomBytes(24).toString('hex')
  const authorization = 'Basic ' + Buffer.from('dsh:' + password).toString('base64')
  signal.throwIfAborted()
  const processHandle = childProcess(tool.file, tool.prefix.concat([
    'developer', 'core-device', 'display', 'serve-web', '--udid', device.serial,
    '--bind', '127.0.0.1', '--http-port', String(port), '--password', password, '--no-audio',
  ]))
  const request = (path, options = {}) => fetch('http://127.0.0.1:' + port + path, {
    redirect: 'error',
    ...options,
    headers: { Authorization: authorization, ...options.headers },
  })
  try {
    const deadline = Date.now() + 25000
    let ready = false
    while (Date.now() < deadline && !processHandle.ended) {
      signal.throwIfAborted()
      try {
        const response = await request('/', { signal: AbortSignal.any([signal, AbortSignal.timeout(500)]) })
        await response.body?.cancel()
        if (response.ok) { ready = true; break }
      } catch {}
      await sleep(180)
    }
    if (!ready) {
      const detail = processHandle.output().replaceAll(password, '[hidden]')
      if (/DeveloperDiskImage/i.test(detail) && /none is mounted|mounter auto-mount/i.test(detail)) {
        processHandle.stop()
        signal.throwIfAborted()
        if (!canMount || !device.usb) {
          throw new Error('iPhone 开发者镜像未挂载。请用 USB 连接并解锁手机，在「环境配置」中点击「准备 iPhone」。')
        }
        await mountIphoneImage(device, tool, signal)
        return startDisplay(device, config, tool, signal, false)
      }
      throw new Error(detail.split(/\r?\n/).slice(-3).join('\n') || 'iPhone 采集服务启动失败。请检查开发者模式和开发者镜像。')
    }
    let keys = new Set()
    return {
      mode: 'coredevice',
      buttons: Object.keys(iphoneButtons),
      ended: processHandle.stopped,
      hasH264Fallback: !!ffmpegPath(config),
      request,
      async input(input) {
        let path, body
        if (input.kind === 'pointer') {
          path = '/touch'
          body = { type: input.phase === 'up' ? 'release' : 'contact',
            x: Math.round(input.x * 65535), y: Math.round(input.y * 65535) }
        } else if (input.kind === 'hid') {
          path = '/key'
          keys = new Set(input.usages)
          body = { usages: [...keys] }
        } else if (input.kind === 'key' && Object.hasOwn(iphoneButtons, input.key)) {
          path = '/button'
          body = { name: iphoneButtons[input.key] }
        } else {
          throw new Error('iPhone 无法处理此输入。')
        }
        const response = await request(path, { method: 'POST', body: JSON.stringify(body),
          headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(2500) })
        await response.body?.cancel()
        if (!response.ok) throw new Error('iPhone 输入失败，状态 ' + response.status)
      },
      async close() {
        if (keys.size && !processHandle.ended) {
          await request('/key', { method: 'POST', body: '{"usages":[]}', signal: AbortSignal.timeout(600) })
            .then(response => response.body?.cancel(), () => {}).catch(() => {})
        }
        processHandle.stop()
        await Promise.race([processHandle.stopped, sleep(1000)])
      },
    }
  } catch (error) {
    processHandle.stop()
    throw error
  }
}
