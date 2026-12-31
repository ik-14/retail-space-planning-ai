import { useRef, useState } from 'react'
import type { ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import { useInteractionStore } from '../../store/interactionStore'
import { usePlanogramStore } from '../../store/planogramStore'
import { useCatalogStore } from '../../store/catalogStore'
import { useNotificationStore } from '../../store/notificationStore'
import { useUIStore } from '../../store/uiStore'
import { findPlacementPosition } from '../../logic/gridSnap'
import { ProductBox } from './ProductBox'
import type { Product } from '../../types'

interface DraggableStagingProductProps {
  product: Product
  position: [number, number, number]
}

const dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0)
const DRAG_THRESHOLD = 0.05

export function DraggableStagingProduct({ product, position }: DraggableStagingProductProps) {
  const meshRef = useRef<THREE.Mesh>(null)
  const [isDragging, setIsDragging] = useState(false)
  const downPosRef = useRef<THREE.Vector3 | null>(null)
  const hasDraggedRef = useRef(false)

  const mode = useInteractionStore((s) => s.mode)
  const startPlacing = useInteractionStore((s) => s.startPlacing)
  const cancel = useInteractionStore((s) => s.cancel)
  const setGhostPosition = useInteractionStore((s) => s.setGhostPosition)
  const setHoveredSlot = useInteractionStore((s) => s.setHoveredSlot)
  const setProductPointerDown = useInteractionStore((s) => s.setProductPointerDown)

  const addPlacement = usePlanogramStore((s) => s.addPlacement)
  const planogram = usePlanogramStore((s) => s.activePlanogram)
  const removeFromStaging = useCatalogStore((s) => s.removeFromStaging)
  const addNotification = useNotificationStore((s) => s.addNotification)
  const selectPlacement = useUIStore((s) => s.selectPlacement)

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    if (mode.type !== 'idle') return

    const point = e.ray.intersectPlane(dragPlane, new THREE.Vector3())
    if (!point) return

    downPosRef.current = point.clone()
    hasDraggedRef.current = false
    setProductPointerDown(true)
    ;(e.target as Element)?.setPointerCapture?.(e.pointerId)
  }

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (!downPosRef.current || !useInteractionStore.getState().productPointerDown) return
    e.stopPropagation()

    const point = e.ray.intersectPlane(dragPlane, new THREE.Vector3())
    if (!point) return

    const dist = point.distanceTo(downPosRef.current)

    if (!hasDraggedRef.current) {
      if (dist < DRAG_THRESHOLD) return
      hasDraggedRef.current = true
      setIsDragging(true)
      startPlacing(product.id)
    }

    const ghostPos: [number, number, number] = [point.x, point.y, point.z]
    setGhostPosition(ghostPos)

    if (planogram) {
      const nearestSlot = findNearestSlot(ghostPos, planogram)
      setHoveredSlot(nearestSlot)
    }
  }

  const handlePointerUp = (e: ThreeEvent<PointerEvent>) => {
    if (!downPosRef.current) return
    e.stopPropagation()
    ;(e.target as Element)?.releasePointerCapture?.(e.pointerId)

    setProductPointerDown(false)

    if (!hasDraggedRef.current) {
      downPosRef.current = null
      // Simple click — deselect any placed product (staging click = no-op for selection)
      selectPlacement(null)
      return
    }

    downPosRef.current = null
    setIsDragging(false)

    if (!planogram) {
      cancel()
      return
    }

    const hoveredSlot = useInteractionStore.getState().hoveredSlot
    if (hoveredSlot) {
      const shelf = planogram.shelves.find((s) => s.id === hoveredSlot.shelfId)
      if (shelf) {
        const shelfPlacements = planogram.placements.filter((p) => p.shelfId === hoveredSlot.shelfId)
        const startPos = findPlacementPosition(
          shelfPlacements,
          shelf.slots,
          hoveredSlot.position,
          1
        )

        if (startPos !== null) {
          addPlacement(product.id, hoveredSlot.shelfId, startPos, 1)
          removeFromStaging(product.id)
        } else {
          addNotification('Not enough space on that shelf', 'error')
        }
      }
    } else {
      addNotification('Drop on a shelf to place', 'error')
    }

    setGhostPosition(null)
    setHoveredSlot(null)
    cancel()
  }

  return (
    <group position={position}>
      <mesh
        ref={meshRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        <boxGeometry args={[0.33, 0.5, 0.3]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
      <ProductBox
        product={product}
        position={[0, 0, 0]}
        facings={1}
        opacity={isDragging ? 0.3 : 1}
      />
    </group>
  )
}

function findNearestSlot(
  worldPos: [number, number, number],
  planogram: { bays: { id: string; order: number }[]; shelves: { id: string; bayId: string; order: number; slots: number }[] }
): { shelfId: string; position: number } | null {
  let best: { shelfId: string; position: number; dist: number } | null = null

  for (const shelf of planogram.shelves) {
    const bay = planogram.bays.find((b) => b.id === shelf.bayId)
    if (!bay) continue

    const bayX = bay.order * 3.5
    const shelfY = shelf.order * 1.0 + 0.3 + 0.28

    const dy = Math.abs(worldPos[1] - shelfY)
    if (dy > 0.6) continue

    for (let slot = 0; slot < shelf.slots; slot++) {
      const slotX = bayX + (-1.3 + slot * 0.37)
      const dx = Math.abs(worldPos[0] - slotX)
      const dist = dx + dy
      if (dist < (best?.dist ?? Infinity) && dist < 0.8) {
        best = { shelfId: shelf.id, position: slot, dist }
      }
    }
  }

  return best ? { shelfId: best.shelfId, position: best.position } : null
}
