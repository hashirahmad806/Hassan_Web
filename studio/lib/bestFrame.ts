/**
 * How well one frame of a video would do as its cover: higher is better. Prefers sharp, evenly lit
 * scenes with many shades, and avoids black, white and blurred moments and plain cards with a logo
 * or words. `pixels` is RGBA.
 */
export function scoreFrame(pixels: ArrayLike<number>, width: number, height: number): number {
  const light = new Float32Array(width * height)
  const shades = new Array<number>(32).fill(0)
  let sum = 0
  for (let i = 0; i < light.length; i++) {
    light[i] = 0.299 * pixels[i * 4] + 0.587 * pixels[i * 4 + 1] + 0.114 * pixels[i * 4 + 2]
    sum += light[i]
    shades[Math.min(31, light[i] >> 3)]++
  }
  const mean = sum / light.length
  let spread = 0
  for (const value of light) spread += (value - mean) ** 2
  const contrast = Math.sqrt(spread / light.length)

  let edges = 0
  for (let y = 1; y < height - 1; y++)
    for (let x = 1; x < width - 1; x++) {
      const i = y * width + x
      edges += Math.abs(4 * light[i] - light[i - 1] - light[i + 1] - light[i - width] - light[i + width])
    }
  const sharpness = edges / (width * height)

  // 1 for a well-lit frame, towards 0 for a nearly black or white one
  const exposure = Math.max(0, 1 - Math.abs(mean - 125) / 125)
  // Near 1 for a filmed scene, which has many shades. A card has a few that fill most of it.
  const variety =
    -shades.reduce((total, count) => total + (count ? (count / light.length) * Math.log2(count / light.length) : 0), 0) / 5
  return exposure * variety ** 2 * (Math.min(contrast, 70) + 2 * Math.min(sharpness, 40))
}

/** Moments to look at. The very start and end are often black or a logo. */
export const momentsOf = (duration: number) =>
  [0.05, 0.15, 0.25, 0.38, 0.5, 0.62, 0.75, 0.88].map((part) => part * duration)

const once = (video: HTMLVideoElement, event: string) =>
  new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('The video took too long to load')), 20000)
    const finish = (action: () => void) => () => {
      clearTimeout(timer)
      action()
    }
    video.addEventListener(event, finish(resolve), { once: true })
    video.addEventListener('error', finish(() => reject(new Error('The video cannot be read'))), { once: true })
  })

/** Looks through a video and returns its best frame as a JPEG. */
export async function bestFrame(url: string): Promise<Blob> {
  const video = document.createElement('video')
  video.crossOrigin = 'anonymous'
  video.muted = true
  video.playsInline = true
  video.preload = 'auto'
  try {
    const ready = once(video, 'loadeddata')
    video.src = url
    await ready

    const small = document.createElement('canvas')
    small.width = 160
    small.height = Math.max(3, Math.round((160 * video.videoHeight) / video.videoWidth))
    const sketch = small.getContext('2d', { willReadFrequently: true })!

    const goTo = async (time: number) => {
      const moved = once(video, 'seeked')
      video.currentTime = time
      await moved
    }
    let best = { time: 0, score: -1 }
    for (const time of momentsOf(video.duration)) {
      await goTo(time)
      sketch.drawImage(video, 0, 0, small.width, small.height)
      const { data } = sketch.getImageData(0, 0, small.width, small.height)
      const score = scoreFrame(data, small.width, small.height)
      if (score > best.score) best = { time, score }
    }

    await goTo(best.time)
    const scale = Math.min(1, 1600 / Math.max(video.videoWidth, video.videoHeight))
    const full = document.createElement('canvas')
    full.width = Math.round(video.videoWidth * scale)
    full.height = Math.round(video.videoHeight * scale)
    full.getContext('2d')!.drawImage(video, 0, 0, full.width, full.height)
    return await new Promise<Blob>((resolve, reject) =>
      full.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('No picture'))), 'image/jpeg', 0.88),
    )
  } finally {
    video.removeAttribute('src')
    video.load()
  }
}
