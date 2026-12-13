import { command, hdcPath } from './process.js'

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

const PENDING_CAPABILITIES = Object.freeze({
  snapshot: 'pending',
  uiInput: 'pending',
  dumpLayout: 'pending',
  files: 'pending',
})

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
