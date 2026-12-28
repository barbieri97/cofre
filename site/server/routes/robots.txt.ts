export default defineEventHandler((event) => {
  const url = useRuntimeConfig(event).public.siteUrl || 'http://localhost:3000'
  setHeader(event, 'content-type', 'text/plain; charset=utf-8')
  return `User-agent: *\nAllow: /\n\nSitemap: ${url}/sitemap.xml\n`
})
