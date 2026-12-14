import { randomBytes } from 'node:crypto'
import { mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises'
import { createConnection, createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Readable } from 'node:stream'
import { inflateRawSync } from 'node:zlib'
import { harmonyButtons } from './device-commands.js'
import { command, harmonyAgentSource, hdcPath, sleep } from './process.js'
import { managedPaths } from './tool-paths.js'

const HARMONY_KEYS = Object.freeze({
  ...harmonyButtons,
  ArrowUp: '2012',
  ArrowDown: '2013',
  ArrowLeft: '2014',
  ArrowRight: '2015',
  Tab: '2049',
  Enter: '2054',
  Backspace: '2055',
  Escape: '2070',
  Delete: '2071',
})

const HARMONY_RPC_KEYS = Object.freeze({
  Home: 1,
  Power: 18,
  VolumeUp: 16,
  VolumeDown: 17,
  VolumeMute: 22,
  ArrowUp: 2012,
  ArrowDown: 2013,
  ArrowLeft: 2014,
  ArrowRight: 2015,
  Tab: 2049,
  Enter: 2054,
  Backspace: 2055,
  Escape: 2070,
  Delete: 2071,
})

const UITEST_RPC_HEAD = Buffer.from('_uitestkit_rpc_message_head_')
const UITEST_RPC_TAIL = Buffer.from('_uitestkit_rpc_message_tail_')
const UITEST_MODULE = 'com.ohos.devicetest.hypiumApiHelper'
const REMOTE_AGENT_PATH = '/data/local/tmp/agent.so'
const JPEG_SOI = Buffer.from([0xff, 0xd8, 0xff])
const MAX_STREAM_BUFFER = 8 * 1024 * 1024

const HARMONY_PROBE_SCRIPT = [
  'model=$(param get const.product.model 2>/dev/null) || model=""',
  'version=$(param get const.product.software.version 2>/dev/null) || version=""',
  'if [ -z "$version" ]; then version=$(param get const.ohos.fullname 2>/dev/null) || version=""; fi',
  'api=$(param get const.ohos.apiversion 2>/dev/null) || api=""',
  'snapshot=0; if command -v snapshot_display >/dev/null 2>&1 || [ -x /system/bin/snapshot_display ]; then snapshot=1; fi',
  'uitest=0; if command -v uitest >/dev/null 2>&1 || [ -x /system/bin/uitest ]; then uitest=1; fi',
  'u=$(uitest help 2>&1 || true); case "$u" in *dumpLayout*|*uiInput*) ;; *) u="$u $(uitest --help 2>&1 || true)";; esac',
  'dump=0; uiinput=0; screencap=0',
  'case "$u" in *dumpLayout*) dump=1;; esac',
  'case "$u" in *uiInput*) uiinput=1;; esac',
  'case "$u" in *screenCap*) screencap=1;; esac',
  'files=""',
  'for d in /storage/media/100/local/files /sdcard /data/local/tmp; do if [ -d "$d" ] && [ -r "$d" ] && [ -x "$d" ]; then files="$d"; break; fi; done',
  'printf "model=%s\\nversion=%s\\napi=%s\\nsnapshot=%s\\nuitest=%s\\ndumpLayout=%s\\nuiInput=%s\\nscreenCap=%s\\nfiles=%s\\n" "$model" "$version" "$api" "$snapshot" "$uitest" "$dump" "$uiinput" "$screencap" "$files"',
].join('; ')

const DEVICE_META_SCRIPT = [
  'model=$(param get const.product.model 2>/dev/null) || model=""',
  'version=$(param get const.product.software.version 2>/dev/null) || version=""',
  'if [ -z "$version" ]; then version=$(param get const.ohos.fullname 2>/dev/null) || version=""; fi',
  'api=$(param get const.ohos.apiversion 2>/dev/null) || api=""',
  'printf "model=%s\\nversion=%s\\napi=%s\\n" "$model" "$version" "$api"',
].join('; ')

const AGENT_STATUS_SCRIPT = [
  'arch=$(uname -m 2>/dev/null || true)',
  `size=$(wc -c < ${REMOTE_AGENT_PATH} 2>/dev/null | tr -d ' \\r\\n' || echo 0)`,
  'sock=0; if grep -q "@uitest_socket" /proc/net/unix 2>/dev/null; then sock=1; fi',
  'tcp8012=0; if grep -qi ":1F4C " /proc/net/tcp /proc/net/tcp6 2>/dev/null; then tcp8012=1; fi',
  'printf "arch=%s\\nsize=%s\\nsock=%s\\ntcp8012=%s\\n" "$arch" "$size" "$sock" "$tcp8012"',
].join('; ')

const PENDING_CAPABILITIES = Object.freeze({
  snapshot: 'pending',
  uiInput: 'pending',
  dumpLayout: 'pending',
  files: 'pending',
})

const deviceMetaCache = new Map()
const shellWord = word => "'" + word.replaceAll("'", "'\\''") + "'"
const clampPixel = (ratio, size) => Math.max(0, Math.min(size - 1, Math.floor(ratio * size)))
const isPng = buffer => buffer.length >= 24 && buffer.readBigUInt64BE(0) === 0x89504e470d0a1a0an
const isJpeg = buffer => buffer.length >= 4 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff

function cleanParam(value) {
  const trimmed = String(value || '').trim()
  if (!trimmed || /^get parameter\b.*fail/i.test(trimmed) || /\bnot found\b/i.test(trimmed)) return undefined
  return trimmed
}

function parseKeyValues(output) {
  const values = {}
  for (const line of String(output || '').split(/\r?\n/)) {
    const index = line.indexOf('=')
    if (index <= 0) continue
    values[line.slice(0, index).trim()] = line.slice(index + 1).trim()
  }
  return values
}

export function parseHdcVersion(output) {
  const text = String(output || '')
  return text.match(/\bVer:\s*([0-9][^\s,;]*)/i)?.[1]
    || text.match(/\b(\d+\.\d+(?:\.\d+)?[a-z0-9._-]*)/i)?.[1]
    || undefined
}

export function parseHdcHelp(output) {
  const text = String(output || '')
  return {
    fport: /\bfport\b/i.test(text),
    fileRecv: /\bfile\s+recv\b/i.test(text),
    shell: /\bshell\b/i.test(text),
  }
}

function normalizeTargetState(rawState) {
  if (!rawState) return 'device'
  const lower = rawState.toLowerCase()
  if (lower === 'connected' || lower === 'device') return 'device'
  if (lower === 'unauthorized') return 'unauthorized'
  if (lower === 'offline') return 'offline'
  return 'unknown'
}

export function parseHdcTargets(output) {
  const targets = []
  const seen = new Set()
  for (const rawLine of String(output || '').split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line || /^\[?empty\]?(?:\s|$)/i.test(line) || /^\[(?:fail|error|warn)/i.test(line) ||
        /^connect\s+server/i.test(line) || /^executecommand\b/i.test(line)) {
      continue
    }
    const columns = line.split(/\s+/)
    const serial = columns[0]
    if (!serial || serial.startsWith('[') || seen.has(serial)) continue
    if (columns.length === 1) {
      seen.add(serial)
      targets.push({ serial, transport: undefined, state: 'device' })
    } else if (columns.length >= 3) {
      seen.add(serial)
      targets.push({
        serial,
        transport: columns[1].toLowerCase(),
        state: normalizeTargetState(columns[2]),
      })
    }
  }
  return targets
}

export function parseHarmonyProbe(output) {
  const values = parseKeyValues(output)
  const hasFlag = key => values[key] === '1'
  const apiText = cleanParam(values.api)
  const filesRoot = values.files && values.files.startsWith('/') ? values.files : undefined
  return {
    model: cleanParam(values.model),
    osVersion: cleanParam(values.version),
    apiVersion: apiText && /^\d+$/.test(apiText) ? Number(apiText) : undefined,
    snapshotDisplay: hasFlag('snapshot'),
    screenCap: hasFlag('screenCap'),
    uitest: hasFlag('uitest'),
    dumpLayout: hasFlag('dumpLayout'),
    uiInput: hasFlag('uiInput'),
    filesRoot,
  }
}

function resolvePointerSize(input, screen) {
  if (!(screen?.width > 0 && screen?.height > 0)) return { width: input.width, height: input.height }
  const inputLandscape = input.width > input.height
  const screenLandscape = screen.width > screen.height
  if (input.width > 0 && input.height > 0 && inputLandscape !== screenLandscape) {
    return { width: screen.height, height: screen.width }
  }
  return { width: screen.width, height: screen.height }
}

export function harmonyInputCommand(input, down, screen) {
  if (input.kind === 'pointer') {
    if (input.phase !== 'up' || !down) return null
    const downSize = resolvePointerSize(down, screen)
    const upSize = resolvePointerSize(input, screen)
    const x1 = clampPixel(down.x, downSize.width)
    const y1 = clampPixel(down.y, downSize.height)
    const x2 = clampPixel(input.x, upSize.width)
    const y2 = clampPixel(input.y, upSize.height)
    const distance = Math.hypot(x2 - x1, y2 - y1)
    const elapsed = Math.max(80, Math.min(1500, (input.at ?? Date.now()) - (down.at ?? Date.now())))
    if (distance >= 12) {
      const velocity = Math.max(400, Math.min(6000, Math.round((distance / elapsed) * 1000)))
      return `uitest uiInput swipe ${x1} ${y1} ${x2} ${y2} ${velocity}`
    }
    if (elapsed >= 550) return `uitest uiInput longClick ${x1} ${y1}`
    return `uitest uiInput click ${x1} ${y1}`
  }
  if (input.kind === 'key') {
    if (!Object.hasOwn(HARMONY_KEYS, input.key)) throw new Error('该按键不受支持。')
    return 'uitest uiInput keyEvent ' + HARMONY_KEYS[input.key]
  }
  if (input.kind === 'text') {
    const cleaned = input.text.replaceAll('\0', '').replace(/[\r\n]+/g, ' ')
    if (!cleaned) return null
    return 'uitest uiInput text ' + shellWord(cleaned)
  }
  throw new Error('无法识别该设备输入。')
}

export function harmonyGestureInput(input, screen) {
  if (input?.kind !== 'pointer') return null
  const api = { down: 'touchDown', move: 'touchMove', up: 'touchUp' }[input.phase]
  if (!api) return null
  const size = resolvePointerSize(input, screen)
  return {
    method: 'Gestures',
    params: {
      api,
      args: {
        x: clampPixel(input.x, size.width),
        y: clampPixel(input.y, size.height),
      },
    },
  }
}

export function harmonyRpcInput(input, down, screen) {
  if (input.kind === 'pointer') {
    if (input.phase !== 'up' || !down) return null
    const downSize = resolvePointerSize(down, screen)
    const upSize = resolvePointerSize(input, screen)
    const x1 = clampPixel(down.x, downSize.width)
    const y1 = clampPixel(down.y, downSize.height)
    const x2 = clampPixel(input.x, upSize.width)
    const y2 = clampPixel(input.y, upSize.height)
    const distance = Math.hypot(x2 - x1, y2 - y1)
    const elapsed = Math.max(80, Math.min(1500, (input.at ?? Date.now()) - (down.at ?? Date.now())))
    if (distance >= 12) {
      const velocity = Math.max(400, Math.min(6000, Math.round((distance / elapsed) * 1000)))
      return { api: 'Driver.swipe', args: [x1, y1, x2, y2, velocity] }
    }
    if (elapsed >= 550) return { api: 'Driver.longClick', args: [x1, y1] }
    return { api: 'Driver.click', args: [x1, y1] }
  }
  if (input.kind === 'key') {
    if (input.key === 'Back') return { api: 'Driver.pressBack', args: [] }
    if (Object.hasOwn(HARMONY_RPC_KEYS, input.key)) {
      return { api: 'Driver.triggerKey', args: [HARMONY_RPC_KEYS[input.key]] }
    }
    throw new Error('该按键不受支持。')
  }
  return null
}

export function selectHarmonyAgentEntry(names, arch = 'aarch64') {
  const isX86 = /x86|i[3-6]86|amd64/i.test(String(arch || ''))
  const agents = names
    .filter(name => /(?:^|\/)(?:uitest_)?agent[^/]*\.so$/i.test(name))
    .sort((a, b) => b.localeCompare(a, undefined, { numeric: true }))
  const matched = agents.filter(name => isX86 ? /x86/i.test(name) : !/x86/i.test(name))
  return matched[0] || (!isX86 ? agents[0] : undefined)
}

export function extractZipEntry(zipBuffer, selectEntry) {
  const minEocd = Math.max(0, zipBuffer.length - 65557)
  let eocdOffset = -1
  for (let offset = zipBuffer.length - 22; offset >= minEocd; offset--) {
    if (zipBuffer.readUInt32LE(offset) === 0x06054b50) {
      eocdOffset = offset
      break
    }
  }
  if (eocdOffset < 0) throw new Error('无效的 ZIP 归档。')
  const totalEntries = zipBuffer.readUInt16LE(eocdOffset + 10)
  const cdOffset = zipBuffer.readUInt32LE(eocdOffset + 16)
  const entries = new Map()
  let cursor = cdOffset
  for (let index = 0; index < totalEntries; index++) {
    if (cursor + 46 > zipBuffer.length || zipBuffer.readUInt32LE(cursor) !== 0x02014b50) break
    const method = zipBuffer.readUInt16LE(cursor + 10)
    const compressedSize = zipBuffer.readUInt32LE(cursor + 20)
    const uncompressedSize = zipBuffer.readUInt32LE(cursor + 24)
    const nameLength = zipBuffer.readUInt16LE(cursor + 28)
    const extraLength = zipBuffer.readUInt16LE(cursor + 30)
    const commentLength = zipBuffer.readUInt16LE(cursor + 32)
    const localOffset = zipBuffer.readUInt32LE(cursor + 42)
    const name = zipBuffer.subarray(cursor + 46, cursor + 46 + nameLength).toString('utf8')
    entries.set(name, { name, method, compressedSize, uncompressedSize, localOffset })
    cursor += 46 + nameLength + extraLength + commentLength
  }
  const chosenName = selectEntry([...entries.keys()])
  const entry = chosenName && entries.get(chosenName)
  if (!entry) return undefined
  const local = entry.localOffset
  if (local + 30 > zipBuffer.length || zipBuffer.readUInt32LE(local) !== 0x04034b50) {
    throw new Error('ZIP 条目头损坏。')
  }
  const localNameLength = zipBuffer.readUInt16LE(local + 26)
  const localExtraLength = zipBuffer.readUInt16LE(local + 28)
  const dataStart = local + 30 + localNameLength + localExtraLength
  const compressed = zipBuffer.subarray(dataStart, dataStart + entry.compressedSize)
  if (entry.method === 0) return { name: entry.name, data: Buffer.from(compressed) }
  if (entry.method === 8) return { name: entry.name, data: inflateRawSync(compressed) }
  throw new Error('不支持的 ZIP 压缩方式。')
}

export function packUitestRpc(sessionId, payload) {
  const body = Buffer.from(JSON.stringify(payload), 'utf8')
  const meta = Buffer.alloc(8)
  meta.writeUInt32BE(sessionId >>> 0, 0)
  meta.writeUInt32BE(body.length, 4)
  return Buffer.concat([UITEST_RPC_HEAD, meta, body, UITEST_RPC_TAIL])
}

export function harmonyStreamScale(width, height) {
  const longest = Math.max(Number(width) || 0, Number(height) || 0)
  if (longest <= 0) return 0.5
  if (longest <= 1440) return 1
  return Math.max(0.35, Math.min(1, Math.round((1440 / longest) * 20) / 20))
}

export function findJpegEnd(buffer, start = 0) {
  if (start + 4 > buffer.length || buffer[start] !== 0xff || buffer[start + 1] !== 0xd8) return -1
  let offset = start + 2
  while (offset + 1 < buffer.length) {
    if (buffer[offset] !== 0xff) {
      offset++
      continue
    }
    while (offset < buffer.length && buffer[offset] === 0xff) offset++
    if (offset >= buffer.length) return -1
    const marker = buffer[offset++]
    if (marker === 0x00 || (marker >= 0xd0 && marker <= 0xd7) || marker === 0x01) continue
    if (marker === 0xd9) return offset
    if (marker === 0xda) {
      if (offset + 2 > buffer.length) return -1
      const headerLength = buffer.readUInt16BE(offset)
      if (headerLength < 2 || offset + headerLength > buffer.length) return -1
      offset += headerLength
      while (offset + 1 < buffer.length) {
        const ff = buffer.indexOf(0xff, offset)
        if (ff < 0 || ff + 1 >= buffer.length) return -1
        let next = ff + 1
        while (next < buffer.length && buffer[next] === 0xff) next++
        if (next >= buffer.length) return -1
        const code = buffer[next]
        if (code === 0x00 || (code >= 0xd0 && code <= 0xd7)) {
          offset = next + 1
          continue
        }
        if (code === 0xd9) return next + 1
        offset = next + 1
      }
      return -1
    }
    if (offset + 2 > buffer.length) return -1
    const segmentLength = buffer.readUInt16BE(offset)
    if (segmentLength < 2 || offset + segmentLength > buffer.length) return -1
    offset += segmentLength
  }
  return -1
}

export function jpegDimensions(buffer) {
  if (!isJpeg(buffer)) return undefined
  let offset = 2
  while (offset + 9 < buffer.length) {
    if (buffer[offset] !== 0xff) {
      offset++
      continue
    }
    while (offset < buffer.length && buffer[offset] === 0xff) offset++
    if (offset >= buffer.length) break
    const marker = buffer[offset++]
    if (marker === 0xd9 || marker === 0xda) break
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue
    if (offset + 2 > buffer.length) break
    const length = buffer.readUInt16BE(offset)
    if (length < 2 || offset + length > buffer.length) break
    if ((marker >= 0xc0 && marker <= 0xc3) && length >= 7) {
      return { height: buffer.readUInt16BE(offset + 3), width: buffer.readUInt16BE(offset + 5) }
    }
    offset += length
  }
}

export function framePacket(jpeg) {
  const header = Buffer.allocUnsafe(4)
  header.writeUInt32BE(jpeg.length, 0)
  return Buffer.concat([header, jpeg])
}

async function allocateLocalPort() {
  return new Promise((resolve, reject) => {
    const server = createServer()
    server.unref()
    server.once('error', reject)
    server.listen(0, '127.0.0.1', () => {
      const address = server.address()
      const port = typeof address === 'object' && address ? address.port : 0
      server.close(error => error ? reject(error) : resolve(port))
    })
  })
}

async function resolveLocalAgent(source, arch, config, localDir, signal) {
  if (source.kind === 'so') {
    const info = await stat(source.path)
    return { path: source.path, size: info.size }
  }
  const zipBytes = await readFile(source.path, { signal })
  const extracted = extractZipEntry(zipBytes, names => selectHarmonyAgentEntry(names, arch))
  if (!extracted) return undefined
  const safeName = extracted.name.split('/').pop().replace(/[^a-z0-9._-]/gi, '_')
  const cacheDir = join(managedPaths(config).root, 'harmony-agent')
  const cachedPath = join(cacheDir, safeName)
  try {
    const existing = await stat(cachedPath)
    if (existing.isFile() && existing.size === extracted.data.length) {
      return { path: cachedPath, size: existing.size }
    }
  } catch {}
  try {
    await mkdir(cacheDir, { recursive: true })
    await writeFile(cachedPath, extracted.data, { mode: 0o755 })
    return { path: cachedPath, size: extracted.data.length }
  } catch {
    const fallbackPath = join(localDir, safeName)
    await writeFile(fallbackPath, extracted.data, { mode: 0o755 })
    return { path: fallbackPath, size: extracted.data.length }
  }
}

function connectTcp(port, timeoutMs = 1500) {
  return new Promise((resolve, reject) => {
    const socket = createConnection({ host: '127.0.0.1', port })
    const timer = setTimeout(() => fail(new Error('HarmonyOS 推流连接超时。')), timeoutMs)
    const cleanup = () => {
      clearTimeout(timer)
      socket.off('error', fail)
      socket.off('close', closedBeforeConnect)
    }
    const fail = error => {
      cleanup()
      socket.destroy()
      reject(error)
    }
    const closedBeforeConnect = () => fail(new Error('HarmonyOS 推流端口已关闭。'))
    socket.on('error', fail)
    socket.once('close', closedBeforeConnect)
    socket.once('connect', () => {
      cleanup()
      socket.setNoDelay(true)
      resolve(socket)
    })
  })
}

function createUitestRpcClient(port, onReset) {
  let socket
  let sequence = 1
  let pending

  function failPending(error) {
    if (!pending) return
    const current = pending
    pending = undefined
    clearTimeout(current.timer)
    current.reject(error)
  }

  function resetSocket(error) {
    const hadSocket = !!socket
    if (socket) {
      socket.removeAllListeners()
      socket.destroy()
      socket = undefined
    }
    if (hadSocket) onReset?.()
    failPending(error || new Error('HarmonyOS 控制通道已断开。'))
  }

  async function ensureSocket() {
    if (socket && !socket.destroyed) return socket
    const connected = await connectTcp(port, 1500)
    let buffer = Buffer.alloc(0)
    connected.on('data', chunk => {
      if (!pending) return
      buffer = buffer.length ? Buffer.concat([buffer, chunk]) : chunk
      const tailIndex = buffer.indexOf(UITEST_RPC_TAIL)
      if (tailIndex >= 0 && buffer.subarray(0, UITEST_RPC_HEAD.length).equals(UITEST_RPC_HEAD)) {
        const body = buffer.subarray(UITEST_RPC_HEAD.length + 8, tailIndex).toString('utf8')
        buffer = buffer.subarray(tailIndex + UITEST_RPC_TAIL.length)
        const current = pending
        pending = undefined
        clearTimeout(current.timer)
        current.resolve(body)
        return
      }
      const newline = buffer.indexOf(0x0a)
      if (newline >= 0) {
        const body = buffer.subarray(0, newline).toString('utf8').trim()
        buffer = buffer.subarray(newline + 1)
        const current = pending
        pending = undefined
        clearTimeout(current.timer)
        current.resolve(body)
      }
    })
    connected.on('error', error => resetSocket(error))
    connected.on('close', () => resetSocket())
    socket = connected
    return socket
  }

  async function call(method, params, timeoutMs = 4500) {
    const active = await ensureSocket()
    const id = sequence++
    const packet = packUitestRpc(id, {
      module: UITEST_MODULE,
      method,
      params,
      request_id: String(Date.now()) + '-' + id,
    })
    const raw = await new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        resetSocket(new Error('HarmonyOS 控制指令超时。'))
      }, timeoutMs)
      pending = { resolve, reject, timer }
      active.write(packet, error => {
        if (error) resetSocket(error)
      })
    })
    const parsed = JSON.parse(raw)
    if (parsed?.exception) {
      throw new Error(typeof parsed.exception === 'string' ? parsed.exception : (parsed.exception.message || 'RPC 异常'))
    }
    return parsed?.result
  }

  return {
    call,
    close() { resetSocket() },
  }
}

