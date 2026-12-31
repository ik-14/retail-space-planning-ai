import { useLayoutEffect, useState } from 'react'
import { products } from '../../data/products'
import { storeProfiles } from '../../data/storeProfiles'
import { generatePlanogram } from '../../logic/generatePlanogram'
import { makePlanogram, usePlanogramStore } from '../../store/planogramStore'
import { useUIStore } from '../../store/uiStore'
import { useInteractionStore } from '../../store/interactionStore'
import { useCatalogStore } from '../../store/catalogStore'
import { EditorScreen } from './EditorScreen'
import { HomeScreen } from './HomeScreen'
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
  useCatalogStore.getState().clearStaging()
  useUIStore.setState({ selectedPlacementId: null, editorMode: 'ai', activeScreen: 'editor' })
  usePlanogramStore.setState({ activePlanogram: plan })
}

export function EmbeddedPlanogram() {
  const [profile, setProfile] = useState(storeProfiles[0])
  const screen = useUIStore((s) => s.activeScreen)
  const plan = usePlanogramStore((s) => s.activePlanogram)
  const setScreen = useUIStore((s) => s.setScreen)
  useLayoutEffect(() => {
    useUIStore.setState({ panelOpen: window.innerWidth >= 580 })
    stock(storeProfiles[0])
  }, [])

  if (!plan) return null
  if (screen === 'home') {
    return <HomeScreen resume={() => setScreen('editor')} />
  }

  function choose(next: StoreProfile) {
    setProfile(next)
    stock(next)
  }

  return (
    <EditorScreen
      embeddedTools={(
        <div className="store-tools">
          <select
            aria-label="Store location"
            title="Restock for a different store location"
            value={profile.name === plan.name ? profile.id : ''}
            onChange={(e) => {
              const next = storeProfiles.find((item) => item.id === e.target.value)
              if (next) choose(next)
            }}
          >
            {profile.name !== plan.name && <option disabled value="">{plan.name}</option>}
            {storeProfiles.map((item) => (
              <option key={item.id} value={item.id}>{names[item.id] ?? item.name}</option>
            ))}
          </select>
          <button
            title="Restore the starting shelves for this location"
            onClick={() => { useUIStore.getState().setViewMode('3d'); choose(profile) }}
          >Reset</button>
        </div>
      )}
    />
  )
}
