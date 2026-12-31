import { useLayoutEffect, useRef, type ComponentRef } from 'react'
import { PerspectiveCamera } from 'three'
import { useThree } from '@react-three/fiber'
import { OrbitControls, OrthographicCamera } from '@react-three/drei'
import { useUIStore } from '../../store/uiStore'
import { useInteractionStore } from '../../store/interactionStore'
import { cameraFrame } from '../../logic/cameraFrame'

interface CameraControllerProps {
  centerX: number
  stagingY: number
  compact: boolean
}

export function CameraController({ centerX, stagingY, compact }: CameraControllerProps) {
  const is2D = useUIStore((s) => s.viewMode === '2d')
  const camera = useThree((s) => s.camera)
  const { width, height } = useThree((s) => s.size)
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null)
  const { midY, zoom, distance } = cameraFrame(width, height, centerX, stagingY)

  // OrbitControls listens for native pointer moves on the document. Lock it
  // on product press, before the first move can reach it between renders.
  useLayoutEffect(() => {
    const orbit = controls.current
    if (!orbit) return
    const sync = ({ mode, productPointerDown }: ReturnType<typeof useInteractionStore.getState>) => {
      orbit.enabled = !productPointerDown && mode.type === 'idle'
    }
    sync(useInteractionStore.getState())
    return useInteractionStore.subscribe(sync)
  }, [camera])

  // Canvas owns the 3D camera. Only the flat view temporarily replaces it.
  // Reframe on a layout or camera change, leaving manual pan and zoom alone.
  useLayoutEffect(() => {
    if (!width || !height) return
    if (camera instanceof PerspectiveCamera) {
      if (compact) camera.position.set(centerX + distance * 0.24, midY + distance * 0.17, distance)
      else camera.position.set(centerX, midY + 0.55, distance)
    } else {
      camera.position.set(centerX, midY, 10)
    }
    camera.lookAt(centerX, midY, 0)
    camera.updateProjectionMatrix()
    controls.current?.target.set(centerX, midY, 0)
    controls.current?.update()
  }, [camera, width, height, centerX, midY, distance, compact])

  return (
    <>
      {is2D && <OrthographicCamera makeDefault zoom={zoom} />}
      <OrbitControls
        ref={controls}
        enableRotate={!is2D}
        minAzimuthAngle={-Math.PI / 3}
        maxAzimuthAngle={Math.PI / 3}
        minPolarAngle={Math.PI / 6}
        maxPolarAngle={Math.PI / 2}
      />
    </>
  )
}