async function runHdcOutput(hdc, args, signal, timeout = 3500) {
  try {
    const { stdout, stderr } = await command(hdc, args, { signal, timeout })
    return [stdout, stderr].filter(Boolean).join('\n')
  } catch (error) {
    signal?.throwIfAborted()
    if (error?.killed || error?.signal || error?.code === 'ENOENT') return ''
    return [error?.stdout, error?.stderr].filter(Boolean).join('\n')
  }
}

async function hdcVersion(hdc, signal) {
  const primary = parseHdcVersion(await runHdcOutput(hdc, ['-v'], signal, 2500))
  if (primary) return primary
  return parseHdcVersion(await runHdcOutput(hdc, ['version'], signal, 2500))
}

async function hdcHelp(hdc, signal) {
  const primary = await runHdcOutput(hdc, ['-h'], signal, 2500)
  if (primary.trim()) return parseHdcHelp(primary)
  return parseHdcHelp(await runHdcOutput(hdc, ['help'], signal, 2500))
}

async function hdcTargets(hdc, signal) {
  const verbose = await runHdcOutput(hdc, ['list', 'targets', '-v'], signal, 3500)
  const parsed = parseHdcTargets(verbose)
  if (parsed.length || /^\s*\[?empty\]?(?:\s|$)/im.test(verbose)) return parsed
  return parseHdcTargets(await runHdcOutput(hdc, ['list', 'targets'], signal, 3500))
}

