import { BufferGeometry, Color, Float32BufferAttribute } from 'three'
import type { Product } from '../../types'
import { packageSize } from './packaging.ts'

type Ring = [y: number, width: number, depth?: number, offsetX?: number, offsetZ?: number]
type Palette = { base: string; accent: string; ink: string }
const signedPow = (n: number, power: number) =>
  Math.abs(n) < 1e-8 ? 0 : Math.sign(n) * Math.pow(Math.abs(n), power)

// A stack of cross-sections produces both curved and folded packages. Front
// artwork uses the right 8/9 of the map. Solid parts sample its white margin.
export function packageGeometry(product: Product, { base, accent, ink }: Palette) {
  const { shape, width, height, depth } = packageSize(product)
  const positions: number[] = [], colors: number[] = [], uv: number[] = [], indices: number[] = []
  const silver = '#d6dadd', ivory = '#fffdf1'
  const ringSteps = 24
  function loft(rows: Ring[], tint: string, roundness = 1, label = false) {
    const first = rows[0][0], last = rows[rows.length - 1][0]
    // Each half has its own UVs so the back of a bottle can have a solid colour.
    for (const side of [1, -1]) {
      const printed = label && side === 1
      const c = new Color(printed ? '#ffffff' : tint)
      const start = positions.length / 3
      for (const [j, [y, w, d = w, ox = 0, oz = 0]] of rows.entries()) {
        for (let i = 0; i <= ringSteps; i++) {
          const angle = Math.PI * (i / ringSteps - 0.5)
          const x = signedPow(Math.sin(angle), roundness)
          const z = signedPow(Math.cos(angle), roundness)
          positions.push((ox + w * x * .5) * width, y * height, (oz + d * z * .5 * side) * depth)
          colors.push(c.r, c.g, c.b)
          if (printed) uv.push((1 + (x + 1) * 3.96 + .04) / 9, (y - first) / (last - first))
          else uv.push(.047, .5)
          if (!j || !i) continue
          const r = start + j * (ringSteps + 1) + i
          const l = r - ringSteps - 1
          if (side === 1) indices.push(l-1, l, r, l-1, r, r-1)
          else indices.push(l-1, r, l, l-1, r-1, r)
        }
      }
    }
    // Cap the ends separately to preserve a sharp crease at rims and folds.
    for (const [y, w, d = w, ox = 0, oz = 0] of [rows[0], rows[rows.length - 1]]) {
      const center = positions.length / 3
      const color = new Color(tint)
      for (let i = -1; i <= ringSteps * 2; i++) {
        const a = Math.PI * i / ringSteps
        const x = i < 0 ? 0 : signedPow(Math.sin(a), roundness)
        const z = i < 0 ? 0 : signedPow(Math.cos(a), roundness)
        positions.push((ox + w * x * .5) * width, y * height, (oz + d * z * .5) * depth)
        colors.push(color.r, color.g, color.b)
        uv.push(.047, .5)
        if (i > 0) {
          if (y === first) indices.push(center, center+i+1, center+i)
          else indices.push(center, center+i, center+i+1)
        }
      }
    }
  }

  function rim(y: number, top: number, w: number, color: string, roundness = 1, d = w) {
    const lip = (top-y) * .13
    loft([[y,w*.96,d*.96], [y+lip,w,d], [top-lip,w,d], [top,w*.95,d*.95]], color, roundness)
  }

  switch (shape) {
    case 'can':
      loft([[0,.82],[.044,.86],[.09,1],[.86,1],[.945,.87],[.98,.87]], base, 1, true)
      rim(0,.032,.86,silver)
      rim(.949,1,.91,silver)
      rim(.994,1,.79,'#99a3ad')
      loft([[1,.21,.39,0,.065],[1.006,.21,.39,0,.065]], ivory)
      break
    case 'bottle':
    case 'soap': {
      const soap = shape === 'soap'
      const tint = product.id === 'bev-02' ? '#93ddf4' : product.id === 'bev-04' ? '#a54112' : base
      loft([[0,.8],[.024,.96],[.066,1],[.178,.95]], tint)
      loft([[.178,.96],[.2,1],[.552,1],[.593,.96]], base, soap ? .68 : 1, true)
      loft([[.593,.95],[.64,1],[.72,.92],[.79,.55],[.83,.39],[.92,.39]], tint)
      rim(.825,.85,.45,ivory)
      rim(.872,soap ? .947 : 1,.49,soap ? ivory : accent)
      if (soap) rim(.945,1,.29,ink)
      break
    }
    case 'carton':
      loft([[0,.96],[.016,1],[.79,1]],base,.085,true)
      loft([[.79,1,1],[.96,1,.09]],ivory,.085)
      rim(.96,1,1,base,.085,.095)
      loft([[.88,.24,.26,.216,.23],[.947,.24,.26,.216,.23]],accent)
      break
    case 'sixpack':
      for (const x of [-.32,0,.32]) for (const z of [-.235,.235]) {
        loft([[.6,.295,.4,x,z],[.72,.26,.34,x,z],[.79,.13,.18,x,z],[.98,.13,.18,x,z]],'#573512')
        loft([[.95,.16,.2,x,z],[1,.16,.2,x,z]],'#eebf63')
      }
      loft([[0,1],[.64,1]],base,.11,true)
      break
    case 'bag':
      // Folded top and bottom seals, with a slightly puffed centre.
      loft([[.042,.94,.17],[.15,.87,.74],[.39,.99,1],[.64,.98,.95],[.85,.89,.56],[.956,.97,.12]],base,.48,true)
      rim(0,.051,1,base,.09,.14)
      rim(.949,1,1,base,.09,.14)
      rim(.966,.978,1,ink,.1,.146)
      break
    case 'tube':
      rim(0,.158,.74,ivory,.45,1)
      rim(.115,.145,.742,accent,.45,1)
      loft([[.158,.7,.94],[.212,.83,1],[.51,.915,.9],[.85,1,.395],[.968,.995,.091]],base,.55,true)
      rim(.967,1,1,base,.13,.107)
      break
    case 'stick':
    case 'spray':
      loft([[0,.83],[.025,.97],[.719,.97],[.761,.79]],base,1,true)
      rim(.748,.78,.86,ivory)
      rim(.78,1,1,accent)
      break
    case 'pump':
      loft([[0,.87,.99],[.048,1,1],[.51,.925,.95],[.614,.72,.78]],base,.49,true)
      loft([[.614,.72,.78],[.73,.363,.56,.071],[.815,.26,.43,.06]],ivory)
      loft([[.795,.365,.61,.055],[.868,.365,.61,.055]],accent)
      loft([[.86,.46,.58,.074],[.91,.875,.48,-.05],[.99,.89,.51,-.05],[1,.64,.492,-.085]],ink,.26)
      loft([[.731,.082,.31,-.3],[.882,.095,.31,-.19]],accent,.29)
      break
    case 'rolls':
      for (const x of [-.24,.24]) for (const z of [-.24,.24]) {
        loft([[0,.47,.47,x,z],[1,.47,.47,x,z]],ivory)
        loft([[1,.15,.15,x,z],[1.001,.15,.15,x,z]],'#9f7f62')
      }
      loft([[.12,1],[.831,1]],base,.26,true)
      break
    case 'bowl':
    case 'tub': {
      const bowl = shape === 'bowl'
      const curve = product.category === 'household' ? .4 : 1
      loft([[0,bowl ? .57 : .79],[.07,bowl ? .7 : .82],[.4,.886],[.843,.948]],base,curve,true)
      rim(.82,.88,1,ivory,curve)
      rim(.875,1,.986,accent,curve)
      rim(.99,1,.84,base,curve)
      break
    }
    case 'yogurt':
      for (const x of [-.245,.245]) for (const z of [-.24,.24]) {
        loft([[0,.34,.34,x,z],[.84,.477,.46,x,z]],base,1,true)
      }
      rim(.827,.955,1,ivory,.22)
      rim(.955,1,1,accent,.23)
      break
    case 'sandwich':
      loft([[0,1,1],[.06,1,1],[.974,1,.11,0,-.41],[1,1,.1,0,-.42]],base,.14,true)
      break
    case 'box':
      loft([[0,.97],[.018,1],[.982,1],[1,.97]],base,.1,true)
      break
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position',new Float32BufferAttribute(positions,3))
  geometry.setAttribute('uv',new Float32BufferAttribute(uv,2))
  geometry.setAttribute('color',new Float32BufferAttribute(colors,3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}
