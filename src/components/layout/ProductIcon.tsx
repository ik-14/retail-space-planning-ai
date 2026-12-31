import type { Product } from '../../types'
import { productPrint } from '../scene/packageAssets'
import { packageSize } from '../scene/packaging'

export function ProductIcon({ product }: { product: Product }) {
  const { shape } = packageSize(product)
  return (
    <span className="product-icon" aria-hidden="true">
      <img className={shape} src={productPrint(product).preview} alt="" />
    </span>
  )
}