export async function harmonyDevices(config = {}, signal) {
  const hdc = hdcPath(config)
  if (!hdc) return []
  const targets = await hdcTargets(hdc, signal)
  const activeKeys = new Set(targets.filter(t => t.state === 'device').map(t => hdc + '\0' + t.serial))
  for (const key of deviceMetaCache.keys()) {
    if (key.startsWith(hdc + '\0') && !activeKeys.has(key)) deviceMetaCache.delete(key)
  }
  return Promise.all(targets.map(async target => {
    let meta = {}
    if (target.state === 'device') {
      const cacheKey = hdc + '\0' + target.serial
      meta = deviceMetaCache.get(cacheKey)
      if (!meta) {
        const output = await runHdcOutput(hdc, ['-t', target.serial, 'shell', DEVICE_META_SCRIPT], signal, 2500)
        const parsed = parseHarmonyProbe(output)
        meta = { model: parsed.model, apiVersion: parsed.apiVersion, osVersion: parsed.osVersion }
        if (meta.model || meta.apiVersion || meta.osVersion) deviceMetaCache.set(cacheKey, meta)
      }
    }
    const emulator = meta.model?.toLowerCase() === 'emulator'
    const name = emulator ? 'HarmonyOS 模拟器' : (meta.model || 'HarmonyOS ' + target.serial)
    const version = meta.apiVersion ? 'API ' + meta.apiVersion : undefined
    return {
      id: 'harmony:' + target.serial,
      serial: target.serial,
      name,
      version,
      platform: 'harmony',
      simulator: emulator,
      state: target.state,
    }
  }))
}

