import { useRoute } from './lib/router.js'
import { useStore } from './store/StoreContext.jsx'
import Lock from './screens/Lock.jsx'
import { TabBar } from './components/TabBar.jsx'
import Home from './screens/Home.jsx'
import Workouts from './screens/Workouts.jsx'
import WorkoutDetail from './screens/WorkoutDetail.jsx'
import WorkoutEdit from './screens/WorkoutEdit.jsx'
import Session from './screens/Session.jsx'
import Progress from './screens/Progress.jsx'
import Settings from './screens/Settings.jsx'
import NotFound from './screens/NotFound.jsx'

// Routes: #/  #/workouts  #/workout/:id  #/workout/:id/edit  #/session  #/progress  #/settings
function resolve([a, b, c]) {
  if (!a) return { tab: '', el: <Home /> }
  if (a === 'workouts') return { tab: 'workouts', el: <Workouts /> }
  if (a === 'workout' && b && c === 'edit') return { tab: 'workouts', el: <WorkoutEdit key={b} id={b} />, hideTabs: true }
  if (a === 'workout' && b) return { tab: 'workouts', el: <WorkoutDetail id={b} /> }
  if (a === 'session') return { tab: 'workouts', el: <Session />, hideTabs: true }
  if (a === 'progress') return { tab: 'progress', el: <Progress /> }
  if (a === 'settings') return { tab: 'settings', el: <Settings /> }
  return { tab: null, el: <NotFound /> }
}

export default function App() {
  const route = useRoute()
  const { syncStatus } = useStore()
  if (syncStatus === 'locked') return <Lock />
  const { tab, el, hideTabs } = resolve(route)
  return (
    <>
      <main className="mx-auto min-h-dvh max-w-md px-screen pb-[calc(6rem+env(safe-area-inset-bottom))]">{el}</main>
      {!hideTabs && <TabBar active={tab} />}
    </>
  )
}
