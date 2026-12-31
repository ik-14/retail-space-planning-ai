export const verticalFov = 50

export function cameraFrame(width: number, height: number, centerX: number, stagingY: number) {
  // The first bay is centred on x=0 and each upright is 1.5 units away.
  // Leave room below for the labels and above for staged products.
  const fullWidth = 2 * centerX + 4
  const fullHeight = stagingY + 1.7
  const pixelsPerUnit = Math.min(Math.max(width, 1) / fullWidth, Math.max(height, 1) / fullHeight)
  const visibleHeight = Math.max(height, 1) / pixelsPerUnit
  return {
    midY: stagingY / 2,
    zoom: pixelsPerUnit,
    distance: visibleHeight / (2 * Math.tan(verticalFov * Math.PI / 360)) + 0.45,
  }
}
