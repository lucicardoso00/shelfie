# Shelfie


Site: https://lucicardoso00.github.io/shelfie/

## O que faz

- Pesquisa livros na Open Library (API pública), 15 de cada vez, com "Ver mais resultados"
- Guarda livros numa estante, com estado de leitura, nota e comentário
- Edita e apaga (com confirmação), filtra por estado e ordena por data, título ou nota
- A estante fica guardada no browser (localStorage)

## Tecnologias

React, Vite e a API da Open Library.

## Como correr

```bash
npm install
npm run dev
```

## Publicação

O site é publicado no GitHub Pages com GitHub Actions (`.github/workflows/deploy.yml`).
No `vite.config.js`, o `base` é `/shelfie/`, igual ao nome do repositório.


