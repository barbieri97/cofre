<script setup lang="ts">
import { PASSOS, PERGUNTAS, PROBLEMAS, REPOSITORIO, URL_APK } from '~/data/conteudo'

const { siteUrl, versaoApp } = useRuntimeConfig().public
const titulo = 'Cofre: orçamento anual por categoria no Android'
const descricao = 'Defina o previsto do ano, lance o total de cada mês e acompanhe quanto resta em cada categoria. App para Android, sem cadastro.'

useSeoMeta({
  title: titulo,
  description: descricao,
  ogTitle: titulo,
  ogDescription: descricao,
  ogType: 'website',
  ogLocale: 'pt_BR',
  ogSiteName: 'Cofre',
  ogUrl: siteUrl ? `${siteUrl}/` : undefined,
  ogImage: `${siteUrl}/og.png`,
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageAlt: 'Celular com a tela Orçamento do Cofre',
  twitterCard: 'summary_large_image',
  themeColor: '#FAFAF8',
})
useHead({
  htmlAttrs: { lang: 'pt-BR' },
  link: [
    { rel: 'icon', type: 'image/png', href: '/icone.png' },
    ...(siteUrl ? [{ rel: 'canonical' as const, href: `${siteUrl}/` }] : []),
  ],
  script: [{
    type: 'application/ld+json',
    innerHTML: JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'MobileApplication',
          'name': 'Cofre',
          'description': descricao,
          'applicationCategory': 'FinanceApplication',
          'operatingSystem': 'Android 7.0 ou superior',
          'softwareVersion': versaoApp,
          'downloadUrl': URL_APK,
          'inLanguage': 'pt-BR',
        },
        {
          '@type': 'FAQPage',
          'mainEntity': PERGUNTAS.map(p => ({
            '@type': 'Question',
            'name': p.pergunta,
            'acceptedAnswer': { '@type': 'Answer', 'text': p.resposta },
          })),
        },
      ],
    }),
  }],
})
</script>

<template>
  <div>
    <a class="pular" href="#conteudo">Ir para o conteúdo</a>
    <header class="topo">
      <a class="marca" href="/"><img src="/icone.png" width="32" height="32" alt="">Cofre</a>
      <nav aria-label="Seções">
        <a href="#funcionalidades">Funcionalidades</a>
        <a href="#como-funciona">Como funciona</a>
        <a href="#preco">Preço</a>
        <a href="#perguntas">Perguntas</a>
      </nav>
    </header>

    <main id="conteudo" tabindex="-1">
      <AberturaSecao />

      <section class="bloco" aria-labelledby="t-problema">
        <h2 id="t-problema">A planilha funciona até alguém precisar mantê-la</h2>
        <p class="apoio">Fórmulas quebram, cada ano vira uma nova aba e comparar períodos dá trabalho.</p>
        <table>
          <thead>
            <tr><th scope="col">Tarefa</th><th scope="col">Na planilha</th><th scope="col">No Cofre</th></tr>
          </thead>
          <tbody>
            <tr v-for="p in PROBLEMAS" :key="p.tarefa">
              <th scope="row">{{ p.tarefa }}</th>
              <td data-rotulo="Na planilha" class="antes">{{ p.planilha }}</td>
              <td data-rotulo="No Cofre">{{ p.cofre }}</td>
            </tr>
          </tbody>
        </table>
      </section>

      <RecursosSecao />

      <section id="como-funciona" class="bloco" aria-labelledby="t-como">
        <h2 id="t-como">Como funciona</h2>
        <ol class="passos">
          <li v-for="p in PASSOS" :key="p.titulo">
            <h3>{{ p.titulo }}</h3>
            <p>{{ p.texto }}</p>
          </li>
        </ol>
      </section>

      <section id="preco" class="bloco duas" aria-labelledby="t-preco">
        <h2 id="t-preco">Preço</h2>
        <p class="apoio"><PendenteItem>preço e condições de uso</PendenteItem></p>
      </section>

      <section id="perguntas" class="bloco duas" aria-labelledby="t-perguntas">
        <h2 id="t-perguntas">Perguntas frequentes</h2>
        <div class="perguntas">
          <details v-for="p in PERGUNTAS" :key="p.pergunta">
            <summary>{{ p.pergunta }}</summary>
            <p>{{ p.resposta }}</p>
          </details>
        </div>
      </section>

      <section class="chamada" aria-labelledby="t-chamada">
        <h2 id="t-chamada">Comece pelo orçamento deste ano</h2>
        <a class="botao claro" :href="URL_APK">Baixar APK</a>
        <p>Versão {{ versaoApp }}. Android 7.0 ou superior.</p>
      </section>
    </main>

    <footer class="rodape">
      <a :href="REPOSITORIO">Código no GitHub</a>
      <PendenteItem>contato</PendenteItem>
      <PendenteItem>política de privacidade</PendenteItem>
    </footer>
  </div>
</template>
