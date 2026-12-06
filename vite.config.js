import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // O site fica em lucicardoso00.github.io/shelfie/, por isso o caminho base é /shelfie/
  base: '/shelfie/',
  plugins: [react()],
})
