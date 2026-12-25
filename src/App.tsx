import { useEffect, useReducer } from 'react'
import { catalogue, questionById } from './data/catalogue'
import { reducer } from './game/reducer'
import { selectQuestions } from './game/selectQuestions'
import { loadPlayed, loadState, savePlayed, saveState } from './game/storage'
import Results from './screens/Results'
import Reveal from './screens/Reveal'
import Round from './screens/Round'
import Setup from './screens/Setup'

const knownIds = new Set(questionById.keys())

export default function App() {
  const [state, dispatch] = useReducer(reducer, knownIds, loadState)
  const question = questionById.get(state.questionIds[state.index])

  useEffect(() => saveState(state), [state])

  // Eine angezeigte Frage gilt als gespielt, auch wenn das Spiel danach endet.
  useEffect(() => {
    if (state.phase === 'round' && question) savePlayed(loadPlayed().add(question.id))
  }, [state.phase, question])

  const start = (count: number) => {
    const { ids, historyReset } = selectQuestions(catalogue, count, loadPlayed())
    if (historyReset) savePlayed(new Set())
    dispatch({ type: 'start', questionIds: ids })
  }

  // Verwirft das laufende Spiel ohne Ergebnis; die Spieler bleiben erhalten.
  const abort = () => {
    if (window.confirm('Spiel abbrechen? Die Punkte gehen verloren.')) dispatch({ type: 'newGame' })
  }

  return (
    <main>
      {state.phase === 'setup' && (
        <Setup players={state.players} available={catalogue.length} dispatch={dispatch} onStart={start} />
      )}
      {state.phase === 'round' && question && <Round state={state} question={question} dispatch={dispatch} />}
      {state.phase === 'reveal' && question && <Reveal state={state} question={question} dispatch={dispatch} />}
      {(state.phase === 'round' || state.phase === 'reveal') && (
        <button className="link" onClick={abort}>Spiel abbrechen</button>
      )}
      {state.phase === 'results' && <Results state={state} dispatch={dispatch} />}
    </main>
  )
}
