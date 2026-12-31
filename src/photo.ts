export async function savePhoto(view: HTMLCanvasElement, mist: number) {
  // Cloud mist is the only part of the scenery drawn outside the WebGL canvas.
  let image = view
  if (mist > 0) {
    image = document.createElement('canvas')
    image.width = view.width
    image.height = view.height
    const ctx = image.getContext('2d')!
    ctx.drawImage(view, 0, 0)
    ctx.fillStyle = 'white'
    ctx.globalAlpha = mist
    ctx.fillRect(0, 0, image.width, image.height)
  }
  const blob = await new Promise<Blob | null>((resolve) => image.toBlob(resolve, 'image/png'))
  if (!blob) return
  const stamp = new Date().toISOString().replaceAll(':', '-')
  const file = new File([blob], `inkwing-${stamp}.png`, { type: blob.type })

  // The iOS share sheet offers Save Image directly to Photos.
  if ('standalone' in navigator && navigator.maxTouchPoints > 1 && navigator.canShare?.({ files: [file] })) {
    try {
      return await navigator.share({ files: [file] })
    } catch (error) {
      if ((error as Error).name === 'AbortError') return
    }
  }
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = file.name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}
