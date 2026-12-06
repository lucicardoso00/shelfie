import { useState } from 'react'
import Discover from './components/Discover'
import Shelf from './components/Shelf'
import { useLocalStorage } from './hooks/useLocalStorage'

function App() {
  // Que separador está aberto: 'discover' | 'shelf'
  const [view, setView] = useState('discover')
  // A estante vive aqui, no App, porque os dois separadores precisam dela
  const [shelf, setShelf] = useLocalStorage('estante-livros', [])

  function isOnShelf(id) {
    return shelf.some((book) => book.id === id)
  }

    function addBook(book) {
    if (isOnShelf(book.id)) return
    // Lista nova: os livros de antes + o novo, com os valores iniciais
    setShelf((current) => [...current, { ...book, status: 'want', rating: 0, note: '' }])
  }

  function updateBook(id, changes) {
    // Lista nova: o livro com este id recebe as alterações, os outros ficam iguais
    setShelf((current) =>
      current.map((book) => (book.id === id ? { ...book, ...changes } : book))
    )
  }

  function removeBook(id) {
    // Cria uma lista nova sem o livro que tem este id
    setShelf((current) => current.filter((book) => book.id !== id))
  }

  return (
    <div className="page">
      <div className="frame">
        <header className="site-header">
          <span className="logo">Shelfie</span>

          <nav className="segmented" aria-label="Secções">
            <button
              className="segmented__tab"
              type="button"
              aria-pressed={view === 'discover'}
              onClick={() => setView('discover')}
            >
              Descobrir
            </button>
            <button
              className="segmented__tab"
              type="button"
              aria-pressed={view === 'shelf'}
              onClick={() => setView('shelf')}
            >
              A minha estante
            </button>
          </nav>

          <span className="caption site-header__end">
            {shelf.length} {shelf.length === 1 ? 'livro' : 'livros'}
          </span>
        </header>

        <main className="site-main">
          <Discover hidden={view !== 'discover'} isOnShelf={isOnShelf} onAdd={addBook} />
          <Shelf hidden={view !== 'shelf'} books={shelf} onUpdate={updateBook} onRemove={removeBook} />
        </main>
      </div>
    </div>
  )
}

export default App