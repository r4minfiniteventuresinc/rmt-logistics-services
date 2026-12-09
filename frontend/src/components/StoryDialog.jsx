// Kwentong RMT video player, opened from a story card on the Home page.
// The video plays from Google Drive. It opens large because Drive's small player
// adds a black strip above the video and hides some controls.
import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import './StoryDialog.css'

export default function StoryDialog({ story, onClose }) {
  const ref = useRef(null)

  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    const close = () => onClose()
    dialog.addEventListener('close', close)
    return () => dialog.removeEventListener('close', close)
  }, [onClose])

  return (
    <dialog
      ref={ref}
      className="story-dialog"
      aria-label={`Kwentong RMT: ${story.name}`}
      onClick={(e) => e.target === ref.current && ref.current.close()} // click outside the video closes it
    >
      <div className="story-dialog-inner">
        <div className="story-dialog-head">
          <div>
            <h2>{story.name}</h2>
            <p>{story.role} · {story.hub}</p>
          </div>
          <button type="button" className="story-dialog-close" aria-label="Close video" onClick={() => ref.current.close()}>
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <div className="story-dialog-video">
          <iframe
            src={`https://drive.google.com/file/d/${story.driveId}/preview`}
            title={`Kwentong RMT: ${story.name}, ${story.role}, ${story.hub}`}
            allow="autoplay; fullscreen"
            allowFullScreen
          />
        </div>
      </div>
    </dialog>
  )
}
