import test from 'node:test'
import assert from 'node:assert/strict'
import { products } from '../src/data/products.ts'
import { packageGeometry } from '../src/components/scene/packageModel.ts'
import { packagePalette } from '../src/components/scene/packageArtwork.ts'
import { packageSize } from '../src/components/scene/packaging.ts'

test('the catalogue has distinct pack profiles that leave space for adjacent facings', () => {
  const shapes = new Set()
  for (const product of products) {
    const { width, height, depth, shape } = packageSize(product)
    assert.ok(width > 0 && width < .37, product.name)
    assert.ok(height > 0 && height < .9, product.name)
    assert.ok(depth > 0 && depth <= .5, product.name)
    shapes.add(shape)
  }
  assert.ok(shapes.size >= 16)
})

test('every product sits on its shelf with printed artwork and a matching pointer target', () => {
  for (const product of products) {
    const { width, height, depth } = packageSize(product)
    const mesh = packageGeometry(product, packagePalette(product))
    mesh.computeBoundingBox()
    const { min, max } = mesh.boundingBox
    const tolerance = .005 // Allow for the raised pull tabs on cans.
    assert.ok(Math.abs(min.y) < tolerance && Math.abs(max.y - height) < tolerance, product.name)
    assert.ok(Math.max(-min.x, max.x) <= width / 2 + tolerance, product.name)
    assert.ok(Math.max(-min.z, max.z) <= depth / 2 + tolerance, product.name)
    const { uv, position, normal } = mesh.attributes
    assert.ok(position.array.every(Number.isFinite) && normal.array.every(Number.isFinite), product.name)
    assert.ok(uv.array.every(value => value >= 0 && value <= 1), product.name)
    // The blank margin is sampled at u=.047. Printed panels must use the rest of the map.
    assert.ok(uv.array.some((value, i) => i % 2 === 0 && value > .8), product.name)
    mesh.dispose()
  }
})
