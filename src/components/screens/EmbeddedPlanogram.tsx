import { useLayoutEffect, useState } from 'react'
import { products } from '../../data/products'
import { storeProfiles } from '../../data/storeProfiles'
import { generatePlanogram } from '../../logic/generatePlanogram'
import { makePlanogram, usePlanogramStore } from '../../store/planogramStore'
import { useUIStore } from '../../store/uiStore'
import { useInteractionStore } from '../../store/interactionStore'
import { Notifications } from '../layout/Notifications'
import { PlanogramScene } from '../scene/PlanogramScene'
import type { StoreProfile } from '../../types'
import './embedded.css'

const names: Record<string, string> = { seaside: 'Seaside', urban: 'City', suburban: 'Suburbs' }

function stock(profile: StoreProfile) {
  const plan = makePlanogram(profile.name, 2, 4)
  // Reserve a few open slots for moving products. Never write a demo to saved plans.
  const shelves = plan.shelves.map((shelf, i) => ({
    ...shelf,
    slots: shelf.slots - [0, 2, 0, 1, 2, 0, 3, 0][i],
  }))
  plan.placements = generatePlanogram(profile, products, shelves)
  useInteractionStore.getState().cancel()
  useUIStore.setState({ showLabels: false, selectedPlacementId: null, editorMode: 'ai' })
  usePlanogramStore.setState({ activePlanogram: plan })
}

export function EmbeddedPlanogram() {
  const [profile, setProfile] = useState(storeProfiles[0])
  const view = useUIStore((s) => s.viewMode)
  const setView = useUIStore((s) => s.setViewMode)
  const selectedId = useUIStore((s) => s.selectedPlacementId)
  const selection = usePlanogramStore((s) =>
    s.activePlanogram?.placements.find((item) => item.id === selectedId)
  )
  const product = products.find((item) => item.id === selection?.productId)
  useLayoutEffect(() => { stock(profile) }, [profile])

  return (
    <main className="embedded">
      <Notifications />
      <div className="embed-tools">
        <div role="group" aria-label="View">
          <button aria-pressed={view === '2d'} onClick={() => setView('2d')}>2D</button>
          <button aria-pressed={view === '3d'} onClick={() => setView('3d')}>3D</button>
        </div>
        <span role="status">{product?.name ?? (view === '3d' ? 'Drag to rotate' : 'Click a product')}</span>
        <button onClick={() => { setView('3d'); stock(profile) }}>Reset</button>
      </div>
      <div className="embedded-scene"><PlanogramScene compact /></div>
      <div className="locations" role="group" aria-label="Store location">
        {storeProfiles.map((item) => (
          <button key={item.id} aria-pressed={item.id === profile.id}
            onClick={() => setProfile(item)}>{names[item.id] ?? item.name}</button>
        ))}
      </div>
    </main>
  )
}
