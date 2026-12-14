import { Check, Play, Store, Trophy, Volume2, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { loadRecords, saveScore } from '../../lib/games'
import { agree, askPrice, bargain, GOODS, greet, lower, order, priceIs, pyOf, QTY, thanks, total, zhNum, zhOf, type Good, type Tok } from '../../lib/market'
import type { Settings } from '../../lib/settings'
import { shuffle } from '../../lib/shuffle'
import { speak } from '../../lib/speech'
import { sfx } from '../../lib/sfx'

const CUSTOMERS = 4

type Option = { tok?: Tok[]; text?: string; ok: boolean; why?: string }
interface Beat {
  seller?: Tok[]
  ask: string
  options: Option[]
  /** Réplique dite après une bonne réponse */
  said?: Tok[]
  explain: string
}
interface Customer {
  good: Good
  qty: number
  beats: Beat[]
}

const unitFr = (g: Good, n: number) => (g.unit === '斤' ? `${n} jin (${n * 500 >= 1000 ? `${(n * 500) / 1000} kg`.replace('.', ',') : `${n * 500} g`})` : `${n}`)
const ofGood = (g: Good) => (/^[aeiouhéè]/i.test(g.frMany) ? `d’${g.frMany}` : `de ${g.frMany}`)
const theGood = (g: Good) => (g.frMany === 'raisin' ? 'du raisin' : `des ${g.frMany}`)

function priceOptions(p: number): Option[] {
  const c = new Set<number>()
  for (const x of shuffle([p + 1, p - 1, p + 10, p - 10, p * 10, Math.floor(p / 10), p + 2])) if (x >= 1 && x !== p && x < 100) c.add(x)
  return shuffle([p, ...[...c].slice(0, 3)]).map((n) => ({ text: `${n} 块`, ok: n === p }))
}

function makeCustomer(): Customer {
  const good = GOODS[Math.floor(Math.random() * GOODS.length)]
  const g = good
  let price = g.prices[Math.floor(Math.random() * g.prices.length)]
  const qty = QTY[Math.floor(Math.random() * QTY.length)]
  const beats: Beat[] = []
  const w = (zh: string, py: string): Tok => [zh, py]
  beats.push({
    seller: greet(),
    ask: `Demandez le prix ${theGood(g)}`,
    options: shuffle([
      { tok: askPrice(g), ok: true },
      { tok: [w(g.zh, g.py), w('几点', 'jǐ diǎn'), w('了', 'le'), w('？', '')], ok: false },
      { tok: [w(g.zh, g.py), w('在', 'zài'), w('哪儿', 'nǎr'), w('？', '')], ok: false },
    ]),
    said: askPrice(g),
    explain: '多少钱 duōshao qián : « combien (d’argent) ». 几点 jǐ diǎn demande l’heure, 在哪儿 zài nǎr « où ».',
  })
  beats.push({
    seller: priceIs(g, price),
    ask: g.unit === '斤' ? 'Combien coûte un jin (500 g) ?' : 'Combien coûte une pièce ?',
    options: priceOptions(price),
    explain: `${zhOf(priceIs(g, price))} (${pyOf(priceIs(g, price))}) : ${price} kuài (yuans) ${g.unit === '斤' ? 'le jin' : 'la pièce'}.`,
  })
  if (Math.random() < 0.5) {
    beats.push({
      ask: 'C’est un peu cher… Que dites-vous ?',
      options: shuffle([
        { tok: bargain(), ok: true },
        { tok: [w('太', 'tài'), w('好吃', 'hǎochī'), w('了', 'le'), w('！', '')], ok: false },
        { tok: [w('我', 'wǒ'), w('不', 'bù'), w('喜欢', 'xǐhuan'), w('你', 'nǐ'), w('！', '')], ok: false },
      ]),
      said: bargain(),
      explain: '太贵了 tài guì le « c’est trop cher », 便宜一点儿吧 piányi yìdiǎnr ba « un peu moins cher ! ». Marchander est normal sur les marchés.',
    })
    price = lower(price)
    beats.push({ seller: agree(g, price), ask: 'Quel est le nouveau prix ?', options: priceOptions(price), explain: `${zhOf(agree(g, price))} (${pyOf(agree(g, price))}) : « d’accord, ${price} kuài ».` })
  }
  const other: Good['unit'] = g.unit === '斤' ? '个' : '斤'
  const wrongs: Option[] = [
    qty === 2
      ? { tok: order(g, 2, true), ok: false, why: 'Devant un classificateur (斤, 个), « deux » se dit 两 liǎng, pas 二 èr.' }
      : { tok: order(g, qty === 5 ? 4 : qty + 1), ok: false, why: `Vous deviez en commander ${qty}.` },
    { tok: order(g, qty, false, other), ok: false, why: g.unit === '斤' ? `${g.zh} se vend au poids : 斤 jīn (500 g).` : `${g.zh} se vend à la pièce : 个 gè.` },
  ]
  beats.push({
    ask: `Commandez ${unitFr(g, qty)} ${ofGood(g)}`,
    options: shuffle([{ tok: order(g, qty), ok: true }, ...wrongs]),
    said: order(g, qty),
    explain: `${zhOf(order(g, qty))} (${pyOf(order(g, qty))}) : « je veux ${unitFr(g, qty)} ${ofGood(g)} ».`,
  })
  const t = qty * price
  const c = new Set<number>()
  for (const x of shuffle([t + price, t - price, price + qty, (qty + 1) * price, t + 10, t - 10])) if (x > 0 && x !== t) c.add(x)
  beats.push({
    ask: `${qty} × ${price} kuài : combien payez-vous ?`,
    options: shuffle([t, ...[...c].slice(0, 3)]).map((n) => ({ tok: [[zhNum(n, true).zh, zhNum(n, true).py], ['块', 'kuài']] as Tok[], ok: n === t })),
    said: total(t),
    explain: `${qty} × ${price} = ${t} : ${zhNum(t).zh}块 ${zhNum(t).py} kuài.`,
  })
  return { good, qty, beats }
}

function Line({ t, pinyin }: { t: Tok[]; pinyin: boolean }) {
  return (
    <span className="block">
      <span className="han block text-xl">{zhOf(t)}</span>
      {pinyin && <span className="block text-sm text-accent">{pyOf(t)}</span>}
    </span>
  )
}

/** Le marché : acheter des fruits en chinois, demander le prix, marchander, payer. */
export function Market({ settings, onPlay }: { settings: Settings; onPlay: () => void }) {
  const [phase, setPhase] = useState<'intro' | 'play' | 'done'>('intro')
  const [pinyin, setPinyin] = useState(Math.max(...settings.levels) <= 3 && !settings.theme ? true : false)
  const [customers, setCustomers] = useState<Customer[]>([])
  const [k, setK] = useState(0)
  const [b, setB] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [good, setGood] = useState(0)
  const [record, setRecord] = useState(() => loadRecords().marche ?? 0)
  const [isNew, setIsNew] = useState(false)
  const cust = customers[k]
  const beat = cust?.beats[b]
  const lastBeat = cust && b === cust.beats.length - 1

  // Le marchand parle en arrivant à chaque étape
  useEffect(() => {
    if (phase === 'play' && beat?.seller) speak(zhOf(beat.seller))
  }, [phase, k, b, beat])

  function start() {
    setCustomers(Array.from({ length: CUSTOMERS }, makeCustomer))
    setK(0)
    setB(0)
    setPicked(null)
    setScore(0)
    setGood(0)
    setIsNew(false)
    setPhase('play')
  }

  function choose(i: number) {
    if (picked !== null || !beat) return
    setPicked(i)
    onPlay()
    const ok = beat.options[i].ok
    sfx.answer(ok)
    if (ok) {
      setScore((s) => s + 10)
      setGood((n) => n + 1)
      // La réplique après le petit son
      const said = beat.said
      if (said) setTimeout(() => speak(zhOf(said)), 450)
    }
  }

  function next() {
    setPicked(null)
    if (!lastBeat) return setB(b + 1)
    if (k + 1 < customers.length) {
      setK(k + 1)
      setB(0)
      return
    }
    const final = score
    setIsNew(saveScore('marche', final))
    sfx.fanfare()
    setRecord((r) => Math.max(r, final))
    setPhase('done')
  }

  if (phase === 'intro')
    return (
      <div className="text-center">
        <div className="mx-auto mt-2 flex w-fit gap-1 text-4xl">
          {GOODS.slice(0, 6).map((g) => (
            <span key={g.zh}>{g.emoji}</span>
          ))}
        </div>
        <h2 className="mt-3 font-display text-2xl font-semibold">Au marché</h2>
        <p className="mt-1 text-muted">
          {CUSTOMERS} achats chez la marchande de fruits : demander le prix, comprendre les nombres, marchander, commander avec le bon classificateur et payer la bonne somme.
        </p>
        <p className="mt-2 text-sm text-muted">1 jin 斤 = 500 g, l’unité des marchés chinois. 块 kuài = yuan, à l’oral.</p>
        <label className="mt-4 inline-flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" checked={pinyin} onChange={(e) => setPinyin(e.target.checked)} className="h-4 w-4 accent-[var(--color-accent)]" />
          Afficher le pinyin
        </label>
        {record > 0 && (
          <p className="mx-auto mt-3 flex w-fit items-center gap-1.5 rounded-full bg-lune px-3 py-1 text-sm font-semibold">
            <Trophy size={15} /> Record : {record} points
          </p>
        )}
        <button type="button" onClick={start} className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-ink py-4 font-semibold text-onfill active:scale-[0.98]">
          <Play size={18} fill="currentColor" /> Aller au marché
        </button>
      </div>
    )

  if (phase === 'done') {
    const total = customers.reduce((n, c) => n + c.beats.length, 0)
    return (
      <div className="text-center">
        <div className={`mx-auto mt-2 flex h-20 w-20 items-center justify-center rounded-full ${isNew ? 'bg-mandarine' : 'bg-accent-soft text-accent'}`}>
          <Store size={38} />
        </div>
        <h2 className="mt-3 font-display text-3xl font-semibold">{score} points</h2>
        <p className="text-muted">
          {good} bonnes réponses sur {total}. {isNew ? 'Nouveau record !' : `Record : ${record} points`}
        </p>
        <p className="mt-3 text-2xl">{customers.map((c) => c.good.emoji).join(' ')}</p>
        <button type="button" onClick={start} className="mt-6 w-full rounded-2xl bg-ink py-3.5 font-semibold text-onfill">
          Retourner au marché
        </button>
      </div>
    )
  }

  if (!cust || !beat) return null
  const answered = picked !== null
  const right = answered && beat.options[picked].ok
  const g = cust.good
  return (
    <div>
      <div className="flex items-center gap-2 text-sm font-semibold text-muted">
        <span>
          Achat {k + 1} / {customers.length}
        </span>
        <div className="flex flex-1 gap-1">
          {cust.beats.map((_, i) => (
            <span key={i} className={`h-1.5 flex-1 rounded-full ${i < b || (i === b && answered) ? 'bg-mandarine' : 'bg-line'}`} />
          ))}
        </div>
        <button type="button" onClick={() => setPinyin((p) => !p)} aria-pressed={pinyin} className={`rounded-full px-2.5 py-1 text-xs ${pinyin ? 'bg-accent text-onfill' : 'bg-accent-soft text-accent'}`}>
          pīnyīn
        </button>
        <span className="font-display text-xl text-ink tabular-nums">{score}</span>
      </div>

      {/* L'étal */}
      <div className="mt-3 rounded-3xl bg-lune p-4">
        <div className="flex items-center gap-3">
          <span className="text-5xl" aria-hidden>
            {g.emoji}
          </span>
          <span className="min-w-0 flex-1">
            <span className="han block text-2xl">{g.zh}</span>
            <span className="block text-sm">
              {g.py} · {g.fr} · vendu {g.unit === '斤' ? 'au jin 斤' : 'à la pièce 个'}
            </span>
          </span>
        </div>
        {beat.seller && (
          <div className="mt-3 flex items-start gap-2">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-card text-2xl" aria-label="La marchande">
              👵
            </span>
            <button type="button" onClick={() => speak(zhOf(beat.seller!))} className="relative flex-1 rounded-2xl rounded-tl-sm bg-card px-3 py-2 text-left">
              <Line pinyin={pinyin} t={beat.seller} />
              <Volume2 size={16} className="absolute top-2 right-2 text-accent" />
            </button>
          </div>
        )}
      </div>

      <p className="mt-4 mb-2 font-display text-lg font-semibold">{beat.ask}</p>
      <div className="space-y-2">
        {beat.options.map((o, i) => {
          const good = answered && o.ok
          const bad = picked === i && !o.ok
          return (
            <button
              key={i}
              type="button"
              onClick={() => choose(i)}
              className={`flex w-full items-center gap-2 rounded-2xl border-2 px-4 py-3 text-left transition active:scale-[0.98] ${good ? 'border-jade bg-jade-soft' : bad ? 'animate-shake border-vermillon bg-vermillon/10' : 'border-line bg-card'}`}
            >
              <span className="min-w-0 flex-1">{o.tok ? <Line pinyin={pinyin} t={o.tok} /> : <span className="font-display text-xl font-semibold">{o.text}</span>}</span>
              {good && <Check size={20} className="text-jade" />}
              {bad && <X size={20} className="text-vermillon" />}
            </button>
          )
        })}
      </div>

      {answered && (
        <div className={`animate-pop mt-3 rounded-2xl p-3 text-sm ${right ? 'bg-jade-soft' : 'bg-vermillon/10'}`}>
          <b className={right ? 'text-jade' : 'text-vermillon'}>{right ? '对！ Bien joué.' : 'Pas tout à fait.'}</b> {!right && beat.options[picked].why} {beat.explain}
          {lastBeat && right && (
            <span className="mt-2 flex items-center gap-2">
              <span className="text-lg">👵</span>
              <span className="han">{zhOf(thanks())}</span>
              {pinyin && <span className="text-accent">{pyOf(thanks())}</span>}
            </span>
          )}
        </div>
      )}
      {answered && (
        <button type="button" onClick={next} className="mt-3 w-full rounded-2xl bg-ink py-3.5 font-semibold text-onfill">
          {!lastBeat ? 'Continuer' : k + 1 < customers.length ? 'Client suivant' : 'Voir mon score'}
        </button>
      )}
    </div>
  )
}
