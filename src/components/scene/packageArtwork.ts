import type { Product } from '../../types'

// Front print and side colours share a palette so the artwork wraps into the pack.
type Print = [word: string, detail: string, base: string, ink: string, accent: string]

const prints: Record<string, Print> = {
  'bev-01': ['Cola', 'ORIGINAL TASTE', '#d9142e', '#fff9ed', '#970b23'],
  'bev-02': ['AQUA', 'SPARKLING', '#65d5e1', '#123259', '#f5ffff'],
  'bev-03': ['Orange', 'PRESSED JUICE', '#ffac28', '#552509', '#ff681d'],
  'bev-04': ['TEA', 'ICED PEACH', '#ad4219', '#fff8df', '#ffb058'],
  'bev-05': ['VOLT', 'ENERGY', '#152023', '#c8fc39', '#95dc21'],
  'bev-06': ['Lemon', 'LEMONADE', '#fbe64e', '#084937', '#ecb007'],
  'bev-07': ['COCO', 'COCONUT WATER', '#fbf6ed', '#126455', '#60d8ba'],
  'bev-08': ['HOPS', 'CRAFT BEER  ·  6', '#eeb246', '#282521', '#ffedb0'],

  'snk-01': ['Chips', 'SEA SALT', '#ffc124', '#c11b29', '#fff6ce'],
  'snk-02': ['TRAIL', 'NUT MIX', '#904223', '#ffe8ac', '#1d4535'],
  'snk-03': ['Cacao', 'CHOCOLATE', '#3b1d23', '#ffd798', '#a33a32'],
  'snk-04': ['Twists', 'PRETZELS', '#164e87', '#fffbdf', '#da752f'],
  'snk-05': ['POP!', 'POPCORN', '#db3835', '#a41921', '#fff6df'],
  'snk-06': ['OATS', 'GRANOLA BARS', '#9ac144', '#294418', '#ffefae'],
  'snk-07': ['JERKY', 'SMOKED BEEF', '#b5251a', '#fff4d4', '#2a2021'],
  'snk-08': ['Rice', 'CRACKERS', '#f9e0a0', '#941e23', '#fffbeb'],

  'sun-01': ['50', 'SPF  /  LOTION', '#ff6c28', '#fffaf1', '#ffce39'],
  'sun-02': ['ALOE', 'AFTER SUN', '#4ed7d0', '#083553', '#e4ffe2'],
  'sun-03': ['30', 'SPF  /  SPRAY', '#ffbd18', '#16376b', '#fff9d3'],
  'sun-04': ['LIP', 'SPF BALM', '#ed5680', '#fffdf4', '#ffd275'],
  'sun-05': ['Kids', 'SUNSCREEN', '#5261c5', '#fffeeb', '#ffbf47'],
  'sun-06': ['Glow', 'TANNING OIL', '#914020', '#fff3d0', '#ffab34'],

  'hsh-01': ['Soft', 'PAPER TOWELS', '#f8f5e9', '#245293', '#73c7e9'],
  'hsh-02': ['Pure', 'DISH SOAP', '#109361', '#fffef0', '#c0ed52'],
  'hsh-03': ['MAX', 'TRASH BAGS', '#223d44', '#fffdf8', '#7ddaac'],
  'hsh-04': ['Shine', 'ALL PURPOSE', '#1852bd', '#f7ffff', '#47cdf6'],
  'hsh-05': ['Scrub', 'SPONGES', '#ffd142', '#154d3e', '#ffef8b'],
  'hsh-06': ['Spin', 'LAUNDRY PODS', '#5f419e', '#fff8f1', '#fb8849'],
  'hsh-07': ['AIR', 'FRESH LINEN', '#a2ecd9', '#114e58', '#ecfdd7'],

  'ice-01': ['Vanilla', 'ICE CREAM', '#ffedb7', '#592a19', '#d98a3f'],
  'ice-02': ['Choc', 'ICE CREAM', '#62311e', '#ffefc3', '#dd975c'],
  'ice-03': ['Berry', 'STRAWBERRY', '#ee426a', '#fff7ea', '#ffb8b4'],
  'ice-04': ['Mint', 'CHOC CHIP', '#8ee2bd', '#35201a', '#448a75'],
  'ice-05': ['Frost', 'ICE LOLLIES  ·  6', '#fa5f30', '#fffbe2', '#ffd449'],
  'ice-06': ['Mango', 'SORBET', '#ffbb22', '#662418', '#ed6b14'],

  'frs-01': ['Deli', 'SANDWICH', '#dfac6c', '#113729', '#fff3c6'],
  'frs-02': ['Fruit', 'FRUIT SALAD', '#ef5241', '#fffce9', '#ffbd62'],
  'frs-03': ['Dairy', 'YOGURT  ·  4', '#f3f4e8', '#1955a3', '#a2d8f9'],
  'frs-04': ['Dips', 'HUMMUS', '#ffd685', '#632923', '#fff3cb'],
  'frs-05': ['Greens', 'SALAD BOWL', '#306e37', '#fffbee', '#abdb76'],
}

