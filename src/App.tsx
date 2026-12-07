import { useRoute } from './lib/router'
import { TabBar } from './components/TabBar'
import { RestTimer } from './components/RestTimer'
import { Home } from './screens/Home'
import { Workout } from './screens/Workout'
import { History, HistoryDetail } from './screens/History'
import { Exercises } from './screens/Exercises'
import { ExerciseDetail } from './screens/ExerciseDetail'
import { Settings } from './screens/Settings'
import { Progress } from './screens/Progress'
import { Guide } from './screens/Guide'
import { Toasts } from './components/Toasts'
import { AnimationSheet } from './components/ExerciseAnimation'

function Screen({ route }: { route: string }) {
  const [, section, param] = route.split('/')
  switch (section) {
    case '': return <Home />
    case 'workout': return <Workout />
    case 'history': return param ? <HistoryDetail id={Number(param)} /> : <History />
    case 'exercises': return param ? <ExerciseDetail id={decodeURIComponent(param)} /> : <Exercises />
    case 'settings': return <Settings />
    case 'progress': return <Progress />
    case 'guide': return <Guide />
    case 'dev-anim': return import.meta.env.DEV ? <AnimationSheet /> : <Home />
    default: return <Home />
  }
}

export function App() {
  const route = useRoute()
  return (
    <>
      <Screen key={route} route={route} />
      <Toasts />
      <div className="bottom">
        <RestTimer />
        {route !== '/workout' && <TabBar route={route} />}
      </div>
    </>
  )
}
