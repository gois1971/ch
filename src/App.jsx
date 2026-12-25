import { useEffect, useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import { Check, Heart, Search, ShoppingBag, X } from 'lucide-react'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY
const supabase = SUPABASE_URL && SUPABASE_KEY ? createClient(SUPABASE_URL, SUPABASE_KEY) : null

// Aceita coluna do tipo lista (text[]) ou texto separado por vírgulas/ponto e vírgula
const paraLista = (v) => (Array.isArray(v) ? v : String(v ?? '').split(/[,;]/)).map((x) => String(x).trim()).filter(Boolean)

// "3-5 anos", "3 a 5" ou "3–5" viram "3-5", para o filtro funcionar
const paraFaixa = (v) => {
  const n = String(v ?? '').match(/\d+/g)
  return n?.length >= 2 ? `${n[0]}-${n[1]}` : String(v ?? '').trim()
}

const paraLivro = (l) => ({
  id: l.id,
  titulo: l.titulo ?? 'Sem título',
  autor: l.autor || 'A confirmar',
  editora: l.editora,
  faixa: paraFaixa(l.faixa_etaria),
  temas: paraLista(l.temas_principais),
  dores: paraLista(l.dores_que_resolve),
  indico: l.por_que_eu_indico,
  dica: l.dica_de_mediacao,
  audio: l.audio_url,
  capa: l.capa_url,
  url: l.link_afiliado,
})

const FAIXAS = ['Todos', '0-2', '3-5', '6-8', '9-11', '12-14', '15-17']
const norm = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

const Age = ({ faixa }) => faixa && <span className="rounded-full bg-terra px-3 py-1 text-xs font-bold text-white">{faixa} anos</span>

const Amazon = ({ url, className = '' }) => url && (
  <a href={url} target="_blank" rel="noopener noreferrer sponsored"
    className={`flex items-center justify-center gap-2 rounded-xl bg-sage px-4 py-3 text-sm font-bold text-white hover:brightness-95 ${className}`}>
    <ShoppingBag className="h-4 w-4" /> Comprar na Amazon
  </a>
)

function Marks({ id, estante, toggle }) {
  const fav = estante.fav.includes(id)
  const own = estante.own.includes(id)
  return (
    <div className="flex items-center gap-2">
      <button onClick={() => toggle('own', id)} aria-pressed={own}
        className={`flex h-9 items-center gap-1 rounded-full border px-3 text-xs font-bold ${own ? 'border-sage bg-sage text-white' : 'border-line text-mut'}`}>
        {own && <Check className="h-3.5 w-3.5" />} Já tenho
      </button>
      <button onClick={() => toggle('fav', id)} aria-pressed={fav} aria-label={fav ? 'Remover dos favoritos' : 'Favoritar'}
        className={`grid h-9 w-9 place-items-center rounded-full border border-line ${fav ? 'text-terra' : 'text-mut'}`}>
        <Heart className="h-5 w-5" fill={fav ? 'currentColor' : 'none'} />
      </button>
    </div>
  )
}

function Modal({ livro, estante, toggle, fechar }) {
  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && fechar()
    addEventListener('keydown', esc)
    document.body.style.overflow = 'hidden'
    return () => { removeEventListener('keydown', esc); document.body.style.overflow = '' }
  }, [fechar])
  return (
    <div className="fixed inset-0 z-20 flex items-end justify-center bg-black/50 sm:items-center sm:p-6" onClick={fechar}>
      <div role="dialog" aria-modal="true" aria-label={livro.titulo} onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90%] w-full max-w-lg flex-col rounded-t-3xl bg-card sm:rounded-3xl">
        <div className="space-y-5 overflow-y-auto p-6">
          <div className="flex items-center justify-between">
            <Age faixa={livro.faixa} />
            <button autoFocus onClick={fechar} aria-label="Fechar" className="p-2"><X /></button>
          </div>
          <div>
            <h2 className="text-2xl font-bold">{livro.titulo}</h2>
            <p className="text-mut">Autor: {livro.autor}</p>
          </div>
          {livro.capa && <img src={livro.capa} alt={`Capa de ${livro.titulo}`} className="mx-auto max-h-64 rounded-xl" />}
          {livro.editora && <p className="text-sm text-mut">Editora: {livro.editora}</p>}
          <Marks id={livro.id} estante={estante} toggle={toggle} />
          <div><h3 className="font-bold">Temas</h3><p>{livro.temas.join(', ')}</p></div>
          <div><h3 className="font-bold">Dores que ajuda a resolver</h3><p>{livro.dores.join(', ')}</p></div>
          <section className="rounded-2xl bg-soft p-4">
            <h3 className="text-lg font-bold">O Olhar da Rafaella</h3>
            <p className="mt-1 whitespace-pre-line">{livro.indico || 'Em breve, o comentário da Rafaella sobre este livro.'}</p>
            {livro.audio
              ? <audio key={livro.id} controls preload="none" src={livro.audio} className="mt-3 w-full" />
              : <p className="mt-3 text-sm text-mut">Áudio em breve.</p>}
          </section>
          <section className="rounded-2xl border border-dashed border-terra p-4">
            <h3 className="text-lg font-bold">Dica de Mediação</h3>
            <p className="mt-1 whitespace-pre-line text-sm">{livro.dica || 'Em breve.'}</p>
          </section>
        </div>
        <div className="border-t border-line p-4"><Amazon url={livro.url} /></div>
      </div>
    </div>
  )
}

