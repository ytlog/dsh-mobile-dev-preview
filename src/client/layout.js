import { clamp } from './geometry.js'
import { defaultT } from './locales.js'

const BOUNDS = /^\[(-?\d+),(-?\d+)\]\[(-?\d+),(-?\d+)\]$/
const MAX_NODES = 6000

export function androidLayout(xml, width, height, t = defaultT) {
  const document = new DOMParser().parseFromString(xml, 'application/xml')
  const root = document.documentElement
  if (root.localName !== 'hierarchy' || document.querySelector('parsererror')) {
    throw new Error(t('layout.invalidXml'))
  }
  const pending = [{ source: root, parent: null, depth: 0 }]
  const nodes = []
  for (let count = 0; pending.length && count < MAX_NODES; count++) {
    const { source, parent, depth } = pending.pop()
    const match = source.getAttribute('bounds')?.match(BOUNDS)
    let owner = parent
    if (match) {
      const [, left, top, right, bottom] = match.map(Number)
      const start = { x: clamp(left / width), y: clamp(top / height) }
      const end = { x: clamp(right / width), y: clamp(bottom / height) }
      const w = end.x - start.x
      const h = end.y - start.y
      const identifier = source.getAttribute('resource-id')?.slice(0, 180) || ''
      const type = source.getAttribute('class')?.slice(0, 160) || 'View'
      const label = source.getAttribute('password') === 'true' ? '' :
        (source.getAttribute('text') || source.getAttribute('content-desc') || '').trim().slice(0, 100)
      if (w > 0 && h > 0 && (w < 0.97 || h < 0.97 || identifier || label)) {
        owner = { start, end, parent, depth, area: w * h, identifier, type, label }
        nodes.push(owner)
      }
    }
    for (let child = source.lastElementChild; child; child = child.previousElementSibling) {
      if (child.localName === 'node') pending.push({ source: child, parent: owner, depth: depth + 1 })
    }
  }
  return nodes
}

export function harmonyLayout(tree, width, height, t = defaultT) {
  if (!tree || typeof tree !== 'object') throw new Error(t('layout.invalidHarmony'))
  const roots = Array.isArray(tree) ? tree : [tree]
  const pending = roots.map(source => ({ source, parent: null, depth: 0 })).reverse()
  const nodes = []
  for (let count = 0; pending.length && count < MAX_NODES; count++) {
    const { source, parent, depth } = pending.pop()
    const attrs = source?.attributes ?? source
    const match = typeof attrs?.bounds === 'string' ? attrs.bounds.replace(/\s/g, '').match(BOUNDS) : null
    let owner = parent
    if (match) {
      const [, left, top, right, bottom] = match.map(Number)
      const start = { x: clamp(left / width), y: clamp(top / height) }
      const end = { x: clamp(right / width), y: clamp(bottom / height) }
      const w = end.x - start.x
      const h = end.y - start.y
      const identifier = String(attrs.id || attrs.key || '').slice(0, 180)
      const type = String(attrs.type || 'Component').slice(0, 160)
      const secret = attrs.password === true || attrs.password === 'true' || attrs.inputType === 'password'
      const label = secret ? '' : String(attrs.text || attrs.description || '').trim().slice(0, 100)
      if (w > 0 && h > 0 && (w < 0.97 || h < 0.97 || identifier || label)) {
        owner = { start, end, parent, depth, area: w * h, identifier, type, label }
        nodes.push(owner)
      }
    }
    const children = Array.isArray(source?.children) ? source.children : []
    for (let index = children.length - 1; index >= 0; index--) {
      const child = children[index]
      if (child && typeof child === 'object') pending.push({ source: child, parent: owner, depth: depth + 1 })
    }
  }
  return nodes
}

export function iosSimulatorLayout(tree, width, height, t = defaultT) {
  const roots = Array.isArray(tree) ? tree : (tree && typeof tree === 'object' ? [tree] : null)
  if (!roots) throw new Error(t('layout.invalidIosSimulator'))
  const fallbackWidth = width || roots[0]?.frame?.width || 0
  const fallbackHeight = height || roots[0]?.frame?.height || 0
  if (!(fallbackWidth > 0 && fallbackHeight > 0)) return []
  const pending = []
  for (let index = roots.length - 1; index >= 0; index--) {
    const root = roots[index]
    if (root && typeof root === 'object') pending.push({ source: root, parent: null, depth: 0 })
  }
  const nodes = []
  for (let count = 0; pending.length && count < MAX_NODES; count++) {
    const { source, parent, depth } = pending.pop()
    const frame = source?.frame
    let owner = parent
    if (frame && Number.isFinite(frame.x) && Number.isFinite(frame.y) &&
        Number.isFinite(frame.width) && Number.isFinite(frame.height)) {
      const start = { x: clamp(frame.x / fallbackWidth), y: clamp(frame.y / fallbackHeight) }
      const end = { x: clamp((frame.x + frame.width) / fallbackWidth), y: clamp((frame.y + frame.height) / fallbackHeight) }
      const w = end.x - start.x
      const h = end.y - start.y
      const identifier = String(source.AXUniqueId || '').slice(0, 180)
      const type = String(source.type || source.role?.replace(/^AX/, '') || 'Element').slice(0, 160)
      const secret = source.role === 'AXSecureTextField' || source.type === 'SecureTextField'
      const rawValue = typeof source.AXValue === 'string' ? source.AXValue : ''
      const label = secret ? '' : String(source.AXLabel || source.title || rawValue).trim().slice(0, 100)
      if (w > 0 && h > 0 && (w < 0.97 || h < 0.97 || identifier || label)) {
        owner = { start, end, parent, depth, area: w * h, identifier, type, label }
        nodes.push(owner)
      }
    }
    const children = Array.isArray(source?.children) ? source.children : []
    for (let index = children.length - 1; index >= 0; index--) {
      const child = children[index]
      if (child && typeof child === 'object') pending.push({ source: child, parent: owner, depth: depth + 1 })
    }
  }
  return nodes
}

