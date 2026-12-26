<div align="center">

# 🔒 Cofre

**Seu orçamento anual, por categoria, sem planilha.**

[![CI](https://img.shields.io/github/actions/workflow/status/barbieri97/cofre/ci.yml?branch=main&style=flat-square&label=ci)](https://github.com/barbieri97/cofre/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/barbieri97/cofre?style=flat-square&color=10B981)](https://github.com/barbieri97/cofre/releases/latest)
[![Data do release](https://img.shields.io/github/release-date/barbieri97/cofre?style=flat-square&color=F59E0B&label=atualizado)](https://github.com/barbieri97/cofre/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/barbieri97/cofre/total?style=flat-square&color=8B5CF6)](https://github.com/barbieri97/cofre/releases)
[![Android](https://img.shields.io/badge/Android-7.0%2B-3DDC84?style=flat-square&logo=android&logoColor=white)](https://github.com/barbieri97/cofre/releases/latest)

[![Vue](https://img.shields.io/badge/Vue-3-4FC08D?style=flat-square&logo=vuedotjs&logoColor=white)](https://vuejs.org)
[![Ionic](https://img.shields.io/badge/Ionic-8-3880FF?style=flat-square&logo=ionic&logoColor=white)](https://ionicframework.com)
[![Capacitor](https://img.shields.io/badge/Capacitor-8-119EFF?style=flat-square&logo=capacitor&logoColor=white)](https://capacitorjs.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)

[**⬇️ Baixar APK**](https://github.com/barbieri97/cofre/releases/latest)

</div>

---

## A ideia

Você define quanto espera receber e gastar no ano em cada categoria. Uma vez por mês, lança o
total de cada uma. O Cofre mostra quanto já foi, quanto resta e como o ano se compara aos
anteriores.

## O que ele faz

- **Orçamento**: previsto, realizado, restante e situação de cada categoria de receita e despesa.
- **Planejamento**: categorias livres e valor anual editável a qualquer momento.
- **Lançamento mensal**: um campo por categoria.
- **Saldo**: previsto × realizado, mês a mês e acumulado.
- **Comparação**: o ano contra o anterior ou contra a média dos últimos 2, 5 ou 10 anos.
- **Novos anos**: em branco ou copiados de outro, com aumento ou redução percentual separados
  para receitas e despesas.
- **Backup em JSON**: exporte e restaure quando quiser.

## Privacidade

Não há servidor, conta, login ou telemetria. Tudo fica no `localStorage` do próprio aparelho.
O backup em JSON é seu único meio de levar os dados para outro lugar — e a única forma de
recuperá-los se você desinstalar o app.

## Instalação

Baixe o APK do [último release](https://github.com/barbieri97/cofre/releases/latest) e
instale. O Android vai pedir permissão para instalar de fonte desconhecida, já que o app não
está na Play Store.

> [!IMPORTANT]
> Esta versão não lê os dados nem os backups das versões 1.x.

## Desenvolvimento

```bash
npm install
npm run dev          # http://localhost:5173
```

```bash
npx vitest run       # testes unitários
npm run lint         # eslint
npm run build        # typecheck + build de produção
```

Para gerar o APK localmente (requer Java 17 e o Android SDK):

```bash
npm run build && npx cap sync android
cd android && ./gradlew assembleRelease
```

### Como está organizado

| Caminho | O que é |
|---|---|
| `src/domain/` | Regras do orçamento como funções puras |
| `src/composables/useOrcamento.ts` | Estado global e ações |
| `src/services/` | `localStorage` e backup |
| `src/views/` | As quatro abas, Planejar, Categoria e Ajustes |
| `src/components/` | Campos, gráfico, tabela e modal |

Detalhes de arquitetura e as armadilhas que valem conhecer estão em
[`CLAUDE.md`](CLAUDE.md).

### CI e releases

Todo push em `main` roda lint, testes e build. Releases saem de tags: `npm version
<patch|minor|major>` cria o commit e a tag, e o push da tag dispara o workflow que compila o
APK assinado e publica o release.

## Stack

Vue 3 · Ionic 8 · Capacitor 8 · TypeScript · Chart.js · Vite · Vitest

---

<div align="center">
<sub>Feito para quem quer cuidar do orçamento sem virar contador.</sub>
</div>
