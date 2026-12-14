import { Clock, Pencil, Play, Plus, Trash2, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { ListIcon } from '../components/ListPicker'
import { Page } from '../components/Page'
import { Han, Pinyin } from '../components/Tones'
import { WordDetail } from '../components/LazyWordDetail'
import { mainForm, type HskSystem, type Script, type Word } from '../data/vocab'
import { goBack, pushBack } from '../lib/backstack'
import { createList, deleteList, FAVORITES, HARD, isBuiltIn, LIST_IDEAS, renameList, toggleWord, useLists } from '../lib/lists'
import type { Deck } from '../lib/storage'

interface Props {
  words: Word[]
  deck: Deck
  system: HskSystem
  script: Script
  onWrite: (h: string) => void
  /** S'entraîner sur ces mots */
  onPractice: (name: string, ids: string[]) => void
  onClose: () => void
}

const RECENT = 'recent'
const HINT: Record<string, string> = {
  [FAVORITES]: 'Touchez l’étoile ☆ d’une fiche de mot pour l’ajouter ici.',
  [HARD]: 'Les mots qui vous résistent. Ajoutez-les depuis une fiche ou après un exercice.',
}

export function ListsPage({ words, deck, system, script, onWrite, onPractice, onClose }: Props) {
  const lists = useLists()
  const byId = useMemo(() => new Map(words.map((w) => [w.id, w])), [words])
  const [openId, setOpenId] = useState<string | null>(null)
  const [detail, setDetail] = useState<Word | null>(null)
  const [creating, setCreating] = useState(false)
  const [name, setName] = useState('')

  const recent = useMemo(
    () =>
      Object.entries(deck)
        .sort((a, b) => (b[1].added ?? b[1].lastReview ?? 0) - (a[1].added ?? a[1].lastReview ?? 0))
        .slice(0, 50)
        .map(([id]) => id),
    [deck],
  )

  const open = (id: string) => {
    pushBack(() => setOpenId(null))
    setOpenId(id)
  }
  const current = openId === RECENT ? { id: RECENT, name: 'Derniers mots appris', words: recent, created: 0 } : lists.find((l) => l.id === openId)

  function create(n: string) {
    if (!n.trim()) return
    createList(n)
    setName('')
    setCreating(false)
  }

  return (
    <Page title={current ? current.name : 'Mes listes'} zh={current ? undefined : '词单'} onClose={onClose} onBack={current ? () => goBack() : undefined}>
      {current ? (
        <ListDetail
          key={current.id}
          list={current}
          byId={byId}
          script={script}
          onOpen={setDetail}
          onPractice={() => onPractice(current.name, current.words)}
          onDeleted={() => goBack()}
        />
      ) : (
        <>
          <ul className="space-y-2">
            {lists.map((l) => (
              <li key={l.id}>
                <Row icon={<ListIcon id={l.id} />} name={l.name} count={l.words.length} preview={l.words.slice(0, 6).map((id) => byId.get(id)?.hanzi ?? '').join(' ')} onClick={() => open(l.id)} />
              </li>
            ))}
            <li>
              <Row
                icon={
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-jade-soft text-jade">
                    <Clock size={18} />
                  </span>
                }
                name="Derniers mots appris"
                count={recent.length}
                preview={recent.slice(0, 6).map((id) => byId.get(id)?.hanzi ?? '').join(' ')}
                onClick={() => open(RECENT)}
              />
            </li>
          </ul>

          {creating ? (
            <form
              className="mt-4"
              onSubmit={(e) => {
                e.preventDefault()
                create(name)
              }}
            >
              <div className="flex gap-2">
                <input
                  autoFocus
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nom de la liste"
                  maxLength={40}
                  enterKeyHint="done"
                  className="min-w-0 flex-1 rounded-2xl border-2 border-line bg-card px-4 py-2.5 outline-none focus:border-accent"
                />
                <button type="submit" disabled={!name.trim()} className="rounded-2xl bg-ink px-4 font-semibold text-onfill disabled:opacity-40">
                  Créer
                </button>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {LIST_IDEAS.filter((i) => !lists.some((l) => l.name === i)).map((i) => (
                  <button key={i} type="button" onClick={() => create(i)} className="rounded-full border border-line bg-card px-3 py-1 text-sm text-muted">
                    + {i}
                  </button>
                ))}
              </div>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setCreating(true)}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line py-3 font-medium text-accent"
            >
              <Plus size={18} /> Nouvelle liste
            </button>
          )}
          <p className="mt-3 mb-6 text-center text-xs text-muted">
            Ajoutez un mot depuis sa fiche avec <b>☆</b> (favoris) ou le bouton « listes ».
          </p>
        </>
      )}
      {detail && <WordDetail word={detail} words={words} deck={deck} system={system} script={script} onWrite={onWrite} onClose={() => setDetail(null)} />}
    </Page>
  )
}

