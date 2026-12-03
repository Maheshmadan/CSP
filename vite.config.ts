import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base: './' makes every asset URL relative, so the same build works at
// https://<user>.github.io/<repo>/ (GitHub Pages) and at a domain root (Hostinger).
// Routing is hash-based (#/admin), so no server rewrite rules are needed.
export default defineConfig({
  base: './',
  plugins: [react()],
})
