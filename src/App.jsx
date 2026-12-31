import { useEffect, useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import { BookOpen, Check, Heart, LogOut, Search, ShoppingBag, Sparkles, Star, X } from 'lucide-react'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY
const supabase = SUPABASE_URL && SUPABASE_KEY ? createClient(SUPABASE_URL, SUPABASE_KEY) : null

// Aceita coluna do tipo lista (text[]) ou texto separado por vírgulas/ponto e vírgula
const paraLista = (v) =>
  (Array.isArray(v) ? v : String(v ?? '').split(/[,;]/)).map((x) => String(x).trim()).filter(Boolean)

// "3-5 anos", "3 a 5" ou "3–5" viram "3-5", para o filtro funcionar
const paraFaixa = (v) => String(v ?? '').trim()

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

const FAIXAS = ['Todos', 'Bebês', '0-4 anos', '3-7 anos', 'Capítulos', 'Alfabetização']
const norm = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

const CORES_TEMAS = [
  'bg-[#E0F2FE] text-[#1D4ED8] border-[#BAE6FD]',
  'bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]',
  'bg-[#DCFCE7] text-[#15803D] border-[#BBF7D0]',
  'bg-[#F3E8FF] text-[#7E22CE] border-[#E9D5FF]',
  'bg-[#FCE7F3] text-[#BE185D] border-[#FBCFE8]',
]

const Age = ({ faixa }) =>
  faixa && (
    <span className="inline-flex items-center gap-1 rounded-full bg-[#F59E0B] px-3 py-1 text-xs font-extrabold text-white shadow-sm">
      <Sparkles className="h-3 w-3" /> {faixa}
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

const Nota = ({ resumo }) =>
  resumo && (
    <p className="flex items-center gap-1 text-xs font-extrabold text-[#B45309]">
      <Star className="h-3.5 w-3.5 text-[#F59E0B]" fill="currentColor" />
      {Number(resumo.media).toFixed(1).replace('.', ',')} · {resumo.total} avaliações
    </p>
  )

function Avaliacoes({ livroId, resumo, aoSalvar }) {
  const [estrelas, setEstrelas] = useState(0)
  const [comentario, setComentario] = useState('')
  const [comentarios, setComentarios] = useState([])
  const [aviso, setAviso] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [pronto, setPronto] = useState(false)

  useEffect(() => {
    let ativo = true
    async function carregar() {
      const [minha, outros] = await Promise.all([
        supabase.from('avaliacoes').select('estrelas, comentario').eq('livro_id', livroId).maybeSingle(),
        supabase.rpc('comentarios_do_livro', { p_livro: livroId }),
      ])
      if (!ativo || minha.error) return
      if (minha.data) {
        setEstrelas(minha.data.estrelas)
        setComentario(minha.data.comentario || '')
      }
      setComentarios(outros.data || [])
      setPronto(true)
    }
    carregar()
    return () => {
      ativo = false
    }
  }, [livroId])

  const enviar = async (e) => {
    e.preventDefault()
    if (!estrelas) return setAviso('Escolha de 1 a 5 estrelas.')
    setEnviando(true)
    setAviso('')
    const texto = comentario.trim()
    const { error } = await supabase
      .from('avaliacoes')
      .upsert({ livro_id: livroId, estrelas, comentario: texto || null }, { onConflict: 'livro_id,user_id' })
    setEnviando(false)
    if (error) return setAviso('Não foi possível enviar. Tente novamente.')
    setAviso(texto ? 'Obrigado! Seu comentário aparece depois de aprovado.' : 'Obrigado pela avaliação!')
    aoSalvar()
  }

  // Se a tabela ainda não existir, a seção fica escondida
  if (!pronto) return null

  return (
    <section className="space-y-3 rounded-2xl border-2 border-[#FDE68A] bg-white p-4">
      <h3 className="text-lg font-extrabold text-[#5C3415]">Avaliação dos leitores</h3>
      <Nota resumo={resumo} />

      <form onSubmit={enviar} className="space-y-2">
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setEstrelas(n)}
              aria-label={`${n} de 5 estrelas`}
              aria-pressed={estrelas === n}
              className="p-1 text-[#F59E0B]"
            >
              <Star className="h-7 w-7" fill={n <= estrelas ? 'currentColor' : 'none'} />
            </button>
          ))}
        </div>
        <textarea
          value={comentario}
          onChange={(e) => setComentario(e.target.value)}
          maxLength={300}
          rows={3}
          aria-label="Comentário"
          placeholder="Comentário opcional. Não cite o nome da criança."
          className="w-full rounded-xl border-2 border-[#E5D3B3] bg-[#FFFBF2] p-2.5 text-sm"
        />
        <button
          disabled={enviando}
          className="rounded-2xl bg-[#2573C1] px-4 py-2 text-xs font-extrabold text-white disabled:opacity-60"
        >
          {enviando ? 'Enviando...' : 'Enviar avaliação'}
        </button>
        {aviso && <p role="status" className="text-xs font-bold text-[#8C6239]">{aviso}</p>}
      </form>

      {comentarios.map((c, i) => (
        <div key={i} className="border-t border-[#FDE68A] pt-2 text-sm">
          <p className="font-extrabold">
            {c.nome} <span className="text-[#F59E0B]">{'★'.repeat(c.estrelas)}</span>
          </p>
          <p>{c.comentario}</p>
        </div>
      ))}
    </section>
  )
}

