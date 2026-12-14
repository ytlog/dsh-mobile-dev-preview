// Estimate visible bounds only. Never infer accessibility identifiers or text.
export function visualRegions({ data, width, height }, type) {
  const edges = new Uint8Array(width * height)
  const queue = new Int32Array(edges.length)
  const regions = []
  for (let y = 1; y < height; y++) {
    for (let x = 1; x < width; x++) {
      const pixel = y * width + x
      for (let channel = 0; channel < 3; channel++) {
        const i = pixel * 4 + channel
        if (Math.abs(data[i] - data[i - 4]) >= 32 || Math.abs(data[i] - data[i - width * 4]) >= 32) {
          edges[pixel] = 1
          break
        }
      }
    }
  }
  // Group nearby strokes on the downsampled image. Reject noise, textures
  // and large enclosing borders that would intercept most manual clicks.
  for (let seed = 0; seed < edges.length && regions.length < 350; seed++) {
    if (!edges[seed]) continue
    queue[0] = seed
    edges[seed] = 0
    let count = 1, left = width, top = height, right = 0, bottom = 0
    for (let i = 0; i < count; i++) {
      const x = queue[i] % width, y = Math.floor(queue[i] / width)
      left = Math.min(left, x)
      top = Math.min(top, y)
      right = Math.max(right, x)
      bottom = Math.max(bottom, y)
      for (let row = Math.max(0, y - 1); row <= Math.min(height - 1, y + 1); row++) {
        for (let col = Math.max(0, x - 3); col <= Math.min(width - 1, x + 3); col++) {
          const index = row * width + col
          if (!edges[index]) continue
          edges[index] = 0
          queue[count++] = index
        }
      }
    }
    const w = right - left, h = bottom - top
    if (w < 8 || h < 5 || count < 16 || w * h > width * height * 0.65) continue
    const start = { x: left / width, y: top / height }
    const end = { x: right / width, y: bottom / height }
    regions.push({ start, end, area: w * h / edges.length, type, label: '', identifier: '', depth: 0, parent: null })
  }
  return regions
}

export function estimateLayout(frame, type) {
  const sample = document.createElement('canvas')
  const scale = Math.min(1, 720 / Math.max(frame.width, frame.height))
  sample.width = Math.max(1, Math.round(frame.width * scale))
  sample.height = Math.max(1, Math.round(frame.height * scale))
  const context = sample.getContext('2d', { willReadFrequently: true })
  context.drawImage(frame, 0, 0, sample.width, sample.height)
  return visualRegions(context.getImageData(0, 0, sample.width, sample.height), type)
}
