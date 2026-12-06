import { useState } from 'react'
import BookCard from './BookCard'
import { STATUSES } from '../constants'

const STARS = [1, 2, 3, 4, 5]

// Um livro na estante. Tem dois modos:
//  - leitura: mostra o estado, a nota e o comentário
//  - edição: mostra um formulário para os mudar
function ShelfItem({ book, onUpdate, onRemove }) {
  const [isEditing, setIsEditing] = useState(false)
  // Fica true depois de carregar em "Apagar", à espera de confirmação
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)
  // O rascunho guarda o que está a ser escrito. Só vai para a estante em "Guardar".
  const [draft, setDraft] = useState({ status: book.status, rating: book.rating, note: book.note })

  const statusLabel = STATUSES.find((status) => status.value === book.status).label

  function startEditing() {
    // Começa sempre com os valores atuais do livro
    setDraft({ status: book.status, rating: book.rating, note: book.note })
    setIsEditing(true)
  }

  // Muda um campo do rascunho e mantém os outros: updateDraft('note', 'Adorei')
  function updateDraft(field, value) {
    setDraft((current) => ({ ...current, [field]: value }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    onUpdate(book.id, draft)
    setIsEditing(false)
  }

  return (
    <BookCard title={book.title} author={book.author} year={book.year} cover={book.cover}>
      {isEditing ? (
        <form className="book-card__details" onSubmit={handleSubmit}>
          <label className="field">
            <span className="field__label">Estado</span>
            <select
              className="field__control"
              value={draft.status}
              onChange={(event) => updateDraft('status', event.target.value)}
            >
              {STATUSES.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
          </label>

          <div className="field">
            <span className="field__label">Nota</span>
            <div className="rating">
              {STARS.map((star) => (
                <button
                  key={star}
                  className="rating__star"
                  type="button"
                  aria-label={`${star} ${star === 1 ? 'estrela' : 'estrelas'}`}
                  aria-pressed={star <= draft.rating}
                  // Clicar na estrela que já está escolhida tira a nota
                  onClick={() => updateDraft('rating', draft.rating === star ? 0 : star)}
                >
                  ★
                </button>
              ))}
            </div>
          </div>

          <label className="field">
            <span className="field__label">Comentário</span>
            <textarea
              className="field__control"
              rows={3}
              maxLength={200}
              value={draft.note}
              onChange={(event) => updateDraft('note', event.target.value)}
            />
          </label>

          <div className="book-card__actions">
            <button className="button button--primary button--small" type="submit">
              Guardar
            </button>
            <button
              className="button button--ghost button--small"
              type="button"
              onClick={() => setIsEditing(false)}
            >
              Cancelar
            </button>
          </div>
        </form>
      ) : (
        <div className="book-card__details">
          <span className={`status status--${book.status}`}>{statusLabel}</span>
          <p className="stars" aria-label={`Nota: ${book.rating} em 5`}>
            {'★'.repeat(book.rating)}
            {'☆'.repeat(5 - book.rating)}
          </p>
          {book.note && <p className="book-card__note">{book.note}</p>}

          {isConfirmingDelete ? (
            <div className="book-card__actions">
              <p className="book-card__confirm">Apagar este livro da estante?</p>
              <button
                className="button button--secondary button--danger button--small"
                type="button"
                onClick={() => onRemove(book.id)}
              >
                Sim, apagar
              </button>
              <button
                className="button button--ghost button--small"
                type="button"
                onClick={() => setIsConfirmingDelete(false)}
              >
                Cancelar
              </button>
            </div>
          ) : (
            <div className="book-card__actions">
              <button
                className="button button--secondary button--small"
                type="button"
                onClick={startEditing}
              >
                Editar
              </button>
              <button
                className="button button--ghost button--danger button--small"
                type="button"
                onClick={() => setIsConfirmingDelete(true)}
              >
                Apagar
              </button>
            </div>
          )}
        </div>
      )}
    </BookCard>
  )
}

export default ShelfItem