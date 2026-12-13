import { execFile, spawn } from 'node:child_process'
import { accessSync, constants, readdirSync, statSync } from 'node:fs'
import { delimiter, dirname, isAbsolute, join, resolve } from 'node:path'
import { homedir } from 'node:os'
import { promisify } from 'node:util'
import { managedIOSPython, managedPaths } from './tool-paths.js'

const exec = promisify(execFile)
export const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms))

export function executable(command) {
  if (!command) return undefined
  const suffixes = process.platform === 'win32' && !/\.exe$/i.test(command) ? ['.exe', ''] : ['']
  const dirs = isAbsolute(command) ? [null] : (process.env.PATH || '').split(delimiter)
  for (const dir of dirs) {
    if (dir === '') continue
    for (const suffix of suffixes) {
      const path = dir === null ? command + suffix : resolve(dir, command + suffix)
      try {
        if (!statSync(path, { throwIfNoEntry: false })?.isFile()) continue
        if (process.platform !== 'win32') accessSync(path, constants.X_OK)
        return path
      } catch {}
    }
  }
}

export function adbPath(config) {
  const sdk = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT ||
    (process.platform === 'darwin' ? join(homedir(), 'Library', 'Android', 'sdk') :
      process.platform === 'win32' ? join(process.env.LOCALAPPDATA || homedir(), 'Android', 'Sdk') :
        join(homedir(), 'Android', 'Sdk'))
  return executable(config.adbPath) || executable('adb') || executable(join(sdk, 'platform-tools', 'adb')) ||
    (process.platform === 'darwin' && (executable('/opt/homebrew/bin/adb') || executable('/usr/local/bin/adb'))) ||
    executable(managedPaths(config).adb)
}

export function iosTool(config) {
  const explicit = executable(config.pymobiledevice3Path)
  if (explicit) return { file: explicit, prefix: [] }
  const managed = executable(managedIOSPython(config))
  if (managed) return { file: managed, prefix: ['-I', '-m', 'pymobiledevice3'] }
  const direct = executable('pymobiledevice3')
  if (direct) return { file: direct, prefix: [] }
  const python = executable(config.pythonPath)
  if (python) return { file: python, prefix: ['-m', 'pymobiledevice3'] }
}

export function goIosPath(config) {
  return executable(config.goIosPath) || executable('ios') || executable(managedPaths(config).goIos)
}

export function ffmpegPath(config) {
  return executable(config.ffmpegPath) || executable(managedPaths(config).ffmpeg) || executable('ffmpeg')
}

export function axePath(config = {}) {
  if (process.platform !== 'darwin') return undefined
  return executable(config.axePath) || executable('axe') ||
    executable('/opt/homebrew/bin/axe') || executable('/usr/local/bin/axe') ||
    executable(managedPaths(config).axe)
}

function hdcInSdk(root) {
  if (!root) return undefined
  for (const relative of [
    ['default', 'openharmony', 'toolchains', 'hdc'],
    ['openharmony', 'toolchains', 'hdc'],
    ['toolchains', 'hdc'],
    ['hdc'],
  ]) {
    const found = executable(join(root, ...relative))
    if (found) return found
  }
  try {
    const entries = readdirSync(root, { withFileTypes: true })
      .filter(entry => entry.isDirectory())
      .map(entry => entry.name)
      .sort((a, b) => b.localeCompare(a, undefined, { numeric: true }))
    for (const entry of entries) {
      const found = executable(join(root, entry, 'toolchains', 'hdc'))
      if (found) return found
    }
  } catch {}
}

export function hdcPath(config = {}) {
  const direct = executable(config.hdcPath) || executable('hdc') ||
    executable(process.env.HDC_PATH) || (process.env.HDC_PATH && executable(join(process.env.HDC_PATH, 'hdc')))
  if (direct) return direct
  const home = homedir()
  const roots = [
    process.env.DEVECO_SDK_HOME,
    process.env.DEVECO_STUDIO_HOME && join(process.env.DEVECO_STUDIO_HOME, 'sdk'),
    process.env.OHOS_BASE_SDK_HOME,
    process.env.OHOS_SDK_HOME,
    process.env.HOS_SDK_HOME,
  ]
  if (process.platform === 'darwin') {
    roots.push(
      '/Applications/DevEco-Studio.app/Contents/sdk',
      join(home, 'Applications', 'DevEco-Studio.app', 'Contents', 'sdk'),
      join(home, 'Library', 'OpenHarmony', 'Sdk'),
      join(home, 'Library', 'Huawei', 'Sdk', 'openharmony'),
      join(home, 'Library', 'Huawei', 'Sdk', 'hmscore'),
      join(home, 'command-line-tools', 'sdk'),
    )
  } else if (process.platform === 'win32') {
    const local = process.env.LOCALAPPDATA || home
    const programFiles = process.env.ProgramFiles || 'C:\\Program Files'
    const programFilesX86 = process.env['ProgramFiles(x86)']
    roots.push(
      join(programFiles, 'Huawei', 'DevEco Studio', 'sdk'),
      programFilesX86 && join(programFilesX86, 'Huawei', 'DevEco Studio', 'sdk'),
      join(local, 'Huawei', 'DevEco Studio', 'sdk'),
      join(local, 'OpenHarmony', 'Sdk'),
      join(local, 'Huawei', 'Sdk', 'openharmony'),
      join(local, 'Huawei', 'Sdk', 'hmscore'),
      join(home, 'command-line-tools', 'sdk'),
    )
  } else {
    roots.push(
      '/opt/DevEco-Studio/sdk',
      join(home, 'DevEco-Studio', 'sdk'),
      '/opt/command-line-tools/sdk',
      join(home, 'command-line-tools', 'sdk'),
      join(home, 'OpenHarmony', 'Sdk'),
      join(home, 'Huawei', 'Sdk', 'openharmony'),
      join(home, 'Huawei', 'Sdk', 'hmscore'),
    )
  }
  for (const root of roots) {
    const found = hdcInSdk(root)
    if (found) return found
  }
  if (process.platform === 'darwin') {
    return executable('/opt/homebrew/bin/hdc') || executable('/usr/local/bin/hdc')
  }
  if (process.platform !== 'win32') {
    return executable('/usr/local/bin/hdc') || executable('/usr/bin/hdc') || executable(join(home, '.local', 'bin', 'hdc'))
  }
}

