import { useUIStore } from './store/uiStore'
import { EmbeddedPlanogram } from './components/screens/EmbeddedPlanogram'
import { HomeScreen } from './components/screens/HomeScreen'
import { EditorScreen } from './components/screens/EditorScreen'

function App() {
  const activeScreen = useUIStore((s) => s.activeScreen)

  if (new URLSearchParams(window.location.search).get('embed') === '1') {
    return <EmbeddedPlanogram />
  }

  if (activeScreen === 'editor') {
    return <EditorScreen />
  }

  return <HomeScreen />
}

export default App
