import type { Dispatch } from 'react'
import Scoreboard from '../components/Scoreboard'
import WinnerPicker from '../components/WinnerPicker'
import YouTubePlayer from '../components/YouTubePlayer'
import type { Action } from '../game/reducer'
import { pointsFor } from '../game/scoring'
import type { GameState, Question } from '../game/types'

interface Props {
  state: GameState
  question: Question
  dispatch: Dispatch<Action>
}

const searchUrl = ({ artist, title }: Question) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(`${artist} ${title}`)}`

export default function Reveal({ state, question, dispatch }: Props) {
  const round = state.rounds[state.rounds.length - 1]
  const last = state.index + 1 >= state.questionIds.length

  return (
    <>
      <p className="muted">Frage {state.index + 1} von {state.questionIds.length}: {question.question}</p>
      <h1>{question.title}</h1>
      <h2>{question.artist} ({question.year})</h2>

      {question.videoId ? (
        <YouTubePlayer videoId={question.videoId} />
      ) : (
        <p>
          <a href={searchUrl(question)} target="_blank" rel="noreferrer">
            Auf YouTube suchen
          </a>
        </p>
      )}

      <WinnerPicker
        players={state.players}
        winners={round.winners}
        points={pointsFor(round.hintsShown)}
        onToggle={(playerId) => dispatch({ type: 'toggleWinner', playerId })}
      />
      <button className="primary" onClick={() => dispatch({ type: 'next' })}>
        {last ? 'Zum Ergebnis' : 'Nächste Runde'}
      </button>

      <Scoreboard players={state.players} rounds={state.rounds} />
      <p className="muted">Fragen-ID: {question.id}</p>
    </>
  )
}