// WDA XML uses logical screen points. The screenshot is usually 2x or 3x.
export function wdaLayout(xml, t = defaultT) {
  const doc = new DOMParser().parseFromString(xml, 'application/xml')
  if (doc.querySelector('parsererror')) throw new Error(t('layout.invalidIos'))
  const app = doc.querySelector('XCUIElementTypeApplication') || doc.documentElement
  const width = Number(app.getAttribute('width'))
  const height = Number(app.getAttribute('height'))
  if (!(width > 0 && height > 0)) return []
  const tree = { children: [] }
  const pending = [{ element: app, parent: tree }]
  for (let i = 0; pending.length && i < MAX_NODES; i++) {
    const { element, parent } = pending.pop()
    const attr = key => element.getAttribute(key)
    if (attr('visible') === 'false' && element.childElementCount === 0) continue
    const type = (attr('type') || element.localName).replace(/^XCUIElementType/, '')
    const node = {
      type, children: [],
      frame: { x: Number(attr('x')), y: Number(attr('y')), width: Number(attr('width')), height: Number(attr('height')) },
      AXUniqueId: attr('identifier') || (type === 'SecureTextField' ? '' : attr('name')),
      AXLabel: attr('label'),
    }
    parent.children.push(node)
    for (let child = element.lastElementChild; child; child = child.previousElementSibling) {
      pending.push({ element: child, parent: node })
    }
  }
  return iosSimulatorLayout(tree.children, width, height, t)
}

export function hitLayout(nodes, point, radius) {
  let best = null
  let bestDistance = Infinity
  for (const node of nodes) {
    const dx = Math.max(0, node.start.x - point.x, point.x - node.end.x) / radius.x
    const dy = Math.max(0, node.start.y - point.y, point.y - node.end.y) / radius.y
    const distance = dx * dx + dy * dy
    if (distance > 1 || distance > bestDistance) continue
    if (!best || distance < bestDistance || node.area < best.area ||
        (node.area === best.area && node.depth > best.depth)) {
      best = node
      bestDistance = distance
    }
  }
  return best
}

export function parentElement(element) {
  let parent = element?.parent
  while (parent) {
    const sameBounds = parent.start.x === element.start.x && parent.start.y === element.start.y &&
      parent.end.x === element.end.x && parent.end.y === element.end.y
    if (!sameBounds) return parent
    parent = parent.parent
  }
  return element
}

export function layoutTitle(element, compact = false) {
  if (!element) return ''
  const id = compact ? element.identifier?.split('/').at(-1) : element.identifier
  return [element.type.split('.').at(-1), id || element.label].filter(Boolean).join(' · ')
}

export function similarPixels(first, second) {
  let changed = 0
  let difference = 0
  for (let offset = 0; offset < first.length; offset += 4) {
    const delta = (Math.abs(first[offset] - second[offset]) +
      Math.abs(first[offset + 1] - second[offset + 1]) + Math.abs(first[offset + 2] - second[offset + 2])) / 3
    difference += delta
    if (delta > 35) changed++
  }
  const pixels = first.length / 4
  return changed <= pixels * 0.08 && difference <= pixels * 8
}

export function matchesFrozenFrame(frame, screenshot) {
  if (Math.abs(frame.width / frame.height - screenshot.width / screenshot.height) > 0.013) return false
  const width = frame.width > frame.height ? 96 : 48
  const height = frame.width > frame.height ? 48 : 96
  const read = (image) => {
    // A fresh surface samples each source independently, even when it includes transparency.
    const sample = document.createElement('canvas')
    sample.width = width
    sample.height = height
    const gc = sample.getContext('2d', { willReadFrequently: true })
    gc.drawImage(image, 0, 0, width, height)
    return gc.getImageData(0, 0, width, height).data
  }
  return similarPixels(read(frame), read(screenshot))
}
