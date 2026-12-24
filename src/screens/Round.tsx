import type { Dispatch } from 'react'
import HintCard from '../components/HintCard'
import Scoreboard from '../components/Scoreboard'
import type { Action } from '../game/reducer'
import { MAX_HINTS, pointsFor } from '../game/scoring'
import type { GameState, Question } from '../game/types'

interface Props {
  state: GameState
  question: Question
  dispatch: Dispatch<Action>
}

export default function Round({ state, question, dispatch }: Props) {
  return (
    <>
      <p className="muted">
        Frage {state.index + 1} von {state.questionIds.length} · aktuell {pointsFor(state.hintsShown)} Punkt(e)
      </p>
      <h1 className="question">{question.question}</h1>

      <HintCard number={1} text={question.hint1} visible={state.hintsShown >= 1} />
      <HintCard number={2} text={question.hint2} visible={state.hintsShown >= 2} />

      <div className="row">
        <button className="quiet" disabled={state.hintsShown >= MAX_HINTS} onClick={() => dispatch({ type: 'showHint' })}>
          Hinweis anzeigen
        </button>
        <button className="primary" onClick={() => dispatch({ type: 'reveal' })}>Auflösen</button>
      </div>

      <Scoreboard players={state.players} rounds={state.rounds} />
      <button className="link" onClick={() => dispatch({ type: 'finish' })}>Spiel vorzeitig beenden</button>
    </>
  )
}
