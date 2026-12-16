import { Layout } from '../components/index.ts'
import { route } from './router.tsx'

export function App() {
  return <Layout>{route(window.location.pathname)}</Layout>
}
