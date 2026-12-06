import { useState, useEffect } from 'react'
import BookCard from './BookCard'

const API_URL = 'https://openlibrary.org/search.json'
const COVERS_URL = 'https://covers.openlibrary.org/b/id'
// Nº de livros que vêm em cada pedido à API
const PAGE_SIZE = 15
// Sugestões de pesquisa. A primeira é pesquisada logo que o site abre,
// para a página não aparecer vazia.
const SUGGESTIONS = ['Tolkien', 'Jane Austen', 'José Saramago', 'Agatha Christie', 'Fernando Pessoa']

// A API devolve muita informação. Ficamos só com o que a app usa.
function simplifyBook(doc) {
  return {
    id: doc.key,
    title: doc.title,
    author: doc.author_name?.[0] ?? 'Autor desconhecido',
    year: doc.first_publish_year ?? '—',
    // A API só dá o número da capa. O endereço da imagem constrói-se com ele (M = tamanho médio).
    cover: doc.cover_i ? `${COVERS_URL}/${doc.cover_i}-M.jpg` : null,
  }
}

// Separador "Descobrir": pesquisa na Open Library e lista os resultados.
// Recebe do App: se está escondido, se um livro já está na estante e como adicionar.
function Discover({ hidden, isOnShelf, onAdd }) {
  // O que está escrito na caixa (muda a cada letra)
  const [query, setQuery] = useState('')
  // O pedido à API: o que foi pesquisado e que página queremos.
  // Cada pedido é um objeto novo, por isso o useEffect corre sempre que o pedido muda.
  const [request, setRequest] = useState({ term: SUGGESTIONS[0], page: 1 })
  const [books, setBooks] = useState([])
  // Quantos livros existem no total para esta pesquisa (a API diz-nos)
  const [total, setTotal] = useState(0)
  // 'loading' | 'ok' | 'error' (a primeira pesquisa começa logo ao abrir o site)
  const [status, setStatus] = useState('loading')

  // Corre sempre que há um pedido novo
  useEffect(() => {
    if (request.term === '') return

    const controller = new AbortController()

    async function loadBooks() {
      setStatus('loading')
      // Numa pesquisa nova (página 1) esquecemos os livros da pesquisa anterior
      if (request.page === 1) setBooks([])
      try {
        const url = `${API_URL}?q=${encodeURIComponent(request.term)}&page=${request.page}&limit=${PAGE_SIZE}&fields=key,title,author_name,first_publish_year,cover_i`
        const response = await fetch(url, { signal: controller.signal })
        if (!response.ok) throw new Error(`Erro ${response.status}`)
        const data = await response.json()
        const newBooks = data.docs.map(simplifyBook)
        // Da página 2 em diante juntamos os livros novos aos que já estão no ecrã
        setBooks((current) => [...current, ...newBooks])
        setTotal(data.numFound)
        setStatus('ok')
      } catch (error) {
        // Um pedido cancelado de propósito não é um erro
        if (error.name === 'AbortError') return
        setStatus('error')
      }
    }
    loadBooks()

    // Se chegar outro pedido, cancela o anterior
    return () => controller.abort()
  }, [request])

  function handleSubmit(event) {
    event.preventDefault()
    const term = query.trim()
    if (term === '') return
    setRequest({ term, page: 1 })
  }

  // Clicar numa sugestão escreve-a na caixa e pesquisa logo
  function searchSuggestion(term) {
    setQuery(term)
    setRequest({ term, page: 1 })
  }

  function loadMore() {
    // Se a última página falhou, repete essa. Senão pede a seguinte.
    const nextPage = status === 'error' ? request.page : request.page + 1
    // Marcamos já como "a carregar": o botão fica desativado logo no clique
    // e um segundo clique rápido não consegue pedir outra página.
    setStatus('loading')
    setRequest({ term: request.term, page: nextPage })
  }

  const hasMore = books.length < total

  let loadMoreLabel = 'Ver mais resultados'
  if (status === 'loading') loadMoreLabel = 'A carregar…'
  if (status === 'error') loadMoreLabel = 'Tentar outra vez'

  return (
    <section className="view" hidden={hidden}>
      <h1 className="heading">Descobrir livros</h1>

      <form className="search" onSubmit={handleSubmit}>
        <input
          className="search__input"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Pesquisar por título ou autor…"
          aria-label="Pesquisar livros"
        />
        <button className="button button--primary button--large" type="submit">
          Pesquisar
        </button>
      </form>

      <div>
        <p className="caption">Sugestões</p>
        <div className="chip-row">
          {SUGGESTIONS.map((term) => (
            <button
              key={term}
              className="chip"
              type="button"
              aria-pressed={request.term === term}
              onClick={() => searchSuggestion(term)}
            >
              {term}
            </button>
          ))}
        </div>
      </div>

      {/* Só a primeira página esconde a lista. Nas outras os livros continuam visíveis. */}
      {status === 'loading' && books.length === 0 && <p>A carregar livros…</p>}

      {status === 'error' && books.length === 0 && (
        <p className="plan-status">Não foi possível carregar os livros. Tenta outra vez.</p>
      )}

      {status === 'ok' && books.length === 0 && <p>Nenhum livro encontrado.</p>}

      {books.length > 0 && (
        <>
          <ul className="book-grid">
            {books.map((book) => (
              <li key={book.id}>
                <BookCard {...book}>
                  <div className="book-card__actions">
                    <button
                      className="button button--secondary button--small"
                      type="button"
                      onClick={() => onAdd(book)}
                      disabled={isOnShelf(book.id)}
                    >
                      {isOnShelf(book.id) ? 'Na estante' : 'Adicionar'}
                    </button>
                  </div>
                </BookCard>
              </li>
            ))}
          </ul>

          <div className="load-more">
            <p className="caption">
              A mostrar {books.length} de {total.toLocaleString('pt-PT')} resultados
            </p>
            {status === 'error' && (
              <p className="plan-status">Não foi possível carregar mais livros.</p>
            )}
            {(hasMore || status === 'error') && (
              <button
                className="button button--secondary"
                type="button"
                onClick={loadMore}
                disabled={status === 'loading'}
              >
                {loadMoreLabel}
              </button>
            )}
          </div>
        </>
      )}
    </section>
  )
}

export default Discover