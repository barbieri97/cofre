import app from '../package.json'

// Defina NUXT_PUBLIC_SITE_URL com o domínio real antes de publicar: canonical,
// Open Graph, sitemap e robots dependem dele.
const siteUrl = (process.env.NUXT_PUBLIC_SITE_URL ?? '').replace(/\/$/, '')

// Mesma lista do templateCompilerOptions do TresJS.
const TAGS_VUE = ['TresCanvas', 'TresCanvasContext', 'TresLeches', 'TresScene', 'TresPortal']

export default defineNuxtConfig({
  modules: ['@nuxt/eslint'],
  css: ['~/assets/principal.css'],
  runtimeConfig: {
    // A versão vem do package.json do app, que é a fonte única.
    public: { siteUrl, versaoApp: app.version },
  },
  compatibilityDate: '2026-12-01',
  nitro: { prerender: { routes: ['/', '/sitemap.xml', '/robots.txt'] } },
  telemetry: false,
  hooks: {
    // Sem isto o Nuxt faz prefetch dos pedaços dinâmicos, e o Three.js seria
    // baixado mesmo por quem nunca abre a cena 3D.
    'build:manifest'(manifesto) {
      for (const recurso of Object.values(manifesto)) recurso.dynamicImports = []
    },
  },
  vue: {
    compilerOptions: {
      isCustomElement: tag => /^Tres[A-Z]/.test(tag) && !TAGS_VUE.includes(tag),
    },
  },
})
