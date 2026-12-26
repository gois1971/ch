import { useEffect, useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import { BookOpen, Check, Heart, Search, ShoppingBag, Sparkles, X } from 'lucide-react'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY
const supabase = SUPABASE_URL && SUPABASE_KEY ? createClient(SUPABASE_URL, SUPABASE_KEY) : null

// Aceita coluna do tipo lista (text[]) ou texto separado por vírgulas/ponto e vírgula
const paraLista = (v) =>
  (Array.isArray(v) ? v : String(v ?? '').split(/[,;]/)).map((x) => String(x).trim()).filter(Boolean)

// "3-5 anos", "3 a 5" ou "3–5" viram "3-5", para o filtro funcionar
const paraFaixa = (v) => {
  const n = String(v ?? '').match(/\d+/g)
  return n?.length >= 2 ? `${n[0]}-${n[1]}` : String(v ?? '').trim()
}

const paraLivro = (l) => ({
  id: l.id ?? l.codigo,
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

// Paleta lúdica inspirada na ilustração do quarto de brinquedos
const CORES_TEMAS = [
  'bg-[#E0F2FE] text-[#1D4ED8] border-[#BAE6FD]', // azul
  'bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]', // amarelo
  'bg-[#DCFCE7] text-[#15803D] border-[#BBF7D0]', // verde
  'bg-[#F3E8FF] text-[#7E22CE] border-[#E9D5FF]', // roxo
  'bg-[#FCE7F3] text-[#BE185D] border-[#FBCFE8]', // rosa
]

const Age = ({ faixa }) =>
  faixa && (
    <span className="inline-flex items-center gap-1 rounded-full bg-[#F59E0B] px-3 py-1 text-xs font-extrabold text-white shadow-sm">
      <Sparkles className="h-3 w-3" /> {faixa} anos
    </span>
  )

const Amazon = ({ url, className = '' }) =>
  url && (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer sponsored"
      className={`flex items-center justify-center gap-1.5 rounded-2xl bg-[#16A34A] px-3 py-2.5 text-xs font-extrabold text-white shadow-[0_3px_0_#15803D] transition hover:brightness-105 active:translate-y-[2px] active:shadow-none ${className}`}
    >
      <ShoppingBag className="h-3.5 w-3.5" /> Amazon
    </a>
  )

function Marks({ id, estante, toggle, compacto = false }) {
  const fav = estante.fav.includes(id)
  const own = estante.own.includes(id)
  return (
    <div className="flex items-center gap-1.5">
      <button
        onClick={() => toggle('own', id)}
        aria-pressed={own}
        className={`flex h-8 items-center gap-1 rounded-full border-2 px-2.5 text-[11px] font-extrabold transition ${
          own
            ? 'border-[#16A34A] bg-[#16A34A] text-white'
            : 'border-[#E5D3B3] bg-white text-[#7C4A1E] hover:border-[#16A34A]'
        }`}
      >
        {own && <Check className="h-3.5 w-3.5" />}
        {compacto ? 'Tenho' : 'Já tenho'}
      </button>
      <button
        onClick={() => toggle('fav', id)}
        aria-pressed={fav}
        aria-label={fav ? 'Remover dos favoritos' : 'Favoritar'}
        className={`grid h-8 w-8 place-items-center rounded-full border-2 bg-white transition ${
          fav
            ? 'border-[#EC4899] bg-[#FCE7F3] text-[#EC4899]'
            : 'border-[#E5D3B3] text-[#9A7B56] hover:border-[#EC4899] hover:text-[#EC4899]'
        }`}
      >
        <Heart className="h-4 w-4" fill={fav ? 'currentColor' : 'none'} />
      </button>
    </div>
  )
}

function CapaLivro({ capa, titulo }) {
  if (capa) {
    return (
      <div className="relative flex h-52 w-full items-center justify-center overflow-hidden rounded-2xl border-2 border-[#FDE68A] bg-[#FFFBEB] p-2">
        <img
          src={capa}
          alt={`Capa de ${titulo}`}
          loading="lazy"
          className="h-full w-auto max-w-full rounded-lg object-contain shadow-md transition duration-300 group-hover:scale-105"
        />
      </div>
    )
  }

  return (
    <div className="flex h-52 w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#FCD34D] bg-[#FEF9C3] p-4 text-center text-[#92400E]">
      <BookOpen className="h-10 w-10 text-[#F59E0B]" />
      <span className="line-clamp-3 text-xs font-extrabold">{titulo}</span>
    </div>
  )
}

function Modal({ livro, estante, toggle, fechar }) {
  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && fechar()
    addEventListener('keydown', esc)
    document.body.style.overflow = 'hidden'
    return () => {
      removeEventListener('keydown', esc)
      document.body.style.overflow = ''
    }
  }, [fechar])

  return (
    <div
      className="fixed inset-0 z-20 flex items-end justify-center bg-[#3B2314]/60 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={fechar}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={livro.titulo}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92%] w-full max-w-lg flex-col rounded-t-3xl border-4 border-[#FDE68A] bg-[#FFFBF2] text-[#4A2E19] shadow-2xl sm:rounded-3xl"
      >
        <div className="space-y-5 overflow-y-auto p-6">
          <div className="flex items-center justify-between">
            <Age faixa={livro.faixa} />
            <button
              autoFocus
              onClick={fechar}
              aria-label="Fechar"
              className="rounded-full bg-[#FEF3C7] p-2 text-[#7C4A1E] transition hover:bg-[#FDE68A]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div>
            <h2 className="text-2xl font-extrabold text-[#5C3415]">{livro.titulo}</h2>
            <p className="text-sm font-semibold text-[#8C6239]">Autor: {livro.autor}</p>
            {livro.editora && <p className="text-xs text-[#9A7B56]">Editora: {livro.editora}</p>}
          </div>

          {livro.capa && (
            <div className="flex justify-center rounded-2xl border-2 border-[#FDE68A] bg-white p-3">
              <img
                src={livro.capa}
                alt={`Capa de ${livro.titulo}`}
                className="max-h-64 rounded-xl object-contain shadow"
              />
            </div>
          )}

          <Marks id={livro.id} estante={estante} toggle={toggle} />

          {livro.temas.length > 0 && (
            <div>
              <h3 className="mb-1.5 text-sm font-extrabold text-[#2573C1]">Temas</h3>
              <div className="flex flex-wrap gap-1.5">
                {livro.temas.map((t, i) => (
                  <span
                    key={t}
                    className={`rounded-full border px-2.5 py-1 text-xs font-bold ${CORES_TEMAS[i % CORES_TEMAS.length]}`}
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          )}

          {livro.dores.length > 0 && (
            <div>
              <h3 className="mb-1.5 text-sm font-extrabold text-[#EA580C]">Dores que ajuda a resolver</h3>
              <div className="flex flex-wrap gap-1.5">
                {livro.dores.map((d) => (
                  <span
                    key={d}
                    className="rounded-full border border-[#FDBA74] bg-[#FFEDD5] px-2.5 py-1 text-xs font-bold text-[#C2410C]"
                  >
                    {d}
                  </span>
                ))}
              </div>
            </div>
          )}

          <section className="rounded-2xl border-2 border-[#BAE6FD] bg-[#E0F2FE] p-4">
            <h3 className="text-lg font-extrabold text-[#1E40AF]">O Olhar da Rafaella</h3>
            <p className="mt-1 whitespace-pre-line text-sm text-[#1E3A8A]">
              {livro.indico || 'Em breve, o comentário da Rafaella sobre este livro.'}
            </p>
            {livro.audio ? (
              <audio key={livro.id} controls preload="none" src={livro.audio} className="mt-3 w-full" />
            ) : (
              <p className="mt-3 text-xs font-semibold text-[#3B82F6]">Áudio em breve.</p>
            )}
          </section>

          <section className="rounded-2xl border-2 border-dashed border-[#F59E0B] bg-[#FEF3C7] p-4">
            <h3 className="text-lg font-extrabold text-[#92400E]">Dica de Mediação</h3>
            <p className="mt-1 whitespace-pre-line text-sm text-[#78350F]">{livro.dica || 'Em breve.'}</p>
          </section>
        </div>

        <div className="border-t-2 border-[#FDE68A] bg-white p-4 sm:rounded-b-3xl">
          <Amazon url={livro.url} className="w-full py-3 text-sm" />
        </div>
      </div>
    </div>
  )
}

function carregarEstante() {
  try {
    const salvo = JSON.parse(localStorage.getItem('estante-v2'))
    if (salvo?.fav && salvo?.own) return salvo
  } catch {
    /* armazenamento indisponível */
  }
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
        const { data, error } = await supabase.from('livros').select('*').order('id')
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
    return () => {
      ativo = false
    }
  }, [tentativa])

  useEffect(() => {
    try {
      localStorage.setItem('estante-v2', JSON.stringify(estante))
    } catch {
      /* ignora */
    }
  }, [estante])

  const toggle = (tipo, id) =>
    setEstante((e) => ({
      ...e,
      [tipo]: e[tipo].includes(id) ? e[tipo].filter((x) => x !== id) : [...e[tipo], id],
    }))
  const [fechar] = useState(() => () => setAberto(null))

  const salvos = livros.filter((b) => estante.fav.includes(b.id) || estante.own.includes(b.id))
  const palavras = norm(busca).split(/\s+/).filter(Boolean)
  const lista =
    aba === 'estante'
      ? salvos
      : livros.filter(
          (b) =>
            (faixa === 'Todos' || b.faixa === faixa) &&
            palavras.every((p) => norm([b.titulo, b.autor, ...b.temas, ...b.dores].join(' ')).includes(p))
        )
  const um = lista.length === 1

  return (
    <div
      className="min-h-screen bg-[#FFFBF2] text-[#4A2E19]"
      style={{
        backgroundImage:
          'radial-gradient(#FDE68A 1.5px, transparent 1.5px), radial-gradient(#BAE6FD 1.5px, transparent 1.5px)',
        backgroundSize: '36px 36px',
        backgroundPosition: '0 0, 18px 18px',
      }}
    >
      <div className="mx-auto max-w-7xl px-4 pb-12">
        {/* Cabeçalho lúdico */}
        <header className="pb-4 pt-8">
          <div className="rounded-3xl border-4 border-[#FDE68A] bg-white/95 p-6 shadow-[0_6px_0_#F3D08E]">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="text-3xl font-black tracking-tight text-[#2573C1] sm:text-4xl">
                  Contando Historinhas
                </h1>
                <p className="mt-1 text-sm font-semibold text-[#8C6239]">
                  Curadoria de literatura infantil por Rafaella Gois
                </p>
              </div>
              <div className="flex gap-2">
                {[
                  ['acervo', 'Explorar Acervo'],
                  ['estante', `Minha Estante (${salvos.length})`],
                ].map(([id, nome]) => (
                  <button
                    key={id}
                    onClick={() => setAba(id)}
                    aria-current={aba === id}
                    className={`rounded-2xl px-4 py-2.5 text-sm font-extrabold transition ${
                      aba === id
                        ? 'bg-[#2573C1] text-white shadow-[0_3px_0_#1E40AF]'
                        : 'border-2 border-[#E5D3B3] bg-[#FFFBF2] text-[#7C4A1E] hover:border-[#2573C1]'
                    }`}
                  >
                    {nome}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </header>

        {/* Barra de busca e filtros por idade */}
        {aba === 'acervo' && (
          <div className="mb-4 space-y-3">
            <label className="flex items-center gap-3 rounded-2xl border-2 border-[#BAE6FD] bg-white px-4 shadow-sm focus-within:border-[#2573C1]">
              <Search className="h-5 w-5 text-[#2573C1]" />
              <input
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                aria-label="Buscar"
                placeholder="Busque por título, autor, tema ou dor — ex: sono, rimas, inglês..."
                className="w-full min-w-0 bg-transparent py-3.5 text-sm font-semibold text-[#4A2E19] placeholder-[#A88B68] outline-none"
              />
            </label>

            <div className="flex gap-2 overflow-x-auto pb-1">
              {FAIXAS.map((f) => (
                <button
                  key={f}
                  onClick={() => setFaixa(f)}
                  aria-pressed={faixa === f}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-extrabold transition ${
                    faixa === f
                      ? 'bg-[#EA580C] text-white shadow-[0_3px_0_#C2410C]'
                      : 'border-2 border-[#FDE68A] bg-white text-[#7C4A1E] hover:border-[#F59E0B]'
                  }`}
                >
                  {f === 'Todos' ? 'Todos' : `${f} anos`}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Estados de carregamento / erro / lista */}
        {carregando ? (
          <div className="rounded-3xl border-2 border-dashed border-[#FCD34D] bg-white/80 py-14 text-center">
            <p role="status" className="animate-pulse text-base font-extrabold text-[#2573C1]">
              Organizando a prateleira de livros...
            </p>
          </div>
        ) : erro ? (
          <div role="alert" className="rounded-3xl border-2 border-[#FCA5A5] bg-[#FEF2F2] py-12 text-center">
            <p className="mb-4 font-bold text-[#B91C1C]">{erro}</p>
            <button
              onClick={() => setTentativa((t) => t + 1)}
              className="rounded-2xl bg-[#2573C1] px-5 py-3 text-sm font-extrabold text-white shadow-[0_3px_0_#1E40AF]"
            >
              Tentar novamente
            </button>
          </div>
        ) : (
          <>
            <p aria-live="polite" className="my-3 text-sm font-bold text-[#8C6239]">
              {lista.length} {um ? 'livro' : 'livros'} {aba === 'estante' ? 'na estante' : um ? 'encontrado' : 'encontrados'}
            </p>

            {lista.length === 0 && (
              <div className="rounded-3xl border-2 border-dashed border-[#BAE6FD] bg-white/90 px-4 py-12 text-center">
                <p className="mb-4 font-bold text-[#7C4A1E]">
                  {aba === 'estante'
                    ? 'Sua estante está vazia. Toque no coração ou em “Já tenho” em um livro.'
                    : 'Nenhum livro aqui ainda. Tente outra busca ou faixa etária.'}
                </p>
                <button
                  onClick={() => {
                    setAba('acervo')
                    setBusca('')
                    setFaixa('Todos')
                  }}
                  className="rounded-2xl bg-[#2573C1] px-5 py-3 text-sm font-extrabold text-white shadow-[0_3px_0_#1E40AF]"
                >
                  Ver todo o acervo
                </button>
              </div>
            )}

            {/* Grade: 1 coluna (celular) | 2 colunas (tablet) | 4 colunas (computador) */}
            <main className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {lista.map((b) => (
                <article
                  key={b.id}
                  className="group flex flex-col gap-3 rounded-3xl border-2 border-[#E5D3B3] bg-white p-4 shadow-[0_5px_0_#E5D3B3] transition hover:-translate-y-1 hover:border-[#2573C1] hover:shadow-[0_7px_0_#BAE6FD]"
                >
                  {/* Topo: faixa etária + favoritar / já tenho */}
                  <div className="flex items-center justify-between gap-2">
                    <Age faixa={b.faixa} />
                    <Marks id={b.id} estante={estante} toggle={toggle} compacto />
                  </div>

                  {/* Capa do livro */}
                  <button
                    onClick={() => setAberto(b)}
                    className="w-full text-left focus:outline-none"
                    aria-label={`Ver detalhes de ${b.titulo}`}
                  >
                    <CapaLivro capa={b.capa} titulo={b.titulo} />
                  </button>

                  {/* Título e autor */}
                  <div>
                    <h2 className="line-clamp-2 text-base font-extrabold leading-snug text-[#5C3415]">
                      {b.titulo}
                    </h2>
                    <p className="mt-0.5 line-clamp-1 text-xs font-semibold text-[#8C6239]">{b.autor}</p>
                  </div>

                  {/* Temas e dores */}
                  <div className="flex flex-wrap gap-1">
                    {b.temas.slice(0, 3).map((t, i) => (
                      <span
                        key={t}
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${CORES_TEMAS[i % CORES_TEMAS.length]}`}
                      >
                        {t}
                      </span>
                    ))}
                    {b.dores.slice(0, 2).map((d) => (
                      <span
                        key={d}
                        className="rounded-full border border-[#FDBA74] bg-[#FFEDD5] px-2 py-0.5 text-[10px] font-bold text-[#C2410C]"
                      >
                        {d}
                      </span>
                    ))}
                  </div>

                  {/* Botões de ação */}
                  <div className="mt-auto flex gap-2 pt-1">
                    <button
                      onClick={() => setAberto(b)}
                      className="flex-1 rounded-2xl border-2 border-[#2573C1] bg-[#EFF6FF] px-3 py-2 text-xs font-extrabold text-[#1D4ED8] transition hover:bg-[#DBEAFE]"
                    >
                      Ver detalhe
                    </button>
                    <Amazon url={b.url} className="flex-1" />
                  </div>
                </article>
              ))}
            </main>
          </>
        )}

        <footer className="mt-12 text-center text-xs font-semibold text-[#8C6239]">
          Alguns links podem ser de afiliado e gerar comissão, sem custo extra para você.
        </footer>

        {aberto && <Modal livro={aberto} estante={estante} toggle={toggle} fechar={fechar} />}
      </div>
    </div>
  )
}