export async function harmonyCapabilities(config = {}, { target: requestedTarget, signal } = {}) {
  const hdc = hdcPath(config)
  const hasAgent = !!harmonyAgentSource(config)
  if (!hdc) {
    return {
      hdc: 'missing',
      version: undefined,
      fport: 'optional',
      stream: hasAgent ? 'existing' : 'optional',
      device: 'pending',
      target: undefined,
      targets: [],
      capabilities: { ...PENDING_CAPABILITIES },
      details: {},
    }
  }

  const [version, help, targets] = await Promise.all([
    hdcVersion(hdc, signal),
    hdcHelp(hdc, signal),
    hdcTargets(hdc, signal),
  ])

  const selected = (requestedTarget && targets.find(entry => entry.serial === requestedTarget))
    || targets.find(entry => entry.state === 'device')
    || targets[0]

  const base = {
    hdc: 'existing',
    version,
    fport: help.fport ? 'existing' : 'unavailable',
    stream: hasAgent && help.fport ? 'existing' : 'optional',
    targets,
  }

  if (!selected) {
    return {
      ...base,
      device: 'pending',
      target: undefined,
      capabilities: { ...PENDING_CAPABILITIES },
      details: {},
    }
  }

  if (selected.state !== 'device') {
    return {
      ...base,
      device: selected.state === 'unauthorized' ? 'unauthorized' : 'offline',
      target: selected,
      capabilities: { ...PENDING_CAPABILITIES },
      details: {},
    }
  }

  const probeOutput = await runHdcOutput(hdc, ['-t', selected.serial, 'shell', HARMONY_PROBE_SCRIPT], signal, 4500)
  const probe = parseHarmonyProbe(probeOutput)
  const snapshotReady = probe.snapshotDisplay || probe.screenCap
  const snapshotMethod = probe.snapshotDisplay ? 'snapshot_display' : probe.screenCap ? 'uitest screenCap' : undefined

  return {
    ...base,
    device: 'existing',
    target: {
      ...selected,
      model: probe.model,
      osVersion: probe.osVersion,
      apiVersion: probe.apiVersion,
    },
    capabilities: {
      snapshot: snapshotReady ? 'existing' : 'unavailable',
      uiInput: probe.uiInput ? 'existing' : 'unavailable',
      dumpLayout: probe.dumpLayout ? 'existing' : 'unavailable',
      files: help.fileRecv && probe.filesRoot ? 'existing' : 'unavailable',
    },
    details: {
      snapshotMethod,
      filesRoot: probe.filesRoot,
    },
  }
}

