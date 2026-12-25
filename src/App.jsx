import { useEffect, useState } from 'react'
import { Check, Heart, Pause, Play, Search, ShoppingBag, X } from 'lucide-react'

// título|autor|faixa|temas|dores|código do link amzn.to
const RAW = `Uma lagarta muito comilona|Eric Carle|0-2|Animais, alimentos, dias da semana, contagem|Introdução à leitura, rotina, curiosidade|2Qe1dYc
The Very Busy Spider (em inglês)|Eric Carle|0-2|Animais da fazenda, persistência, foco|Primeiro contato com o inglês, concentração|3wKcmkt
Dez patinhos de borracha|Eric Carle|0-2|Contagem, números ordinais, oceano|Aprendizado de números, direção e espaço|3s6gdVm
From Head to Toe (em inglês)|Eric Carle|0-2|Partes do corpo, movimentos, imitação|Gasto de energia, coordenação motora, inglês lúdico|3d45Aht
O abraço perfeito|A confirmar|0-2|Afeto, família, segurança, carinho|Acolhimento emocional, fortalecimento do vínculo|3s7fqDB
O melhor beijo do mundo|A confirmar|0-2|Carinho, rotina do sono, amor familiar|Momento pré-sono, segurança afetiva|2Rq71P9
Siga o caminho pela cidade|A confirmar|0-2|Cidade, transportes, coordenação motora|Atenção sustentada, coordenação motora fina|39Y6J8k
Quando eu era pequenino|A confirmar|3-5|Crescimento, memória afetiva, autonomia|Lidar com o crescimento, chegada de irmão|3d4e08M
Não estou com sono|A confirmar|3-5|Hora de dormir, rotina noturna, imaginação|Resistência para dormir, transição para o sono|39XforW
Os três porquinhos|Conto clássico|3-5|Esforço, trabalho, proteção, consequências|Medo, aprender que o esforço vale a pena|3t8VjGD
Chapeuzinho vermelho|Conto clássico|3-5|Obediência, coragem, atenção|Falar com estranhos, lidar com medos|3a0uYmu
O leão e o rato|Esopo|3-5|Gratidão, amizade, empatia|Autoestima, ajudar o próximo|2QdEHyC
Adivinha o quanto eu te amo|Sam McBratney|0-2|Amor incondicional, vínculo|Segurança emocional, hora de dormir|3fW3ZfG
A horta de Tico o ouriço|A confirmar|3-5|Natureza, paciência, alimentação saudável|Seletividade alimentar, aprender a esperar|3uEG6gF
Ter um patinho é útil|Isol|0-2|Humor, criatividade, amizade|Estímulo ao humor, ponto de vista diferente|3mBjiqv
O macaco e a mola|A confirmar|3-5|Humor, animais, rimas, movimento|Estímulo à leitura divertida, atenção e ritmo|31dBDoH
O pato e o sapo|A confirmar|3-5|Animais, convivência, humor, rimas|Primeiras leituras, fluência sonora|3rhiMDD
O galo maluco|A confirmar|3-5|Humor, animais da fazenda, rimas|Leitura leve, consciência fonológica|3tLpKT0
O peru de peruca|A confirmar|3-5|Humor, rimas, imaginação|Despertar o gosto pela leitura pelo riso|3vWktd8
A foca famosa|A confirmar|3-5|Animais, autoestima, rimas, humor|Timidez, confiança, brincadeiras com palavras|3slc40Q
Regina e o mágico|A confirmar|3-5|Magia, imaginação, curiosidade|Estímulo à criatividade|3djLtLt
Você troca?|Eva Furnari|3-5|Rimas, absurdos, humor|Consciência fonológica, ampliação de vocabulário|2OW7MP9
Não confunda|Eva Furnari|3-5|Rimas, trocadilhos, atenção|Diferenciação de sons parecidos, foco|3fb6vOI
Palavras sapecas|A confirmar|3-5|Jogos de palavras, rimas, humor|Alfabetização inicial, gosto pela língua|2PlQKJY
Palavras, muitas palavras|A confirmar|0-2|Vocabulário, cotidiano|Estímulo de fala, ampliação de repertório|31ehC1l
Meu primeiro dicionário: cada palavra uma história|A confirmar|6-8|Vocabulário, significado das palavras|Dificuldade de interpretação, interesse pela escrita|3tXYRLX
Tão diferentes|A confirmar|3-5|Diversidade, empatia, respeito|Lidar com as diferenças, bullying, inclusão|3tRkXQa
Rápido como um gafanhoto|Audrey Wood|0-2|Comparações, animais, qualidades|Autoconhecimento, adjetivos, leitura rítmica|3ckJ8At`

