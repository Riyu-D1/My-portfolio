import { defineConfig } from 'astro/config'

export default defineConfig({
  site: 'https://riyanshdiwan.site',
  trailingSlash: 'never',
  build: { format: 'file', inlineStylesheets: 'always' },
  image: { responsiveStyles: false },
  // three.js lives in one lazy chunk that only capable desktops download.
  vite: { build: { assetsInlineLimit: 0, chunkSizeWarningLimit: 700 } },
})
