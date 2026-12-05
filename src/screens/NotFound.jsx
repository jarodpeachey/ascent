import { navigate } from '../lib/router.js'
import { Button } from '../components/ui/index.js'

export default function NotFound() {
  return (
    <div className="flex flex-col items-center gap-4 pt-32 text-center">
      <p className="text-muted">That page doesn’t exist.</p>
      <Button variant="secondary" onClick={() => navigate('/')}>Go home</Button>
    </div>
  )
}
