import { CanvasTexture, SRGBColorSpace } from 'three'
import type { Product } from '../../types'
import { packagePalette, paintLabel } from './packageArtwork'
import { packageGeometry } from './packageModel'
import { packageSize } from './packaging'

// Share the forty catalogue prints and meshes between placements and drag previews.
function makePrint(product: Product) {
  const { width, height } = packageSize(product)
  const label = document.createElement('canvas')
  label.width = 256
  label.height = Math.round(Math.max(128, Math.min(460, 256 * height / width)))
  paintLabel(label.getContext('2d')!, product)
  const thumbnail = document.createElement('canvas')
  thumbnail.width = 52
  thumbnail.height = Math.round(52 * label.height / label.width)
  thumbnail.getContext('2d')!.drawImage(label, 0, 0, thumbnail.width, thumbnail.height)

  const atlas = document.createElement('canvas')
  atlas.width = 288
  atlas.height = label.height
  const ctx = atlas.getContext('2d')!
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, 32, atlas.height)
  ctx.drawImage(label, 32, 0)
  const texture = new CanvasTexture(atlas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  return { texture, preview: thumbnail.toDataURL() }
}

const prints = new Map<string, ReturnType<typeof makePrint>>()
const models = new Map<string, ReturnType<typeof packageGeometry>>()

export function productPrint(product: Product) {
  if (!prints.has(product.id)) prints.set(product.id, makePrint(product))
  return prints.get(product.id)!
}

export function productModel(product: Product) {
  if (!models.has(product.id)) models.set(product.id, packageGeometry(product, packagePalette(product)))
  return models.get(product.id)!
}
