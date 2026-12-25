// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import App from '../src/App'
import { initialState } from '../src/game/reducer'
import Reveal from '../src/screens/Reveal'

// Der echte Player braucht YouTube und einen Browser.
vi.mock('../src/components/YouTubePlayer', () => ({ default: () => <div>Player</div> }))

afterEach(cleanup)

const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }))

it('spielt 5 Runden mit 3 Spielern und übersteht ein Neuladen', () => {
  const first = render(<App />)
  for (const name of ['Anna', 'Ben', 'Cem']) {
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: name } })
    click('Hinzufügen')
  }
  click('5')
  click('Spiel starten')

  for (let round = 1; round <= 5; round++) {
    screen.getByText(new RegExp(`Frage ${round} von 5`))
    expect(screen.queryByText('Player')).toBeNull()
    if (round === 1) click('Hinweis anzeigen')
    click('Auflösen')
    expect(screen.queryByText('Player') ?? screen.queryByRole('link', { name: 'Auf YouTube suchen' })).not.toBeNull()
    if (round === 1) {
      click('Anna')
      click('Ben')
    }
    if (round === 3) {
      first.unmount()
      render(<App />)
      screen.getByText(/Frage 3 von 5/)
      click('Cem')
    }
    click(round === 5 ? 'Zum Ergebnis' : 'Nächste Runde')
  }

  screen.getByText('🏆 Cem gewinnt!')
  screen.getByText('5 Songs gespielt, 2 erraten, 3 ungelöst.')
  click('Neues Spiel')
  screen.getByText('Anna')
})

it('bricht ein Spiel nach Rückfrage ab und behält die Spieler', () => {
  localStorage.clear()
  const confirm = vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true)
  render(<App />)
  fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Anna' } })
  click('Hinzufügen')
  click('Spiel starten')

  click('Spiel abbrechen')
  screen.getByText(/Frage 1 von/)
  click('Spiel abbrechen')
  screen.getByRole('button', { name: 'Spiel starten' })
  screen.getByText('Anna')
  confirm.mockRestore()
})

it('zeigt ohne Video einen Suchlink statt des Players', () => {
  const question = { id: 'x', artist: 'A & B', title: 'C', year: 2000, genre: 'Pop', lang: 'de', question: 'F', hint1: '1', hint2: '2', videoId: '' }
  const state = { ...initialState, phase: 'reveal' as const, questionIds: ['x'], rounds: [{ questionId: 'x', hintsShown: 0, winners: [] }] }
  render(<Reveal state={state} question={question} dispatch={() => {}} />)
  expect(screen.getByRole('link', { name: 'Auf YouTube suchen' }).getAttribute('href')).toBe(
    'https://www.youtube.com/results?search_query=A%20%26%20B%20C',
  )
  expect(screen.queryByText('Player')).toBeNull()
})
