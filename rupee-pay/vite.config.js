import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// https://vite.dev/config/
// `--mode file` inlines everything into one HTML file that opens by double-click.
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), ...(mode === 'file' ? [viteSingleFile()] : [])],
  build: mode === 'file' ? { outDir: 'standalone' } : {},
}))
