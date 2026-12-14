import { randomBytes } from 'node:crypto'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { iphoneButtons } from './device-commands.js'
import { childProcess, command, ffmpegPath, goIosPath, iosTool, sleep } from './process.js'

export function xcodePhones(entries) {
  return entries.filter(item => item.simulator === false && item.platform === 'com.apple.platform.iphoneos' &&
    item.available !== false && !item.ignored).map(item => ({
    Identifier: item.identifier, DeviceName: item.name || item.modelName,
    ProductVersion: item.operatingSystemVersion?.split(' ')[0],
    ConnectionType: item.interface === 'usb' ? 'USB' : 'Network',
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

export async function iphoneDevices(config, signal) {
  const tool = iosTool(config)
  const ios = goIosPath(config)
  const sources = []
  if (tool) {
    const list = async extra => {
      const { stdout } = await command(tool.file, tool.prefix.concat(['usbmux', 'list', '--usb', ...extra]),
        { signal, timeout: 3000 })
      return JSON.parse(stdout).map(item => ({
        ...(typeof item === 'string' ? { Identifier: item } : item), ConnectionType: 'USB',
      }))
    }
    // A locked or unpaired device can fail the entire lockdown metadata query.
    sources.push(list([]).catch(() => {
      signal?.throwIfAborted()
      return list(['--simple'])
    }))
  }
  if (process.platform === 'darwin') {
    sources.push(command('/usr/bin/xcrun', ['xcdevice', 'list', '--timeout', '1'], { signal, timeout: 3000 })
      .then(({ stdout }) => xcodePhones(JSON.parse(stdout))))
  }
  if (ios) {
    sources.push(command(ios, ['list'], { signal, timeout: 3000 })
      .then(({ stdout }) => JSON.parse(stdout).deviceList || []))
  }
  const results = await Promise.allSettled(sources)
  signal?.throwIfAborted()
  const devices = mergePhones(results.flatMap(result => result.status === 'fulfilled' ? [result.value] : []))
  if (!devices.length && results[0]?.status === 'rejected' && (tool || process.platform !== 'darwin')) {
    throw results[0].reason
  }
  return devices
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

export async function startIphone(device, config, signal) {
  const tool = iosTool(config)
  if (!tool || (device.version && Number(device.version.split('.')[0]) < 27)) {
    if (!tool && !goIosPath(config)) throw new Error('请在「环境配置」中安装 iPhone 预览工具。')
    return {
      mode: 'snapshot',
      screenshot: requestSignal => iphoneScreenshot(device, config, requestSignal),
      close() {},
    }
  }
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
