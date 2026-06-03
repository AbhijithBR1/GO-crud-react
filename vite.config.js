import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
// `base` must match the GitHub Pages project path: https://<user>.github.io/GO-crud-react/
export default defineConfig({
  base: '/GO-crud-react/',
  plugins: [react()],
})
