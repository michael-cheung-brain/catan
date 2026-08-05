import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages serves project sites from /<repo>/, other hosts from root — so base
  // comes from the build env rather than being hardcoded to one host.
  base: process.env.VITE_BASE ?? '/',
  plugins: [vue()],
  server: {
    port: 4000,
  },
})
