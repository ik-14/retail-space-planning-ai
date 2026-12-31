import { Text } from '@react-three/drei'
import { useUIStore } from '../../store/uiStore'
import type { Product } from '../../types'
import { productModel, productPrint } from './packageAssets'
import { packageSize } from './packaging'

interface ProductBoxProps {
  product: Product
  position: [number, number, number]
  facings: number
  isSelected?: boolean
  opacity?: number
}

export function ProductBox({ product, position, facings, isSelected, opacity = 1 }: ProductBoxProps) {
  const showLabels = useUIStore((s) => s.showLabels)
  const { width, height, depth, shape } = packageSize(product)
  const { texture } = productPrint(product)
  const geometry = productModel(product)
  const span = (facings - 1) * .37

  return (
    <group position={position}>
      {Array.from({ length: facings }, (_, i) => (
        <mesh key={i} geometry={geometry} position={[i * .37, -.25, 0]}>
          <meshStandardMaterial
            map={texture}
            vertexColors
            roughness={shape === 'can' ? .27 : .52}
            metalness={shape === 'can' ? .16 : 0}
            transparent={opacity < 1}
            opacity={opacity}
            toneMapped={false}
          />
        </mesh>
      ))}
      {isSelected && (
        <mesh position={[span / 2, -.25 + height / 2, 0]}>
          <boxGeometry args={[span + width + .017, height + .019, depth + .02]} />
          <meshBasicMaterial color="#2075d5" wireframe />
        </mesh>
      )}
      {showLabels && opacity === 1 && (
        <Text
          position={[span / 2, .48, depth * .5 + .01]}
          fontSize={.081}
          color="#1f2937"
          anchorX="center"
          anchorY="middle"
          textAlign="center"
          maxWidth={facings * .36}
          overflowWrap="break-word"
        >
          {product.name}{facings > 1 ? ` ×${facings}` : ''}
        </Text>
      )}
    </group>
  )
}
