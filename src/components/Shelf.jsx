import { useState } from 'react'
import ShelfItem from './ShelfItem'
import { STATUSES } from '../constants'

// Os filtros são "Todos" + os três estados de leitura
const FILTERS = [{ value: 'all', label: 'Todos' }, ...STATUSES]

const SORTS = [
  { value: 'recent', label: 'Mais recentes' },
  { value: 'title', label: 'Título (A–Z)' },
  { value: 'rating', label: 'Nota (maior primeiro)' },
]

// Devolve uma cópia da lista, ordenada.
// Copiamos primeiro porque o sort() muda a lista onde é chamado,
// e esta lista pode ser o estado do App, que nunca se deve mudar diretamente.
function sortBooks(books, sortBy) {
  const copy = [...books]
  if (sortBy === 'title') return copy.sort((a, b) => a.title.localeCompare(b.title, 'pt-PT'))
  if (sortBy === 'rating') return copy.sort((a, b) => b.rating - a.rating)
  // 'recent': os livros novos ficam no fim da lista, por isso invertemos
  return copy.reverse()
}

// Separador "A minha estante": os livros que o utilizador guardou.
// Recebe do App a lista de livros e as funções para editar e apagar.
function Shelf({ hidden, books, onUpdate, onRemove }) {
  // Que filtro está ativo: 'all' ou um dos estados
  const [filter, setFilter] = useState('all')
  // Como estão ordenados os livros: 'recent' | 'title' | 'rating'
  const [sortBy, setSortBy] = useState('recent')

  // Estes valores calculam-se a partir da lista, por isso não precisam de estado próprio.
  // Quando a lista muda, o ecrã volta a calcular tudo.
  const filteredBooks = filter === 'all' ? books : books.filter((book) => book.status === filter)
  const visibleBooks = sortBooks(filteredBooks, sortBy)
  const readCount = books.filter((book) => book.status === 'read').length
  const ratedBooks = books.filter((book) => book.rating > 0)

  // Média das notas: soma todas e divide pelo número de livros com nota
  let averageRating = '—'
  if (ratedBooks.length > 0) {
    const total = ratedBooks.reduce((sum, book) => sum + book.rating, 0)
    averageRating = (total / ratedBooks.length).toLocaleString('pt-PT', {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    })
  }

  // Quantos livros há em cada filtro (para mostrar nos botões)
  function countFor(value) {
    return value === 'all' ? books.length : books.filter((book) => book.status === value).length
  }

  return (
    <section className="view" hidden={hidden}>
      <h1 className="heading">A minha estante</h1>

      {books.length === 0 ? (
        <div className="empty-state">
          <p className="empty-state__title">A tua estante está vazia</p>
          <p className="empty-state__hint">Pesquisa em "Descobrir" e adiciona livros.</p>
        </div>
      ) : (
        <>
          <div className="stat-grid">
            <div className="stat">
              <span className="caption">Guardados</span>
              <span className="stat__value">{books.length}</span>
            </div>
            <div className="stat">
              <span className="caption">Lidos</span>
              <span className="stat__value">{readCount}</span>
            </div>
            <div className="stat">
              <span className="caption">Nota média</span>
              <span className="stat__value">{averageRating}</span>
            </div>
          </div>

          <div className="shelf-toolbar">
            <div className="chip-row">
              {FILTERS.map((item) => (
                <button
                  key={item.value}
                  className="chip"
                  type="button"
                  aria-pressed={filter === item.value}
                  onClick={() => setFilter(item.value)}
                >
                  {item.label} ({countFor(item.value)})
                </button>
              ))}
            </div>

            <label className="field shelf-toolbar__sort">
              <span className="field__label">Ordenar por</span>
              <select
                className="field__control"
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
              >
                {SORTS.map((sort) => (
                  <option key={sort.value} value={sort.value}>
                    {sort.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {visibleBooks.length === 0 ? (
            <p>Não tens livros neste estado.</p>
          ) : (
            <ul className="book-grid">
              {visibleBooks.map((book) => (
                <li key={book.id}>
                  <ShelfItem book={book} onUpdate={onUpdate} onRemove={onRemove} />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  )
}

export default Shelf