function Modal({ livro, estante, toggle, fechar, resumo, aoAvaliar }) {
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

          <Avaliacoes key={livro.id} livroId={livro.id} resumo={resumo} aoSalvar={aoAvaliar} />
        </div>

        <div className="border-t-2 border-[#FDE68A] bg-white p-4 sm:rounded-b-3xl">
          <Amazon url={livro.url} className="w-full py-3 text-sm" />
        </div>
      </div>
    </div>
  )
}

function TelaLogin({ entrarComGoogle, erroAuth }) {
  const [logoErro, setLogoErro] = useState(false)

  return (
    <div
      className="flex min-h-screen items-center justify-center bg-[#FFFBF2] px-4 py-10 text-[#4A2E19]"
      style={{
        backgroundImage:
          'radial-gradient(#FDE68A 1.5px, transparent 1.5px), radial-gradient(#BAE6FD 1.5px, transparent 1.5px)',
        backgroundSize: '36px 36px',
        backgroundPosition: '0 0, 18px 18px',
      }}
    >
      <div className="w-full max-w-md rounded-3xl border-4 border-[#FDE68A] bg-white p-8 text-center shadow-[0_8px_0_#F3D08E]">
        <div className="mx-auto mb-4 flex h-24 w-24 items-center justify-center overflow-hidden rounded-3xl border-2 border-[#BAE6FD] bg-[#E0F2FE] shadow-sm">
          {!logoErro ? (
            <img
              src="/logo.png"
              alt="Logo Contando Historinhas"
              onError={() => setLogoErro(true)}
              className="h-full w-full object-contain p-1"
            />
          ) : (
            <BookOpen className="h-10 w-10 text-[#2573C1]" />
          )}
        </div>
        <h1 className="text-3xl font-black tracking-tight text-[#2573C1]">Contando Historinhas</h1>
        <p className="mt-1 text-sm font-bold text-[#EA580C]">Curadoria de literatura infantil por Rafaella Gois</p>
        <p className="mt-4 text-sm font-medium text-[#8C6239]">
          Entre com sua conta do Google para acessar o catálogo completo de livros, filtros por idade e montar a sua estante pessoal.
        </p>

        {erroAuth && (
          <p className="mt-4 rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] p-2.5 text-xs font-bold text-[#B91C1C]">
            {erroAuth}
          </p>
        )}

        <button
          onClick={entrarComGoogle}
          className="mt-6 flex w-full items-center justify-center gap-3 rounded-2xl border-2 border-[#E5D3B3] bg-white px-5 py-3.5 text-sm font-extrabold text-[#4A2E19] shadow-[0_4px_0_#E5D3B3] transition hover:border-[#2573C1] hover:bg-[#EFF6FF] active:translate-y-[2px] active:shadow-none"
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          Entrar com o Google
        </button>

        <p className="mt-5 text-xs text-[#9A7B56]">
          Ao entrar, você concorda com a nossa{' '}
          <a href="/privacidade.html" className="font-bold text-[#2573C1] underline">
            Política de Privacidade
          </a>
          .
        </p>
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
  const [session, setSession] = useState(null)
  const [verificandoAuth, setVerificandoAuth] = useState(true)
  const [erroAuth, setErroAuth] = useState('')
  const [logoHeaderErro, setLogoHeaderErro] = useState(false)

  const [aba, setAba] = useState('acervo')
  const [busca, setBusca] = useState('')
  const [faixa, setFaixa] = useState('Todos')
  const [aberto, setAberto] = useState(null)
  const [estante, setEstante] = useState(carregarEstante)
  const [livros, setLivros] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [tentativa, setTentativa] = useState(0)
  const [resumos, setResumos] = useState({})

  const carregarResumos = async () => {
    const { data } = await supabase.rpc('resumo_avaliacoes')
    if (data) setResumos(Object.fromEntries(data.map((r) => [r.livro_id, r])))
  }

  useEffect(() => {
    if (session) carregarResumos()
  }, [session])

  useEffect(() => {
    if (!supabase) {
      setVerificandoAuth(false)
      return
    }
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setVerificandoAuth(false)
    })
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })
    return () => subscription.unsubscribe()
  }, [])

  const entrarComGoogle = async () => {
    setErroAuth('')
    if (!supabase) {
      setErroAuth('Supabase não configurado.')
      return
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    })
    if (error) setErroAuth('Não foi possível iniciar o login com o Google. Tente novamente.')
  }

  const sair = async () => {
    if (supabase) await supabase.auth.signOut()
  }

  useEffect(() => {
    if (!session) return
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
  }, [session, tentativa])

  useEffect(() => {
    try {
      localStorage.setItem('estante-v2', JSON.stringify(estante))
    } catch {
      /* ignora */
    }
  }, [estante])

  if (verificandoAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FFFBF2] text-[#2573C1]">
        <p className="animate-pulse text-base font-extrabold">Carregando...</p>
      </div>
    )
  }

  if (!session) {
    return <TelaLogin entrarComGoogle={entrarComGoogle} erroAuth={erroAuth} />
  }

  const toggle = (tipo, id) =>
    setEstante((e) => ({
      ...e,
      [tipo]: e[tipo].includes(id) ? e[tipo].filter((x) => x !== id) : [...e[tipo], id],
    }))
  const fechar = () => setAberto(null)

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
        <header className="pb-4 pt-8">
          <div className="rounded-3xl border-4 border-[#FDE68A] bg-white/95 p-6 shadow-[0_6px_0_#F3D08E]">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                {!logoHeaderErro && (
                  <img
                    src="/logo.png"
                    alt="Logo Contando Historinhas"
                    onError={() => setLogoHeaderErro(true)}
                    className="h-12 w-12 rounded-2xl border-2 border-[#BAE6FD] bg-[#E0F2FE] object-contain p-0.5"
                  />
                )}
                <div>
                  <h1 className="text-3xl font-black tracking-tight text-[#2573C1] sm:text-4xl">
                    Contando Historinhas
                  </h1>
                  <p className="mt-1 text-sm font-semibold text-[#8C6239]">
                    Curadoria de literatura infantil por Rafaella Gois
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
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
                <button
                  onClick={sair}
                  title={`Sair (${session.user?.email || ''})`}
                  className="flex items-center gap-1.5 rounded-2xl border-2 border-[#E5D3B3] bg-white px-3 py-2.5 text-xs font-extrabold text-[#8C6239] transition hover:border-[#EA580C] hover:text-[#EA580C]"
                >
                  <LogOut className="h-4 w-4" /> Sair
                </button>
              </div>
            </div>
          </div>
        </header>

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
                  {f}
                </button>
              ))}
            </div>
          </div>
        )}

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

            <main className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {lista.map((b) => (
                <article
                  key={b.id}
                  className="group flex flex-col gap-3 rounded-3xl border-2 border-[#E5D3B3] bg-white p-4 shadow-[0_5px_0_#E5D3B3] transition hover:-translate-y-1 hover:border-[#2573C1] hover:shadow-[0_7px_0_#BAE6FD]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Age faixa={b.faixa} />
                    <Marks id={b.id} estante={estante} toggle={toggle} compacto />
                  </div>

                  <button
                    onClick={() => setAberto(b)}
                    className="w-full text-left focus:outline-none"
                    aria-label={`Ver detalhes de ${b.titulo}`}
                  >
                    <CapaLivro capa={b.capa} titulo={b.titulo} />
                  </button>

                  <div>
                    <h2 className="line-clamp-2 text-base font-extrabold leading-snug text-[#5C3415]">
                      {b.titulo}
                    </h2>
                    <p className="mt-0.5 line-clamp-1 text-xs font-semibold text-[#8C6239]">{b.autor}</p>
                    <Nota resumo={resumos[b.id]} />
                  </div>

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
          Comprando pelos nossos links, você apoia o Contando Historinhas e nos ajuda a trazer novas indicações. Ganhamos uma comissão, sem custo extra para você.
        </footer>

        {aberto && (
          <Modal
            livro={aberto}
            estante={estante}
            toggle={toggle}
            fechar={fechar}
            resumo={resumos[aberto.id]}
            aoAvaliar={carregarResumos}
          />
        )}
      </div>
    </div>
  )
}