async function startHarmonyStream(run, config, localDir, signal) {
  const source = harmonyAgentSource(config)
  if (!source) return null
  signal?.throwIfAborted()

  let remoteNode
  let port
  let forwarded = false
  let videoSocket
  let control
  let driverRef
  let displaySize
  let streamEndedResolve
  const ended = new Promise(resolve => { streamEndedResolve = resolve })
  let pendingPacket = null
  let downstreamReady = false
  let streamClosed = false

  const video = new Readable({
    highWaterMark: 1,
    read() {
      if (streamClosed) return
      if (pendingPacket) {
        const packet = pendingPacket
        pendingPacket = null
        downstreamReady = this.push(packet)
      } else {
        downstreamReady = true
      }
    },
    destroy(error, callback) {
      streamClosed = true
      pendingPacket = null
      downstreamReady = false
      if (videoSocket && !videoSocket.destroyed) videoSocket.destroy()
      callback(error)
    },
  })

  function finishStream() {
    if (!streamClosed) {
      streamClosed = true
      pendingPacket = null
      downstreamReady = false
      if (!video.destroyed) video.push(null)
    }
    streamEndedResolve?.()
  }

  async function cleanupStream() {
    control?.close()
    if (videoSocket && !videoSocket.destroyed) {
      try {
        videoSocket.write(packUitestRpc(2, {
          module: UITEST_MODULE,
          method: 'Captures',
          params: { api: 'stopCaptureScreen', args: [] },
          request_id: String(Date.now()) + '-stop',
        }))
      } catch {}
      videoSocket.destroy()
    }
    finishStream()
    if (forwarded && port && remoteNode) {
      forwarded = false
      await run(['fport', 'rm', `tcp:${port}`, remoteNode], { timeout: 3000 }).catch(() => {})
    }
  }

  try {
    const statusOutput = (await run(['shell', AGENT_STATUS_SCRIPT], { signal, timeout: 4000 })).stdout
    const status = parseKeyValues(statusOutput)
    if (!status.arch) return null

    const agent = await resolveLocalAgent(source, status.arch, config, localDir, signal)
    if (!agent) return null
    signal?.throwIfAborted()

    const remoteSize = Number(status.size) || 0
    remoteNode = status.sock === '1' ? 'localabstract:uitest_socket'
      : status.tcp8012 === '1' ? 'tcp:8012' : undefined

    if (remoteSize !== agent.size || !remoteNode) {
      if (remoteSize !== agent.size) {
        await run(['shell', 'kill -9 $(pidof uitest) 2>/dev/null || true'], { signal, timeout: 3000 }).catch(() => {})
        await run(['file', 'send', agent.path, REMOTE_AGENT_PATH], { signal, timeout: 10000 })
        await run(['shell', `chmod 755 ${REMOTE_AGENT_PATH}`], { signal, timeout: 3000 })
      }
      await run(['shell', 'uitest start-daemon singleness </dev/null >/dev/null 2>&1 &'], { signal, timeout: 3500 })
      const deadline = Date.now() + 3000
      while (Date.now() < deadline) {
        signal?.throwIfAborted()
        const polled = parseKeyValues((await run(['shell', AGENT_STATUS_SCRIPT], { signal, timeout: 2500 })).stdout)
        if (polled.sock === '1') { remoteNode = 'localabstract:uitest_socket'; break }
        if (polled.tcp8012 === '1') { remoteNode = 'tcp:8012'; break }
        await sleep(120)
      }
    }
    if (!remoteNode) return null

    port = await allocateLocalPort()
    signal?.throwIfAborted()
    await run(['fport', `tcp:${port}`, remoteNode], { signal, timeout: 4000 })
    forwarded = true

    control = createUitestRpcClient(port, () => { driverRef = undefined })
    async function ensureDriver() {
      if (driverRef) return driverRef
      if (!control) return undefined
      driverRef = await control.call('callHypiumApi', {
        api: 'Driver.create', this: null, args: [], message_type: 'hypium',
      }, 3000)
      if (driverRef && !displaySize) {
        const size = await control.call('callHypiumApi', {
          api: 'Driver.getDisplaySize', this: driverRef, args: [], message_type: 'hypium',
        }, 2500)
        if (size?.x > 0 && size?.y > 0) displaySize = { width: Number(size.x), height: Number(size.y) }
      }
      return driverRef
    }
    try {
      await ensureDriver()
    } catch {
      driverRef = undefined
    }

    const scale = harmonyStreamScale(displaySize?.width, displaySize?.height)
    videoSocket = await connectTcp(port, 2500)

    await new Promise((resolve, reject) => {
      let buffer = Buffer.alloc(0)
      let started = false
      let firstFrame = false
      let settled = false
      const startupTimer = setTimeout(() => failStartup(new Error('HarmonyOS 视频首帧超时。')), 3500)

      const onAbort = () => failStartup(signal.reason || new Error('预览请求已取消。'))
      signal?.addEventListener('abort', onAbort, { once: true })

      function cleanupStartup() {
        clearTimeout(startupTimer)
        signal?.removeEventListener('abort', onAbort)
      }

      function succeedStartup() {
        if (settled) return
        settled = true
        cleanupStartup()
        resolve()
      }

      function failStartup(error) {
        if (settled) return
        settled = true
        cleanupStartup()
        reject(error)
      }

      function emitJpeg(jpeg) {
        if (streamClosed) return
        const packet = framePacket(jpeg)
        if (downstreamReady) {
          downstreamReady = video.push(packet)
        } else {
          // Single-slot drop-old-keep-latest backpressure prevents frame buildup during rapid swipes.
          pendingPacket = packet
        }
        if (!firstFrame) {
          firstFrame = true
          if (!displaySize) {
            const dims = jpegDimensions(jpeg)
            if (dims && scale > 0) {
              displaySize = { width: Math.round(dims.width / scale), height: Math.round(dims.height / scale) }
            }
          }
          succeedStartup()
        }
      }

      videoSocket.on('data', chunk => {
        buffer = buffer.length ? Buffer.concat([buffer, chunk]) : chunk
        while (buffer.length > 0) {
          const soi = buffer.indexOf(JPEG_SOI)
          if (!started) {
            const newline = buffer.indexOf(0x0a)
            if (newline >= 0 && (soi < 0 || newline < soi)) {
              const headerLine = buffer.subarray(0, newline).toString('utf8').trim()
              buffer = buffer.subarray(newline + 1)
              if (headerLine) {
                try {
                  const reply = JSON.parse(headerLine)
                  if (reply?.exception || reply?.result === false) {
                    failStartup(new Error('HarmonyOS 屏幕推流启动失败。'))
                    videoSocket.destroy()
                    return
                  }
                  if (reply?.result === true) started = true
                } catch {}
              }
              continue
            }
            if (soi >= 0) started = true
            else break
          }

          if (soi < 0) {
            if (buffer.length > MAX_STREAM_BUFFER) buffer = Buffer.alloc(0)
            break
          }
          if (soi > 0) buffer = buffer.subarray(soi)

          const eoi = findJpegEnd(buffer, 0)
          if (eoi < 0) {
            if (buffer.length > MAX_STREAM_BUFFER) buffer = Buffer.alloc(0)
            break
          }
          const frame = Buffer.from(buffer.subarray(0, eoi))
          buffer = buffer.subarray(eoi)
          emitJpeg(frame)
        }
      })

      videoSocket.on('error', error => {
        failStartup(error)
        finishStream()
      })
      videoSocket.on('close', () => {
        failStartup(new Error('HarmonyOS 视频流已关闭。'))
        finishStream()
      })

      videoSocket.write(packUitestRpc(1, {
        module: UITEST_MODULE,
        method: 'Captures',
        params: { api: 'startCaptureScreen', args: [{ scale }] },
        request_id: String(Date.now()) + '-stream',
      }), error => {
        if (error) failStartup(error)
      })
    })

    return {
      video,
      ended,
      getDisplaySize: () => displaySize,
      async gestureInput(input) {
        if (!control) return false
        const action = harmonyGestureInput(input, displaySize)
        if (!action) return false
        await control.call(action.method, action.params, 2500)
        return true
      },
      async rpcInput(input, down) {
        if (!control) return false
        const action = harmonyRpcInput(input, down, displaySize)
        if (!action) return false
        const ref = await ensureDriver()
        if (!ref) return false
        await control.call('callHypiumApi', {
          api: action.api,
          this: ref,
          args: action.args,
          message_type: 'hypium',
        }, action.api === 'Driver.longClick' ? 6000 : 4000)
        return true
      },
      close: cleanupStream,
    }
  } catch (error) {
    await cleanupStream()
    signal?.throwIfAborted()
    return null
  }
}