const BOOKS = RAW.split('\n').map((linha, i) => {
  const [titulo, autor, faixa, temas, dores, link] = linha.split('|')
  return { id: i + 1, titulo, autor, faixa, temas: temas.split(', '), dores: dores.split(', '), url: `https://amzn.to/${link}` }
})
const FAIXAS = ['Todos', '0-2', '3-5', '6-8', '9-11', '12-14', '15-17']
const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

const Age = ({ faixa }) => <span className="rounded-full bg-terra px-3 py-1 text-xs font-bold text-white">{faixa} anos</span>

const Amazon = ({ url, className = '' }) => (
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

// Player simulado. Para áudio real, troque por <audio controls src="/audios/1.mp3" />
function Player() {
  const [tocando, setTocando] = useState(false)
  const [tempo, setTempo] = useState(0)
  useEffect(() => {
    if (!tocando) return
    const timer = setInterval(() => setTempo((t) => Math.min(t + 0.25, 30)), 250)
    return () => clearInterval(timer)
  }, [tocando])
  useEffect(() => { if (tempo >= 30) setTocando(false) }, [tempo])
  return (
    <div className="mt-3 flex items-center gap-3">
      <button onClick={() => { if (tempo >= 30) setTempo(0); setTocando(!tocando) }} aria-label={tocando ? 'Pausar' : 'Ouvir'}
        className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-sage text-white">
        {tocando ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
      </button>
      <div className="flex-1">
        <div className="h-2 overflow-hidden rounded-full bg-line">
          <div className="h-full bg-sage" style={{ width: `${(tempo / 30) * 100}%` }} />
        </div>
        <p className="mt-1 text-xs text-mut">0:{String(Math.floor(tempo)).padStart(2, '0')} / 0:30 (demonstração sem som)</p>
      </div>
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
          <Marks id={livro.id} estante={estante} toggle={toggle} />
          <div><h3 className="font-bold">Temas</h3><p>{livro.temas.join(', ')}</p></div>
          <div><h3 className="font-bold">Dores que ajuda a resolver</h3><p>{livro.dores.join(', ')}</p></div>
          <section className="rounded-2xl bg-soft p-4">
            <h3 className="text-lg font-bold">O Olhar da Rafaella</h3>
            <p className="mt-1 italic text-mut">Em breve, o comentário da Rafaella sobre este livro.</p>
            <Player />
          </section>
          <section className="rounded-2xl border border-dashed border-terra p-4">
            <h3 className="text-lg font-bold">Dica de Mediação</h3>
            <p className="my-1 text-sm text-mut">Exemplos provisórios, até a dica própria deste livro:</p>
            <ul className="list-disc space-y-1 pl-5 text-sm">
              <li>Qual parte você mais gostou?</li>
              <li>O que você faria no lugar do personagem?</li>
              <li>Vamos desenhar ou imitar uma cena juntos?</li>
            </ul>
          </section>
        </div>
        <div className="border-t border-line p-4"><Amazon url={livro.url} /></div>
      </div>
    </div>
  )
}

function carregarEstante() {
  try {
    const salvo = JSON.parse(localStorage.getItem('estante'))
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

  useEffect(() => {
    try { localStorage.setItem('estante', JSON.stringify(estante)) } catch { /* ignora */ }
  }, [estante])

  const toggle = (tipo, id) => setEstante((e) => ({ ...e, [tipo]: e[tipo].includes(id) ? e[tipo].filter((x) => x !== id) : [...e[tipo], id] }))
  const [fechar] = useState(() => () => setAberto(null))

  const salvos = BOOKS.filter((b) => estante.fav.includes(b.id) || estante.own.includes(b.id))
  const palavras = norm(busca).split(/\s+/).filter(Boolean)
  const lista = aba === 'estante' ? salvos : BOOKS.filter((b) =>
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

      <footer className="mt-10 text-center text-xs text-mut">Alguns links podem ser de afiliado e gerar comissão, sem custo extra para você.</footer>
      {aberto && <Modal livro={aberto} estante={estante} toggle={toggle} fechar={fechar} />}
    </div>
  )
}
