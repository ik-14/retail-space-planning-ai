import { useEffect, useLayoutEffect, useRef } from 'react'
import type { ThreeEvent } from '@react-three/fiber'
import { create } from 'zustand'
import type { Product } from '../../types'
import { useInteractionStore } from '../../store/interactionStore'
import { packageSize } from './packaging'

interface Hover {
  name: string
  x: number
  y: number
  touch: boolean
}

// Only the HTML label subscribes to pointer movement, never the 3D scene.
const useHover = create<Hover | null>(() => null)
const hide = () => useHover.setState(null, true)
type PointerHandler = (event: ThreeEvent<PointerEvent>) => void

interface TargetProps {
  product: Product
  facings?: number
  onPointerDown: PointerHandler
  onPointerMove: PointerHandler
  onPointerUp: PointerHandler
}

export function ProductTarget({ product, facings = 1, onPointerDown, onPointerMove, onPointerUp }: TargetProps) {
  const { width, height, depth } = packageSize(product)
  const span = (facings - 1) * 0.37

  function show(event: ThreeEvent<PointerEvent>) {
    const { clientX: x, clientY: y, pointerType } = event.nativeEvent
    useHover.setState({ name: product.name, x, y, touch: pointerType === 'touch' })
  }

  return (
    <mesh
      position={[span / 2, height / 2 - 0.25, 0]}
      onClick={(event) => event.stopPropagation()}
      onPointerDown={(event) => {
        onPointerDown(event)
        if (event.nativeEvent.pointerType === 'touch') show(event)
      }}
      onPointerMove={(event) => {
        if ((event.target as Element).hasPointerCapture(event.pointerId)) {
          onPointerMove(event)
          return
        }
        if (event.buttons || event.nativeEvent.pointerType === 'touch' || useInteractionStore.getState().productPointerDown) return
        event.stopPropagation()
        show(event)
      }}
      onPointerOut={() => { if (!useHover.getState()?.touch) hide() }}
      onPointerUp={(event) => {
        if ((event.target as Element).hasPointerCapture(event.pointerId)) onPointerUp(event)
      }}
    >
      <boxGeometry args={[span + width, height, depth]} />
      <meshBasicMaterial visible={false} />
    </mesh>
  )
}

export function ProductTooltip() {
  const hover = useHover()
  const label = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const unsubscribe = useInteractionStore.subscribe(({ mode }) => {
      if (mode.type !== 'idle') hide()
    })
    const dismiss = ['pointerdown', 'pointercancel', 'wheel', 'blur', 'keydown'] as const
    for (const event of dismiss) window.addEventListener(event, hide, true)
    return () => {
      for (const event of dismiss) window.removeEventListener(event, hide, true)
      unsubscribe()
      hide()
    }
  }, [])

  useLayoutEffect(() => {
    const node = label.current
    if (!hover || !node) return
    const { x, y, touch } = hover
    const { offsetWidth: width, offsetHeight: height } = node
    const gap = touch ? 40 : 14
    const left = Math.max(6, Math.min(x - width / 2, window.innerWidth - width - 6))
    const top = y >= height + gap + 6 ? y - height - gap : y + gap
    node.style.transform = `translate(${left}px, ${Math.min(top, window.innerHeight - height - 6)}px)`
    if (!touch) return
    const timer = window.setTimeout(hide, 1900)
    return () => window.clearTimeout(timer)
  }, [hover])

  if (!hover) return null

  return (
    <div
      ref={label}
      role="tooltip"
      style={{
        position: 'fixed', top: 0, left: 0, zIndex: 1500,
        pointerEvents: 'none', maxWidth: 'calc(100vw - 12px)',
        color: '#fffef8', background: 'rgba(33, 31, 27, 0.96)',
        padding: '7px 10px', borderRadius: 7,
        font: '500 13px/1.3 system-ui, sans-serif',
        boxShadow: '0 3px 10px #18161424',
      }}
    >
      {hover.name}
    </div>
  )
}