export async function startHarmony(device, config = {}, signal) {
  const hdc = hdcPath(config)
  if (!hdc) throw new Error('找不到 HarmonyOS 的 hdc。请打开「环境配置」查看路径设置。')
  signal?.throwIfAborted()
  const sessionTag = randomBytes(4).toString('hex')
  const remotePrefix = '/data/local/tmp/dsh-mobile-' + sessionTag
  const localDir = await mkdtemp(join(tmpdir(), 'dsh-harmony-'))
  const targetArgs = ['-t', device.serial]
  const run = (args, options) => command(hdc, targetArgs.concat(args), options)
  let useScreenCap = false
  let activeDown
  let activeGesture = false
  let gesturesSupported = true
  let closed
  let sequence = 0
  let stream = null

  try {
    stream = await startHarmonyStream(run, config, localDir, signal)
  } catch (error) {
    await rm(localDir, { recursive: true, force: true }).catch(() => {})
    throw error
  }

  async function pullImage(kind, requestSignal) {
    const id = ++sequence
    const tryCapture = async (screenCap) => {
      const ext = screenCap ? 'png' : 'jpeg'
      const remote = `${remotePrefix}-${kind}.${ext}`
      const local = join(localDir, `${kind}-${id}.${ext}`)
      const captureCommand = screenCap
        ? `uitest screenCap -p ${remote}`
        : `snapshot_display -f ${remote}`
      try {
        await run(['shell', captureCommand], { signal: requestSignal, timeout: 6000 })
        await run(['file', 'recv', remote, local], { signal: requestSignal, timeout: 6000 })
        const picture = await readFile(local, { signal: requestSignal })
        if (screenCap ? isPng(picture) : isJpeg(picture)) {
          return { picture, mime: screenCap ? 'image/png' : 'image/jpeg' }
        }
        if (isPng(picture)) return { picture, mime: 'image/png' }
        if (isJpeg(picture)) return { picture, mime: 'image/jpeg' }
        throw new Error('invalid image')
      } finally {
        await rm(local, { force: true }).catch(() => {})
      }
    }
    try {
      return await tryCapture(useScreenCap)
    } catch {
      requestSignal?.throwIfAborted()
      if (useScreenCap) throw new Error('无法读取鸿蒙设备画面。请确认设备已解锁且 hdc 连接正常。')
      try {
        const result = await tryCapture(true)
        useScreenCap = true
        return result
      } catch {
        requestSignal?.throwIfAborted()
        throw new Error('无法读取鸿蒙设备画面。请确认设备已解锁且 hdc 连接正常。')
      }
    }
  }

  async function close() {
    if (closed) return closed
    closed = (async () => {
      await stream?.close().catch(() => {})
      await run(['shell', `rm -f ${remotePrefix}-*`], { timeout: 3000 }).catch(() => {})
      await rm(localDir, { recursive: true, force: true }).catch(() => {})
    })()
    return closed
  }

  const base = {
    mode: stream ? 'harmony-stream' : 'harmony',
    buttons: Object.keys(harmonyButtons),
    ...(stream ? { video: stream.video, ended: stream.ended } : {
      async screenshot(requestSignal) {
        return (await pullImage('frame', requestSignal)).picture
      },
    }),
    async layout(requestSignal) {
      const id = ++sequence
      const remoteJson = `${remotePrefix}-layout.json`
      const localJson = join(localDir, `layout-${id}.json`)
      let tree
      try {
        await run(['shell', `uitest dumpLayout -p ${remoteJson}`], { signal: requestSignal, timeout: 12000 })
        await run(['file', 'recv', remoteJson, localJson], { signal: requestSignal, timeout: 8000 })
        const raw = await readFile(localJson, { encoding: 'utf8', signal: requestSignal })
        tree = JSON.parse(raw)
        if (!tree || typeof tree !== 'object') throw new Error('invalid tree')
      } catch {
        requestSignal?.throwIfAborted()
        throw new Error('读取鸿蒙布局超时或失败。')
      } finally {
        await rm(localJson, { force: true }).catch(() => {})
      }
      const { picture, mime } = await pullImage('layout', requestSignal).catch(() => {
        requestSignal?.throwIfAborted()
        throw new Error('无法取得用于核对布局的鸿蒙画面。')
      })
      return { format: 'harmony', tree, picture: picture.toString('base64'), mime }
    },
    async input(value) {
      if (value.kind === 'pointer') {
        if (value.phase === 'down') {
          activeDown = { ...value, at: Date.now() }
          activeGesture = false
          if (stream && gesturesSupported) {
            try {
              if (await stream.gestureInput(value)) {
                activeGesture = true
                return
              }
            } catch (error) {
              if (/illegal gesture api|no such handler/i.test(error?.message || '')) {
                gesturesSupported = false
              }
            }
          }
          return
        }
        if (value.phase === 'move') {
          if (stream && activeGesture) {
            try {
              await stream.gestureInput(value)
            } catch {
              activeGesture = false
            }
          }
          return
        }
        const down = activeDown
        const gesture = activeGesture
        activeDown = undefined
        activeGesture = false
        if (stream && gesture) {
          try {
            if (await stream.gestureInput(value)) return
          } catch {}
        }
        if (!down) return
        const up = { ...value, at: Date.now() }
        if (stream) {
          try {
            if (await stream.rpcInput(up, down)) return
          } catch {}
        }
        const shellCommand = harmonyInputCommand(up, down, stream?.getDisplaySize())
        if (!shellCommand) return
        try {
          await run(['shell', shellCommand], { timeout: 6000 })
        } catch {
          throw new Error('鸿蒙设备无法处理此触控操作。')
        }
        return
      }
      if (stream && value.kind === 'key') {
        try {
          if (await stream.rpcInput(value)) return
        } catch (error) {
          if (error?.message === '该按键不受支持。') throw error
        }
      }
      const shellCommand = harmonyInputCommand(value)
      if (!shellCommand) return
      try {
        await run(['shell', shellCommand], { timeout: 6000 })
      } catch {
        throw new Error('鸿蒙设备无法处理此输入。')
      }
    },
    close,
  }

  return base
}
