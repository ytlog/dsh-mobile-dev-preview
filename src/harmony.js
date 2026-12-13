import { randomBytes } from 'node:crypto'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { harmonyButtons } from './device-commands.js'
import { command, hdcPath } from './process.js'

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
  const values = {}
  for (const line of String(output || '').split(/\r?\n/)) {
    const index = line.indexOf('=')
    if (index <= 0) continue
    const key = line.slice(0, index).trim()
    const value = line.slice(index + 1).trim()
    values[key] = value
  }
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

export function harmonyInputCommand(input, down) {
  if (input.kind === 'pointer') {
    if (input.phase !== 'up' || !down) return null
    const x1 = clampPixel(down.x, down.width)
    const y1 = clampPixel(down.y, down.height)
    const x2 = clampPixel(input.x, input.width)
    const y2 = clampPixel(input.y, input.height)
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
  if (!hdc) {
    return {
      hdc: 'missing',
      version: undefined,
      fport: 'optional',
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
  let closed
  let sequence = 0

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
      await run(['shell', `rm -f ${remotePrefix}-*`], { timeout: 3000 }).catch(() => {})
      await rm(localDir, { recursive: true, force: true }).catch(() => {})
    })()
    return closed
  }

  return {
    mode: 'harmony',
    buttons: Object.keys(harmonyButtons),
    async screenshot(requestSignal) {
      return (await pullImage('frame', requestSignal)).picture
    },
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
          return
        }
        if (value.phase === 'move') return
        const down = activeDown
        activeDown = undefined
        const shellCommand = harmonyInputCommand({ ...value, at: Date.now() }, down)
        if (!shellCommand) return
        try {
          await run(['shell', shellCommand], { timeout: 6000 })
        } catch {
          throw new Error('鸿蒙设备无法处理此触控操作。')
        }
        return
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
}