function existingFile(file) {
  if (!file) return undefined
  try {
    return statSync(file, { throwIfNoEntry: false })?.isFile() ? file : undefined
  } catch {
    return undefined
  }
}

function agentInPluginLib(directory) {
  if (!directory) return undefined
  try {
    const entries = readdirSync(directory, { withFileTypes: true })
      .filter(entry => entry.isFile())
      .map(entry => entry.name)
    const jars = entries
      .filter(name => /^hosscrcpy.*\.jar$/i.test(name))
      .sort((a, b) => b.localeCompare(a, undefined, { numeric: true }))
    if (jars.length) return { kind: 'jar', path: join(directory, jars[0]) }
    const agents = entries
      .filter(name => /^(?:uitest_)?agent.*\.so$/i.test(name))
      .sort((a, b) => b.localeCompare(a, undefined, { numeric: true }))
    if (agents.length) return { kind: 'so', path: join(directory, agents[0]) }
  } catch {}
}

export function harmonyAgentSource(config = {}) {
  const configured = config.harmonyAgentPath ?? process.env.DSH_MOBILE_HARMONY_AGENT
  if (configured === '') return undefined
  if (configured) {
    const file = existingFile(configured)
    if (file) return { kind: /\.(?:jar|zip)$/i.test(file) ? 'jar' : 'so', path: file }
  }
  const libDirs = []
  const seen = new Set()
  const addDir = dir => {
    if (!dir) return
    const normalized = resolve(dir)
    if (!seen.has(normalized)) {
      seen.add(normalized)
      libDirs.push(normalized)
    }
  }
  const hdc = hdcPath(config)
  if (hdc) {
    let cursor = dirname(hdc)
    for (let depth = 0; depth < 6; depth++) {
      addDir(join(cursor, 'plugins', 'screen-mirroring', 'lib'))
      const parent = dirname(cursor)
      if (parent === cursor) break
      cursor = parent
    }
  }
  if (process.env.DEVECO_STUDIO_HOME) {
    addDir(join(process.env.DEVECO_STUDIO_HOME, 'plugins', 'screen-mirroring', 'lib'))
  }
  const home = homedir()
  if (process.platform === 'darwin') {
    addDir('/Applications/DevEco-Studio.app/Contents/plugins/screen-mirroring/lib')
    addDir(join(home, 'Applications', 'DevEco-Studio.app', 'Contents', 'plugins', 'screen-mirroring', 'lib'))
  } else if (process.platform === 'win32') {
    const local = process.env.LOCALAPPDATA || home
    const programFiles = process.env.ProgramFiles || 'C:\\Program Files'
    const programFilesX86 = process.env['ProgramFiles(x86)']
    addDir(join(programFiles, 'Huawei', 'DevEco Studio', 'plugins', 'screen-mirroring', 'lib'))
    if (programFilesX86) addDir(join(programFilesX86, 'Huawei', 'DevEco Studio', 'plugins', 'screen-mirroring', 'lib'))
    addDir(join(local, 'Huawei', 'DevEco Studio', 'plugins', 'screen-mirroring', 'lib'))
  } else {
    addDir('/opt/DevEco-Studio/plugins/screen-mirroring/lib')
    addDir(join(home, 'DevEco-Studio', 'plugins', 'screen-mirroring', 'lib'))
  }
  for (const dir of libDirs) {
    const found = agentInPluginLib(dir)
    if (found) return found
  }
}

export function command(file, args, options = {}) {
  return exec(file, args, { timeout: 8000, maxBuffer: 1024 * 1024, windowsHide: true, ...options })
}

export function childProcess(file, args, stdio = ['ignore', 'pipe', 'pipe']) {
  const child = spawn(file, args, { stdio, windowsHide: true })
  let output = ''
  let failed
  const append = (chunk) => { output = (output + chunk.toString()).slice(-4000) }
  child.stderr?.on('data', append)
  // Commands with binary stdout use a separate piping path.
  if (stdio[0] === 'ignore') child.stdout?.on('data', append)
  child.on('error', (error) => { failed = error })
  const stopped = new Promise(resolve => child.once('close', resolve))
  return {
    child, stopped, output: () => failed?.message || output.trim(),
    get ended() { return !!failed || child.exitCode !== null || child.signalCode !== null },
    stop() {
      if (child.exitCode === null && child.signalCode === null) child.kill()
    },
  }
}
