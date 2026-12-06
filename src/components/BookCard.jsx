import { useState } from 'react'

// Mostra um livro, a capa, título, autor e ano.
// Os dados chegam por props. O que for escrito entre as tags
function BookCard({ title, author, year, cover, children }) {
  // Fica true se a imagem da capa não conseguir carregar
  const [imageFailed, setImageFailed] = useState(false)
  const showImage = cover && !imageFailed

  return (
    <article className="book-card">
      <div className="book-card__cover">
        {showImage ? (
          <img
            src={cover}
            alt={`Capa de ${title}`}
            loading="lazy"
            onError={() => setImageFailed(true)}
          />
        ) : (
          // Mostra a primeira letra do título do livroo
          <span className="book-card__placeholder" aria-hidden="true">
            {title.charAt(0)}
          </span>
        )}
      </div>

      <div className="book-card__body">
        <h2 className="book-card__title">{title}</h2>
        <p className="book-card__meta">{author} · {year}</p>
        {children}
      </div>
    </article>
  )
}

export default BookCard