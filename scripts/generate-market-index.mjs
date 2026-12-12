import { execFileSync } from 'node:child_process'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const MAX_INLINE_ICON_BYTES = 32 * 1024

function git(args, cwd = root) {
  return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
}

function hasGitBlob(ref, filePath, cwd = root) {
  try {
    execFileSync('git', ['cat-file', '-e', `${ref}:${filePath}`], { cwd, stdio: 'ignore' })
    return true
  } catch {
    return false
  }
}

function normalizeRepoUrl(rawUrl) {
  return String(rawUrl || '')
    .replace(/^git\+/u, '')
    .replace(/\.git$/u, '')
}

export function validateMarketIndex(index) {
  if (!index || typeof index !== 'object') throw new Error('Index must be an object.')
  if (index.format !== 1) throw new Error('Index format must be 1.')
  if (!index.title || (typeof index.title !== 'string' && typeof index.title.en !== 'string')) {
    throw new Error('Index title must be a LocalizedText containing "en".')
  }
  if (!Array.isArray(index.plugins) || index.plugins.length === 0) {
    throw new Error('Index must contain at least one plugin.')
  }
  const seenPlugins = new Set()
  for (const plugin of index.plugins) {
    if (!plugin.name || seenPlugins.has(plugin.name)) {
      throw new Error(`Duplicate or missing plugin name: ${plugin.name}`)
    }
    seenPlugins.add(plugin.name)
    if (typeof plugin.icon === 'string' && plugin.icon.startsWith('data:')) {
      if (Buffer.byteLength(plugin.icon, 'utf8') > MAX_INLINE_ICON_BYTES) {
        throw new Error(`Inline icon exceeds 32 KiB for ${plugin.name}.`)
      }
    }
    if (!Array.isArray(plugin.versions) || plugin.versions.length === 0) {
      throw new Error(`Plugin ${plugin.name} must list at least one version.`)
    }
    const seenVersions = new Set()
    for (const entry of plugin.versions) {
      if (!entry.version || seenVersions.has(entry.version)) {
        throw new Error(`Duplicate or missing version for ${plugin.name}: ${entry.version}`)
      }
      seenVersions.add(entry.version)
      if (!Number.isInteger(entry.publishTimestamp) || entry.publishTimestamp <= 0) {
        throw new Error(`Invalid publishTimestamp for ${plugin.name}@${entry.version}.`)
      }
      if (!entry.source || !['npm', 'git'].includes(entry.source.type)) {
        throw new Error(`Invalid source type for ${plugin.name}@${entry.version}.`)
      }
      if (entry.source.type === 'git') {
        if (!/^https:\/\//u.test(entry.source.url || '')) {
          throw new Error(`Git source url must use https for ${plugin.name}@${entry.version}.`)
        }
        if (!/^[0-9a-f]{40}$/u.test(entry.source.commit || '')) {
          throw new Error(`Git source commit must be a 40-char lowercase hex SHA for ${plugin.name}@${entry.version}.`)
        }
      }
    }
  }
  return index
}

export async function buildMarketIndex(cwd = root) {
  const manifest = JSON.parse(await readFile(join(cwd, 'package.json'), 'utf8'))
  const enLocale = JSON.parse(await readFile(join(cwd, 'locale', 'en.json'), 'utf8'))
  const zhLocale = JSON.parse(await readFile(join(cwd, 'locale', 'zh.json'), 'utf8'))
  const iconSvg = await readFile(join(cwd, manifest.icon || 'assets/icon.svg'))
  const repoUrl = normalizeRepoUrl(manifest.repository?.url || 'https://github.com/ytlog/mobile-dev-preview')

  const tags = git(['tag', '--list', 'v*', '--sort=-v:refname'], cwd)
    .split('\n')
    .map(tag => tag.trim())
    .filter(Boolean)

  const versions = []
  const seen = new Set()
  for (const tag of tags) {
    if (!hasGitBlob(tag, 'package.json', cwd) || !hasGitBlob(tag, 'dist/client.js', cwd)) continue
    const tagManifest = JSON.parse(git(['show', `${tag}:package.json`], cwd))
    if (!tagManifest.version || seen.has(tagManifest.version)) continue
    seen.add(tagManifest.version)

    const commit = git(['rev-list', '-n', '1', tag], cwd)
    const publishTimestamp = Number(git(['log', '-1', '--format=%ct', tag], cwd))
    const entry = {
      version: tagManifest.version,
      publishTimestamp,
      source: {
        type: 'git',
        url: repoUrl,
        commit,
      },
    }
    if (tagManifest.engines?.dsh) {
      entry.engines = { dsh: tagManifest.engines.dsh }
    }
    versions.push(entry)
  }

  const index = {
    format: 1,
    title: {
      en: enLocale.meta.title,
      zh: zhLocale.meta.title,
    },
    description: {
      en: enLocale.meta.description,
      zh: zhLocale.meta.description,
    },
    plugins: [
      {
        name: manifest.name,
        title: {
          en: enLocale.meta.title,
          zh: zhLocale.meta.title,
        },
        description: {
          en: enLocale.meta.description,
          zh: zhLocale.meta.description,
        },
        icon: `data:image/svg+xml;base64,${iconSvg.toString('base64')}`,
        author: manifest.author,
        homepage: manifest.homepage,
        repository: { url: repoUrl },
        versions,
      },
    ],
  }

  return validateMarketIndex(index)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const outFlag = process.argv.indexOf('--output')
  const outputPath = outFlag !== -1 && process.argv[outFlag + 1]
    ? resolve(process.cwd(), process.argv[outFlag + 1])
    : join(root, 'index.json')
  const index = await buildMarketIndex(root)
  await mkdir(dirname(outputPath), { recursive: true })
  await writeFile(outputPath, JSON.stringify(index, null, 2) + '\n', 'utf8')
  console.log(outputPath)
}
