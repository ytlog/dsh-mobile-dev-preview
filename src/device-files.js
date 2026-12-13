import { constants } from 'node:fs'
import { mkdtemp, open, readdir, readFile, realpath, rm, stat } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { basename, dirname, isAbsolute, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { adbPath, command, executable, hdcPath } from './process.js'
import { managedIOSPython } from './tool-paths.js'

export const FILE_LIMIT = 32 * 1024 * 1024
const ENTRY_LIMIT = 500
const XCRUN = '/usr/bin/xcrun'
const AFC = fileURLToPath(new URL('./ios-files.py', import.meta.url))
const validName = name => typeof name === 'string' && name.isWellFormed() && name !== '' && name !== '.' && name !== '..' &&
  !/[\/\\\x00-\x1f\x7f]/u.test(name) && Buffer.byteLength(name) <= 255

export function filePath(value, file = false) {
  if (!Array.isArray(value) || value.length > 24 || (file && !value.length) || !value.every(validName)) {
    throw new Error('设备文件路径无效。')
  }
  return value
}

function entriesOf(entries) {
  return {
    entries: entries.slice(0, ENTRY_LIMIT).filter(entry => validName(entry.name) &&
      (entry.kind === 'folder' || (entry.kind === 'file' && Number.isSafeInteger(entry.bytes) && entry.bytes >= 0)))
      .sort((a, b) => a.kind === b.kind ? a.name.localeCompare(b.name) : a.kind === 'folder' ? -1 : 1),
    truncated: entries.length > ENTRY_LIMIT,
  }
}

function bounded(contents) {
  if (contents.length > FILE_LIMIT) throw new Error('单个文件最多可下载 32 MiB。')
  return contents
}

const shellWord = word => "'" + word.replaceAll("'", "'\\''") + "'"
const androidRoot = [
  'base=$(realpath /sdcard) || exit 13',
  'p=$(realpath "$base$1") || exit 13',
  '[ "$p" = "$base$1" ] || exit 13',
].join('\n')

const androidList = [
  '[ -d "$p" ] && [ -r "$p" ] && [ -x "$p" ] || exit 13',
  'n=0',
  'for e in "$p"/* "$p"/.[!.]* "$p"/..?*; do',
  '  [ -L "$e" ] && continue',
  '  if [ -d "$e" ]; then kind=folder; size=0',
  '  elif [ -f "$e" ]; then kind=file; size=$(stat -c %s "$e") || continue',
  '  else continue; fi',
  '  printf "%s\\0%s\\0%s\\0" "$kind" "$size" "${e##*/}"',
  '  n=$((n+1)); [ "$n" -lt "$2" ] || break',
  'done',
].join('\n')

const androidDownload = [
  '[ -f "$p" ] && [ -r "$p" ] || exit 13',
  'size=$(stat -c %s "$p") || exit 13',
  '[ "$size" -le "$2" ] || exit 27',
  'head -c "$(($2+1))" "$p"',
].join('\n')

function androidFiles(adb, serial) {
  async function run(parts, script, limit, options) {
    const path = parts.length ? '/' + parts.join('/') : ''
    try {
      const { stdout } = await command(adb, ['-s', serial, 'shell', '-T', 'sh -c ' +
        [androidRoot + '\n' + script, 'dsh', path, String(limit)].map(shellWord).join(' ')], options)
      return stdout
    } catch (error) {
      options.signal.throwIfAborted()
      if (error.code === 27) throw new Error('单个文件最多可下载 32 MiB。')
      throw new Error('无法读取 Android 文件。请确认设备仍连接，并检查该路径的访问权限。')
    }
  }
  return {
    root: '共享存储',
    async list(parts, signal) {
      const fields = (await run(parts, androidList, ENTRY_LIMIT + 1, { signal })).split('\0')
      const entries = []
      for (let index = 0; index + 2 < fields.length; index += 3) {
        entries.push({ kind: fields[index], bytes: Number(fields[index + 1]), name: fields[index + 2] })
      }
      return entriesOf(entries)
    },
    async download(parts, signal) {
      return bounded(await run(parts, androidDownload, FILE_LIMIT, {
        signal, timeout: 30000, encoding: 'buffer', maxBuffer: FILE_LIMIT + 1,
      }))
    },
  }
}

function simulatorFiles(serial) {
  async function pathAt(parts, signal) {
    const { stdout } = await command(XCRUN, ['simctl', 'getenv', serial, 'HOME'], { signal, timeout: 3000 })
    const data = stdout.trim()
    if (!isAbsolute(data) || basename(data) !== 'data' || basename(dirname(data)).toLowerCase() !== serial.toLowerCase()) {
      throw new Error('无法确认 iOS 模拟器的媒体目录。')
    }
    const root = join(await realpath(data), 'Media')
    const path = join(root, ...parts)
    if (await realpath(path) !== path) throw new Error('无法通过链接读取 iOS 模拟器文件。')
    return path
  }
  return {
    root: '模拟器媒体',
    async list(parts, signal) {
      const path = await pathAt(parts, signal)
      const entries = []
      for (const entry of await readdir(path, { withFileTypes: true })) {
        signal.throwIfAborted()
        if (!validName(entry.name)) continue
        if (entry.isDirectory()) entries.push({ name: entry.name, kind: 'folder' })
        else if (entry.isFile()) {
          const info = await stat(join(path, entry.name)).catch(error => {
            if (error.code !== 'ENOENT') throw error
          })
          if (info?.isFile()) entries.push({ name: entry.name, kind: 'file', bytes: info.size })
        }
        if (entries.length > ENTRY_LIMIT) break
      }
      return entriesOf(entries)
    },
    async download(parts, signal) {
      const handle = await open(await pathAt(parts, signal), constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK)
      try {
        const info = await handle.stat()
        if (!info.isFile()) throw new Error('只能下载普通文件。')
        if (info.size > FILE_LIMIT) throw new Error('单个文件最多可下载 32 MiB。')
        const chunks = []
        for await (const chunk of handle.createReadStream({ end: FILE_LIMIT, autoClose: false, signal })) {
          chunks.push(chunk)
        }
        return bounded(Buffer.concat(chunks))
      } finally {
        await handle.close()
      }
    },
  }
}

function iphoneFiles(python, serial) {
  async function run(action, parts, limit, options) {
    try {
      const { stdout } = await command(python, ['-I', AFC, action, serial, JSON.stringify(parts), String(limit)], options)
      return stdout
    } catch (error) {
      options.signal.throwIfAborted()
      if (error.code === 27) throw new Error('单个文件最多可下载 32 MiB。')
      throw new Error('无法读取 iPhone 媒体目录。请确认已解锁设备、信任本机，并验证 pymobiledevice3 配置。')
    }
  }
  return {
    root: 'iPhone 媒体',
    async list(parts, signal) {
      return entriesOf(JSON.parse(await run('list', parts, ENTRY_LIMIT + 1, { signal, timeout: 12000 })))
    },
    async download(parts, signal) {
      return bounded(await run('download', parts, FILE_LIMIT, {
        signal, timeout: 30000, encoding: 'buffer', maxBuffer: FILE_LIMIT + 1,
      }))
    },
  }
}

const harmonyRootSelect = [
  'base=""',
  'for d in /storage/media/100/local/files /sdcard /data/local/tmp; do if [ -d "$d" ] && [ -r "$d" ] && [ -x "$d" ]; then base=$(realpath "$d") && break; fi; done',
  'if [ -z "$base" ]; then printf "ERR:13\\n"; exit 13; fi',
  'p=$(realpath "$base$1" 2>/dev/null) || { printf "ERR:13\\n"; exit 13; }',
  'if [ "$p" != "$base$1" ]; then printf "ERR:13\\n"; exit 13; fi',
].join('; ')

const harmonyList = [
  'if [ ! -d "$p" ] || [ ! -r "$p" ] || [ ! -x "$p" ]; then printf "ERR:13\\n"; exit 13; fi',
  'printf "OK\\n"',
  'n=0',
  'for e in "$p"/* "$p"/.[!.]* "$p"/..?*; do [ -L "$e" ] && continue; if [ -d "$e" ]; then kind=folder; size=0; elif [ -f "$e" ]; then kind=file; size=$(stat -c %s "$e" 2>/dev/null) || continue; else continue; fi; printf "%s\\t%s\\t%s\\n" "$kind" "$size" "${e##*/}"; n=$((n+1)); [ "$n" -lt "$2" ] || break; done',
].join('; ')

const harmonyStatPath = [
  'if [ ! -f "$p" ] || [ ! -r "$p" ]; then printf "ERR:13\\n"; exit 13; fi',
  'size=$(stat -c %s "$p" 2>/dev/null) || { printf "ERR:13\\n"; exit 13; }',
  'if [ "$size" -gt "$2" ]; then printf "ERR:27\\n"; exit 27; fi',
  'printf "OK\\t%s\\n" "$p"',
].join('; ')

function harmonyFiles(hdc, serial) {
  async function runShell(parts, script, limit, options) {
    const path = parts.length ? '/' + parts.join('/') : ''
    let output
    try {
      const { stdout } = await command(hdc, ['-t', serial, 'shell', 'sh -c ' +
        [harmonyRootSelect + '; ' + script, 'dsh', path, String(limit)].map(shellWord).join(' ')], options)
      output = stdout
    } catch (error) {
      options.signal?.throwIfAborted()
      const text = String(error.stdout || '')
      if (error.code === 27 || /^ERR:27\b/m.test(text)) throw new Error('单个文件最多可下载 32 MiB。')
      throw new Error('无法读取鸿蒙设备文件。请确认设备仍连接，并检查该路径的访问权限。')
    }
    if (/^ERR:27\b/m.test(output)) throw new Error('单个文件最多可下载 32 MiB。')
    if (/^ERR:13\b/m.test(output)) {
      throw new Error('无法读取鸿蒙设备文件。请确认设备仍连接，并检查该路径的访问权限。')
    }
    return output
  }
  return {
    root: '鸿蒙文件',
    async list(parts, signal) {
      const output = await runShell(parts, harmonyList, ENTRY_LIMIT + 1, { signal, timeout: 10000 })
      const lines = output.split(/\r?\n/)
      if (lines[0]?.trim() !== 'OK') {
        throw new Error('无法读取鸿蒙设备文件。请确认设备仍连接，并检查该路径的访问权限。')
      }
      const entries = []
      for (const line of lines.slice(1)) {
        if (!line) continue
        const first = line.indexOf('\t')
        const second = first >= 0 ? line.indexOf('\t', first + 1) : -1
        if (first < 0 || second < 0) continue
        entries.push({
          kind: line.slice(0, first),
          bytes: Number(line.slice(first + 1, second)),
          name: line.slice(second + 1),
        })
      }
      return entriesOf(entries)
    },
    async download(parts, signal) {
      const output = await runShell(parts, harmonyStatPath, FILE_LIMIT, { signal, timeout: 10000 })
      const match = output.match(/^OK\t(\/[^\r\n]+)/m)
      const remotePath = match?.[1]
      if (!remotePath) {
        throw new Error('无法读取鸿蒙设备文件。请确认设备仍连接，并检查该路径的访问权限。')
      }
      const directory = await mkdtemp(join(tmpdir(), 'dsh-harmony-file-'))
      const destination = join(directory, 'download.bin')
      try {
        await command(hdc, ['-t', serial, 'file', 'recv', remotePath, destination], { signal, timeout: 30000 })
        return bounded(await readFile(destination, { signal }))
      } catch (error) {
        signal?.throwIfAborted()
        if (error.message?.includes('32 MiB')) throw error
        throw new Error('无法读取鸿蒙设备文件。请确认设备仍连接，并检查该路径的访问权限。')
      } finally {
        await rm(directory, { recursive: true, force: true }).catch(() => {})
      }
    },
  }
}

export function deviceFiles(device, config) {
  if (device.platform === 'android') {
    const adb = adbPath(config)
    return adb && androidFiles(adb, device.serial)
  }
  if (device.platform === 'harmony') {
    const hdc = hdcPath(config)
    return hdc && harmonyFiles(hdc, device.serial)
  }
  if (device.simulator) return simulatorFiles(device.serial)
  const python = executable(config.pythonPath) || executable(managedIOSPython(config))
  return python && iphoneFiles(python, device.serial)
}
