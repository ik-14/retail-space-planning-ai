import type { Product } from '../../types'

type Shape = 'can' | 'bottle' | 'carton' | 'sixpack' | 'bag' | 'box' | 'tube' |
  'pump' | 'spray' | 'stick' | 'rolls' | 'tub' | 'bowl' | 'yogurt' | 'sandwich' | 'soap'
type Spec = [Shape, number, number, number]

// Shelf units. A facing has 0.37 units of horizontal space.
const packages: Record<string, Spec> = {
  'bev-01': ['can', .254, .47, .254],
  'bev-02': ['bottle', .232, .65, .232],
  'bev-03': ['carton', .288, .64, .269],
  'bev-04': ['bottle', .268, .6, .268],
  'bev-05': ['can', .204, .555, .204],
  'bev-06': ['bottle', .25, .644, .25],
  'bev-07': ['carton', .255, .555, .248],
  'bev-08': ['sixpack', .34, .32, .26],
  'snk-01': ['bag', .338, .562, .194],
  'snk-02': ['bag', .326, .467, .173],
  'snk-03': ['box', .235, .475, .083],
  'snk-04': ['bag', .326, .498, .194],
  'snk-05': ['bag', .34, .601, .22],
  'snk-06': ['box', .32, .397, .19],
  'snk-07': ['bag', .31, .448, .091],
  'snk-08': ['box', .3, .528, .162],
  'sun-01': ['tube', .273, .558, .177],
  'sun-02': ['tube', .235, .528, .158],
  'sun-03': ['spray', .229, .63, .207],
  'sun-04': ['stick', .14, .334, .14],
  'sun-05': ['tube', .27, .454, .182],
  'sun-06': ['bottle', .235, .535, .162],
  'hsh-01': ['rolls', .34, .473, .305],
  'hsh-02': ['soap', .264, .63, .203],
  'hsh-03': ['box', .31, .44, .185],
  'hsh-04': ['pump', .32, .686, .192],
  'hsh-05': ['box', .315, .31, .165],
  'hsh-06': ['tub', .34, .344, .305],
  'hsh-07': ['spray', .209, .574, .209],
  'ice-01': ['tub', .338, .288, .338],
  'ice-02': ['tub', .338, .295, .338],
  'ice-03': ['bag', .26, .434, .105],
  'ice-04': ['tub', .338, .29, .338],
  'ice-05': ['box', .333, .47, .209],
  'ice-06': ['tub', .32, .302, .32],
  'frs-01': ['sandwich', .325, .337, .226],
  'frs-02': ['bowl', .332, .275, .332],
  'frs-03': ['yogurt', .33, .235, .31],
  'frs-04': ['tub', .34, .223, .34],
  'frs-05': ['bowl', .342, .261, .342],
}

export function packageSize(product: Product) {
  const [shape, width, height, depth] = packages[product.id] ?? ['box', .31, .5, .26]
  return { shape, width, height, depth }
}
