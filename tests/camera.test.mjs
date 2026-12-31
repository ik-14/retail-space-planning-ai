import { test } from 'node:test'
import assert from 'node:assert/strict'
import { OrthographicCamera, Vector3 } from 'three'
import { cameraFrame } from '../src/logic/cameraFrame.ts'

for (const [width, height] of [[390, 416], [320, 216], [515, 730], [1180, 530]]) {
  test(`2D fits the uprights, labels and staged products at ${width} × ${height}`, () => {
    for (const bays of [1, 2, 3, 6]) {
      for (const shelves of [2, 4, 6]) {
        const centerX = (bays - 1) * 3.5 / 2
        const stagingY = Math.max(4, shelves) + 1
        const { zoom, midY } = cameraFrame(width, height, centerX, stagingY)
        const camera = new OrthographicCamera(-width / 2, width / 2, height / 2, -height / 2)
        camera.position.set(centerX, midY, 10)
        camera.zoom = zoom
        camera.updateProjectionMatrix()
        camera.updateMatrixWorld()
        for (const x of [-1.53, 2 * centerX + 1.53]) {
          for (const y of [-0.35, stagingY + 0.55]) {
            const point = new Vector3(x, y, 0).project(camera)
            assert.ok(Math.abs(point.x) < 1 && Math.abs(point.y) < 1)
          }
        }
      }
    }
  })
}