function carregarEstante() {
  try {
    const salvo = JSON.parse(localStorage.getItem('estante-v2'))
    if (salvo?.fav && salvo?.own) return salvo
  } catch { /* armazenamento indisponível */ }
  return { fav: [], own: [] }
}

export default function App() {
  const [aba, setAba] = useState('acervo')
  const [busca, setBusca] = useState('')
  const [faixa, setFaixa] = useState('Todos')
  const [aberto, setAberto] = useState(null)
  const [estante, setEstante] = useState(carregarEstante)
  const [livros, setLivros] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [tentativa, setTentativa] = useState(0)

  useEffect(() => {
    let ativo = true
    async function buscar() {
      setCarregando(true)
      setErro('')
      try {
        if (!supabase) throw new Error('Variáveis VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY não encontradas.')
        const { data, error } = await supabase.from('livros').select('*').order('codigo')
        if (error) throw error
        if (ativo) setLivros(data.map(paraLivro))
      } catch (e) {
        console.error(e)
        if (ativo) setErro('Não foi possível carregar os livros. Verifique sua conexão e tente novamente.')
      } finally {
        if (ativo) setCarregando(false)
      }
    }
    buscar()
    return () => { ativo = false }
  }, [tentativa])

  useEffect(() => {
    try { localStorage.setItem('estante-v2', JSON.stringify(estante)) } catch { /* ignora */ }
  }, [estante])

  const toggle = (tipo, id) => setEstante((e) => ({ ...e, [tipo]: e[tipo].includes(id) ? e[tipo].filter((x) => x !== id) : [...e[tipo], id] }))
  const [fechar] = useState(() => () => setAberto(null))

  const salvos = livros.filter((b) => estante.fav.includes(b.id) || estante.own.includes(b.id))
  const palavras = norm(busca).split(/\s+/).filter(Boolean)
  const lista = aba === 'estante' ? salvos : livros.filter((b) =>
    (faixa === 'Todos' || b.faixa === faixa) &&
    palavras.every((p) => norm([b.titulo, b.autor, ...b.temas, ...b.dores].join(' ')).includes(p)))
  const um = lista.length === 1

  return (
    <div className="mx-auto max-w-5xl px-4 pb-10">
      <header className="pb-4 pt-8">
        <h1 className="text-4xl font-bold">Contando Historinhas</h1>
        <p className="mt-1 text-mut">Curadoria de literatura infantil por Rafaella Gois</p>
        <nav className="mt-5 flex gap-6 border-b border-line">
          {[['acervo', 'Explorar Acervo'], ['estante', `Minha Estante (${salvos.length})`]].map(([id, nome]) => (
            <button key={id} onClick={() => setAba(id)} aria-current={aba === id}
              className={`border-b-[3px] pb-3 font-bold ${aba === id ? 'border-sage' : 'border-transparent text-mut'}`}>{nome}</button>
          ))}
        </nav>
      </header>

      {aba === 'acervo' && (
        <>
          <label className="flex items-center gap-3 rounded-2xl border border-line bg-card px-4">
            <Search className="h-5 w-5" />
            <input value={busca} onChange={(e) => setBusca(e.target.value)} aria-label="Buscar"
              placeholder="Busque por título, autor, tema ou dor — ex: sono, rimas, inglês..."
              className="w-full min-w-0 bg-transparent py-4 outline-none" />
          </label>
          <div className="flex gap-2 overflow-x-auto py-3">
            {FAIXAS.map((f) => (
              <button key={f} onClick={() => setFaixa(f)} aria-pressed={faixa === f}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold ${faixa === f ? 'bg-sage text-white' : 'border border-line bg-card'}`}>{f}</button>
            ))}
          </div>
        </>
      )}

      {carregando ? (
        <p role="status" className="animate-pulse py-12 text-center text-mut">Carregando os livros...</p>
      ) : erro ? (
        <div role="alert" className="py-12 text-center">
          <p className="mb-4">{erro}</p>
          <button onClick={() => setTentativa((t) => t + 1)} className="rounded-xl bg-sage px-5 py-3 font-bold text-white">Tentar novamente</button>
        </div>
      ) : (
        <>
          <p aria-live="polite" className="my-3 text-sm text-mut">
            {lista.length} {um ? 'livro' : 'livros'} {aba === 'estante' ? 'na estante' : um ? 'encontrado' : 'encontrados'}
          </p>

          {lista.length === 0 && (
            <div className="px-4 py-12 text-center">
              <p className="mb-4">{aba === 'estante' ? 'Sua estante está vazia. Toque no coração ou em “Já tenho” em um livro.' : 'Nenhum livro aqui ainda. Tente outra busca ou faixa etária.'}</p>
              <button onClick={() => { setAba('acervo'); setBusca(''); setFaixa('Todos') }}
                className="rounded-xl bg-sage px-5 py-3 font-bold text-white">Ver todo o acervo</button>
            </div>
          )}

          <main className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {lista.map((b) => (
              <article key={b.id} className="flex flex-col gap-3 rounded-2xl bg-card p-5 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <Age faixa={b.faixa} />
                  <Marks id={b.id} estante={estante} toggle={toggle} />
                </div>
                <div>
                  <h2 className="text-xl font-bold leading-snug">{b.titulo}</h2>
                  <p className="text-sm text-mut">{b.autor}</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {b.temas.map((t) => <span key={t} className="rounded-md bg-soft px-2 py-1 text-xs">{t}</span>)}
                  {b.dores.map((d) => <span key={d} className="rounded-md border border-terra px-2 py-1 text-xs">{d}</span>)}
                </div>
                <div className="mt-auto flex gap-2 pt-1">
                  <button onClick={() => setAberto(b)} className="rounded-xl border border-sage px-4 text-sm font-bold">Ver detalhe</button>
                  <Amazon url={b.url} className="flex-1" />
                </div>
              </article>
            ))}
          </main>
        </>
      )}

      <footer className="mt-10 text-center text-xs text-mut">Alguns links podem ser de afiliado e gerar comissão, sem custo extra para você.</footer>
      {aberto && <Modal livro={aberto} estante={estante} toggle={toggle} fechar={fechar} />}
    </div>
  )
}