function artwork(product: Product): Print {
  return prints[product.id] ?? [product.name, product.category, product.color, '#ffffff', '#193745']
}

export function packagePalette(product: Product) {
  const [, , base, ink, accent] = artwork(product)
  return { base, ink, accent }
}

const tau = Math.PI * 2
const sans = '900 100px "Arial Black", Arial, sans-serif'
const script = 'italic bold 100px Georgia, serif'

export function paintLabel(ctx: CanvasRenderingContext2D, product: Product): void {
  const [word, detail, base, ink, accent] = artwork(product)
  const { width: w, height: h } = ctx.canvas
  const unit = Math.min(w, h)
  ctx.save()
  ctx.fillStyle = base
  ctx.fillRect(0, 0, w, h)

  function oval(x: number, y: number, rx: number, ry: number, color: string, rotation = 0) {
    ctx.beginPath()
    ctx.ellipse(x * w, y * h, rx * unit, ry * unit, rotation, 0, tau)
    ctx.fillStyle = color
    ctx.fill()
  }

  function line(text: string, y: number, width: number, height: number, color = ink, font = sans, tilt = 0) {
    ctx.save()
    ctx.font = font
    ctx.textAlign = 'center'
    ctx.textBaseline = 'alphabetic'
    const metrics = ctx.measureText(text)
    const ascent = metrics.actualBoundingBoxAscent
    const descent = metrics.actualBoundingBoxDescent
    ctx.translate(w / 2, y * h)
    ctx.rotate(tilt)
    ctx.scale(width * w / metrics.width, Math.min(height * h, unit * 0.66) / (ascent + descent))
    ctx.fillStyle = color
    ctx.fillText(text, 0, (ascent - descent) / 2)
    ctx.restore()
  }

  function wave(y: number, color: string) {
    ctx.beginPath()
    ctx.moveTo(0, y * h)
    ctx.bezierCurveTo(w * 0.32, (y - 0.19) * h, w * 0.62, (y + 0.14) * h, w, (y - 0.11) * h)
    ctx.lineTo(w, h)
    ctx.lineTo(0, h)
    ctx.fillStyle = color
    ctx.fill()
  }

  if (product.category === 'suncare') {
    // A sunny horizon and two bands of surf.
    oval(0.5, 0.24, 0.17, 0.17, accent)
    wave(0.27, ink)
    wave(0.31, base)
    line(detail, 0.41, 0.69, 0.065)
    line(word, 0.66, word.length === 2 ? 0.71 : 0.83, word.length === 2 ? 0.32 : 0.22)
    wave(0.97, accent)
  } else if (product.category === 'snacks') {
    if (product.id === 'snk-05') {
      ctx.fillStyle = accent
      for (let i = 0; i < 5; i++) ctx.fillRect(i * w / 5, 0, w / 10, h)
    }
    // Slanted paper band, crimp lines and a small snack illustration.
    ctx.save()
    ctx.translate(w / 2, h * 0.4)
    ctx.rotate(-0.09)
    ctx.fillStyle = accent
    ctx.fillRect(-w, -0.23 * h, w * 2, 0.46 * h)
    ctx.restore()
    line(word, 0.35, 0.82, 0.21, ink, word === word.toUpperCase() ? sans : script, -0.09)
    line(detail, 0.53, 0.59, 0.065, ink, sans, -0.09)
    for (const [x, y, angle] of [[0.34, 0.79, 0.5], [0.52, 0.74, -0.5], [0.65, 0.82, 0.32]]) {
      oval(x, y, 0.13, 0.076, '#713b1d', angle)
      oval(x, y - 0.016, 0.13, 0.07, '#efac51', angle)
      oval(x, y - 0.023, 0.102, 0.046, product.id === 'snk-04' ? base : '#ffdc93', angle)
    }
    ctx.fillStyle = '#00000024'
    for (const y of [0.03, 0.055, 0.945, 0.97]) ctx.fillRect(0, y * h, w, 2)
  } else if (product.category === 'household') {
    wave(0.84, accent)
    wave(0.96, ink)
    for (const [x, y, size] of [[0.42, 0.19, 0.11], [0.61, 0.14, 0.055], [0.66, 0.25, 0.035]]) {
      oval(x, y, size, size, accent)
      oval(x - 0.012, y - 0.01, size * 0.62, size * 0.62, base)
    }
    line(word, 0.44, 0.86, 0.22, ink, script, -0.12)
    line(detail, 0.64, 0.71, 0.064)
  } else if (product.category === 'ice_cream') {
    // Cream scallops and an old-fashioned parlour wordmark.
    ctx.fillStyle = accent
    ctx.fillRect(0, 0, w, h * 0.12)
    for (let i = 0; i <= 6; i++) oval(i / 6, 0.09, w / unit / 11, 0.09, accent)
    wave(0.95, accent)
    line(word, 0.44, 0.82, 0.34, ink, script, -0.055)
    line(detail, 0.72, 0.62, 0.084)
  } else if (product.category === 'fresh') {
    oval(0.42, 0.18, 0.11, 0.057, accent, 0.54)
    oval(0.58, 0.145, 0.10, 0.052, ink, -0.52)
    line(word, 0.47, 0.79, 0.31, ink, script)
    line(detail, 0.75, 0.60, 0.086)
    ctx.fillStyle = accent
    ctx.fillRect(0, h * 0.915, w, h * 0.085)
  } else if (product.id === 'bev-01') {
    line(word, 0.4, 0.85, 0.32, ink, script, -0.16)
    line(detail, 0.7, 0.65, 0.055)
    wave(0.89, ink)
    wave(0.94, base)
  } else {
    if (product.id === 'bev-05') {
      ctx.fillStyle = accent
      ctx.beginPath()
      for (const [x, y] of [[0.55,0.06],[0.77,0.06],[0.54,0.25],[0.72,0.25],[0.28,0.53],[0.44,0.32],[0.28,0.32]]) {
        ctx.lineTo(w * x, h * y)
      }
      ctx.fill()
    } else if (['bev-03', 'bev-04', 'bev-06'].includes(product.id)) {
      oval(0.5, 0.3, 0.215, 0.215, '#fff5d1')
      oval(0.5, 0.3, 0.19, 0.19, accent)
      ctx.strokeStyle = '#fff5d1'
      ctx.lineWidth = unit * 0.013
      for (let i = 0; i < 8; i++) {
        const angle = tau * i / 8 + 0.32
        ctx.beginPath()
        ctx.moveTo(w / 2, h * 0.3)
        ctx.lineTo(w / 2 + Math.cos(angle) * unit * 0.19, h * 0.3 + Math.sin(angle) * unit * 0.19)
        ctx.stroke()
      }
      oval(0.65, 0.125, 0.13, 0.052, '#237042', -0.54)
    } else {
      oval(0.5, 0.3, 0.18, 0.18, accent)
      oval(0.27, 0.14, 0.07, 0.07, accent)
      oval(0.77, 0.18, 0.042, 0.042, accent)
      wave(0.96, accent)
    }
    line(word, 0.61, 0.84, 0.2, ink, word === word.toUpperCase() ? sans : script)
    line(detail, 0.8, 0.7, 0.067)
  }
  ctx.restore()
}
