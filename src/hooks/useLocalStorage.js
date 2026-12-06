import { useState, useEffect } from 'react'

// Funciona como o useState, mas o valor fica guardado no localStorage do browser,
// por isso continua lá depois de recarregar a página ou fechar o browser.
// Uso: const [shelf, setShelf] = useLocalStorage('estante-livros', [])
export function useLocalStorage(key, initialValue) {
  // Passamos uma função ao useState: só corre na primeira vez,
  // para não ler o localStorage a cada atualização do ecrã.
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key)
      return saved !== null ? JSON.parse(saved) : initialValue
    } catch {
      // Dados estragados ou localStorage bloqueado: começa com o valor inicial
      return initialValue
    }
  })

  // Sempre que o valor muda, guarda-o no browser
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Sem espaço ou modo privado: a app continua a funcionar, só não guarda
    }
  }, [key, value])

  return [value, setValue]
}