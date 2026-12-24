import { useEffect, useRef, useState } from 'react'

interface Player {
  destroy: () => void
}

declare global {
  interface Window {
    YT?: {
      Player: new (element: HTMLElement, options: Record<string, unknown>) => Player
    }
    onYouTubeIframeAPIReady?: () => void
  }
}

let apiPromise: Promise<void> | undefined

function loadApi(): Promise<void> {
  apiPromise ??= new Promise((resolve, reject) => {
    if (window.YT?.Player) return resolve()
    window.onYouTubeIframeAPIReady = () => resolve()
    const script = document.createElement('script')
    script.src = 'https://www.youtube.com/iframe_api'
    script.onerror = () => {
      apiPromise = undefined
      script.remove()
      reject(new Error('YouTube nicht erreichbar'))
    }
    document.head.append(script)
  })
  return apiPromise
}

export default function YouTubePlayer({ videoId }: { videoId: string }) {
  const container = useRef<HTMLDivElement>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let player: Player | undefined
    let cancelled = false
    const host = container.current!
    setFailed(false)

    loadApi().then(
      () => {
        if (cancelled) return
        // YouTube ersetzt das Element durch ein iframe, daher ein eigenes Kind-Element.
        const target = document.createElement('div')
        host.append(target)
        player = new window.YT!.Player(target, {
          videoId,
          width: '100%',
          height: '100%',
          playerVars: { autoplay: 1, rel: 0, playsinline: 1 },
          events: { onError: () => setFailed(true) },
        })
      },
      () => !cancelled && setFailed(true),
    )

    return () => {
      cancelled = true
      player?.destroy()
      host.replaceChildren()
    }
  }, [videoId])

  return (
    <div>
      <div ref={container} className="video" />
      {failed && <p role="alert">Das Video lässt sich hier nicht abspielen.</p>}
      <a href={`https://www.youtube.com/watch?v=${videoId}`} target="_blank" rel="noreferrer">
        Auf YouTube öffnen
      </a>
    </div>
  )
}