function Row({ icon, name, count, preview, onClick }: { icon: React.ReactNode; name: string; count: number; preview: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex w-full items-center gap-3 rounded-2xl border border-line bg-card p-3 text-left active:bg-paper">
      {icon}
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold">{name}</span>
        <span className="block truncate text-sm text-muted">
          {count} mot{count > 1 ? 's' : ''}
          {preview && <span className="han"> · {preview}</span>}
        </span>
      </span>
    </button>
  )
}

function ListDetail({
  list,
  byId,
  script,
  onOpen,
  onPractice,
  onDeleted,
}: {
  list: { id: string; name: string; words: string[] }
  byId: Map<string, Word>
  script: Script
  onOpen: (w: Word) => void
  onPractice: () => void
  onDeleted: () => void
}) {
  const [renaming, setRenaming] = useState(false)
  const [name, setName] = useState(list.name)
  const [confirm, setConfirm] = useState(false)
  const items = list.words.map((id) => byId.get(id)).filter((w): w is Word => !!w)
  const editable = list.id !== RECENT
  const custom = editable && !isBuiltIn(list.id)

  return (
    <div className="pb-6">
      {renaming ? (
        <form
          className="mb-3 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            renameList(list.id, name)
            setRenaming(false)
          }}
        >
          <input autoFocus value={name} onChange={(e) => setName(e.target.value)} maxLength={40} className="min-w-0 flex-1 rounded-2xl border-2 border-accent bg-card px-4 py-2.5 outline-none" />
          <button type="submit" className="rounded-2xl bg-ink px-4 font-semibold text-onfill">
            OK
          </button>
        </form>
      ) : (
        HINT[list.id] && <p className="mb-3 text-sm text-muted">{HINT[list.id]}</p>
      )}

      <button
        type="button"
        disabled={items.length < 2}
        onClick={onPractice}
        className="mb-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-ink py-3 font-semibold text-onfill disabled:opacity-40"
      >
        <Play size={17} fill="currentColor" /> S’entraîner sur cette liste
      </button>

      {items.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line p-6 text-center text-sm text-muted">Aucun mot pour l’instant.</p>
      ) : (
        <ul className="divide-y divide-line rounded-2xl border border-line bg-card">
          {items.map((w) => (
            <li key={w.id} className="flex items-center">
              <button type="button" onClick={() => onOpen(w)} className="flex min-w-0 flex-1 items-center gap-3 px-3 py-2.5 text-left">
                <Han text={mainForm(w, script)} p={w.pinyin} className="han shrink-0 text-2xl" />
                <span className="min-w-0 flex-1">
                  <Pinyin p={w.pinyin} han={w.hanzi} className="block text-sm font-medium" />
                  <span className="block truncate text-sm text-muted">{w.fr.slice(0, 2).join(', ')}</span>
                </span>
              </button>
              {editable && (
                <button type="button" aria-label={`Retirer ${w.hanzi} de la liste`} onClick={() => toggleWord(list.id, w.id, false)} className="p-3 text-muted">
                  <X size={18} />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {custom && !renaming && (
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button type="button" onClick={() => setRenaming(true)} className="flex items-center justify-center gap-2 rounded-2xl border border-line bg-card py-2.5 text-sm font-medium">
            <Pencil size={15} /> Renommer
          </button>
          <button
            type="button"
            onClick={() => {
              if (!confirm) return setConfirm(true)
              deleteList(list.id)
              onDeleted()
            }}
            className={`flex items-center justify-center gap-2 rounded-2xl border py-2.5 text-sm font-medium ${confirm ? 'border-vermillon bg-vermillon text-onfill' : 'border-line bg-card text-vermillon'}`}
          >
            <Trash2 size={15} /> {confirm ? 'Confirmer' : 'Supprimer'}
          </button>
        </div>
      )}
    </div>
  )
}
