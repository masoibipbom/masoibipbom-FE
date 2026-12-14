import { Button } from '../components/Button'
import { useCutsceneSound } from './cutscene-sound'

export function SoundToggle() {
  const { soundOn, setSound } = useCutsceneSound()
  return (
    <Button
      variant="secondary"
      size="sm"
      aria-pressed={soundOn}
      aria-label={soundOn ? 'Tắt tiếng video' : 'Bật tiếng video'}
      onClick={() => setSound(!soundOn)}
    >
      {soundOn ? 'Tắt tiếng' : 'Bật tiếng'}
    </Button>
  )
}
