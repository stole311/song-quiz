export default function HintCard({ number, text, visible }: { number: number; text: string; visible: boolean }) {
  return (
    <div className={visible ? 'hint' : 'hint hidden'}>
      <span className="muted">Hinweis {number}</span>
      <p>{visible ? text : '???'}</p>
    </div>
  )
}
