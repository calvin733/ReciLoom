const maxSize = 1200

// Kecilkan foto di browser supaya upload cepat dan database tidak cepat penuh
export async function resizePhoto(file: File): Promise<Blob> {
  const image = await createImageBitmap(file).catch(() => {
    throw new Error('Choose a JPG, PNG, or WebP photo.')
  })
  const scale = Math.min(1, maxSize / Math.max(image.width, image.height))

  const canvas = document.createElement('canvas')
  canvas.width = Math.round(image.width * scale)
  canvas.height = Math.round(image.height * scale)

  const context = canvas.getContext('2d')
  if (!context) throw new Error("This browser can't process photos.")
  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(image, 0, 0, canvas.width, canvas.height)

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Couldn't read this photo."))),
      'image/jpeg',
      0.85,
    )
  })
}
