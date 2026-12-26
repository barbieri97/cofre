# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Comandos

```bash
npm run dev                      # Vite dev server (http://localhost:5173)
npm run build                    # vue-tsc + vite build → dist/
npm run lint                     # eslint . (android/, ios/, dist/ ignorados)
npx vue-tsc --noEmit             # typecheck isolado, sem gerar build

npm run test:unit                # vitest em modo WATCH — trava o terminal
npx vitest run                   # execução única (use este em automação)
npx vitest run tests/unit/comparativo.spec.ts   # um arquivo
npx vitest run -t "copiarAno"                   # por nome de teste
```

Android (requer Java 17 + Android SDK):

```bash
npm run build && npx cap sync android
cd android && ./gradlew assembleRelease
```

## Release

`npm version <patch|minor|major>` gera o commit com o número da versão e a tag `v<versão>`.
O push da tag dispara `.github/workflows/build-release.yml`, que compila o APK assinado e
publica um GitHub Release. Assinatura vem de secrets (`KEYSTORE_BASE64`, `KEYSTORE_PASSWORD`,
`KEY_ALIAS`, `KEY_PASSWORD`).

O `package.json` é a fonte única da versão: `android/app/build.gradle` deriva dela tanto o
`versionName` quanto o `versionCode` (`major*10000 + minor*100 + patch`), e o Vite injeta
`__APP_VERSION__` para a tela de Configurações. Nunca escreva a versão à mão em outro lugar.

Há dois workflows, com gatilhos distintos:

| Workflow | Dispara em | Faz |
|---|---|---|
| `ci.yml` | push em `main` | `npm run lint`, `npx vitest run`, `npm run build` |
| `build-release.yml` | tags `v*` | compila o APK assinado e publica o Release |

O build de release **não** roda lint nem testes — quem cobre isso é o `ci.yml` em `main`.
Ao taguear a partir de um commit já verde em `main`, o código já passou pela verificação.

## Arquitetura

App Vue 3 + Ionic empacotado com Capacitor. Sem servidor: tudo em `localStorage`.

O app reproduz uma planilha de orçamento anual: cada ano tem categorias de receita e despesa,
com um valor previsto para o ano e o realizado de cada mês. **Não existem transações
individuais**, só o total de cada categoria no mês.

```ts
Categoria     { id, nome, tipo: 'receita' | 'despesa' }     // única por (nome, tipo), vale em todos os anos
Linha         { categoriaId, previsto, realizado: (number | null)[12] }
AnoOrcamento  { ano, linhas: Linha[] }                      // a ordem das linhas é a da tela
Dados         { versao: 1, alerta, categorias, anos }
```

- **Todo valor é inteiro em centavos.** Só `src/types/index.ts` converte de/para texto. Médias e
  previsto/mês podem ser fracionários; arredonde apenas ao exibir.
- `null` = não preenchido; `0` = zero lançado. A diferença importa no saldo (abaixo).
- Categoria é identificada pelo id entre anos: é isso que torna os anos comparáveis. Renomear
  vale para todos; remover vale só para o ano. Categoria que não está em ano nenhum é apagada.

### Três camadas

1. **`src/services/`** — `storageService.ts` (localStorage, validação, formato do backup) e
   `backupService.ts` (entrega do arquivo). Sem cálculo.
2. **`src/domain/*.ts`** — funções **puras**; é onde lógica nova deve entrar. `orcamento.ts`
   (totais e status), `saldo.ts`, `comparativo.ts`, `planejamento.ts` (criar/copiar ano e editar;
   devolve dados novos, nunca altera os recebidos).
3. **`src/composables/useOrcamento.ts`** — singleton em escopo de módulo com os dados, o ano e o
   mês selecionados. Toda ação passa por `aplicar()`, que grava na hora. Lê o `localStorage` uma
   única vez, no import: prefira testar em `src/domain/`.

### Regras que vêm da planilha

- Status de despesa: Sem limite previsto · OK · Atenção (≥ `alerta`) · Limite atingido · Estourou.
  De receita: Em andamento · Meta atingida.
- Saldo realizado de um mês existe se **algum campo** foi preenchido, mesmo com zero.
- A média mensal divide pelos meses com **receita + despesa > 0** — critério diferente do saldo,
  e é assim mesmo na planilha.
- Comparar com N anos = ano selecionado × (Σ totais ÷ Σ meses com lançamento) dos N anos
  imediatamente anteriores. Só habilita se todos os N tiverem lançamentos.
- Desvio deliberado: a variação % divide pelo **módulo** da base, para que melhorar um saldo
  negativo não apareça como queda.

### Persistência

Chave única `cofre_dados`. `validarDados()` confere a estrutura inteira ao carregar e ao
restaurar um backup. Conteúdo ilegível é copiado para `cofre_dados_ilegivel` e avisado, para a
próxima gravação não o destruir. Dados e backups da versão 1.x não são lidos. Ao mudar o formato,
suba `versao` e converta a anterior em `validarDados`.

No Android o WebView não baixa links `blob:`; o backup é gravado no cache e aberto na folha de
compartilhamento (`@capacitor/filesystem` + `@capacitor/share`).

### Navegação

Quatro abas (`src/views/TabsPage.vue`): Orçamento · Lançar · Saldo · Comparar. O ano é global e se
troca no `CabecalhoAno.vue`. Planejar e o detalhe da categoria são subpáginas de Orçamento;
Ajustes abre pela engrenagem. O `NovoAnoModal` tem uma só instância, em `TabsPage`.

### Convenções

- Código, comentários e UI em **português**. Mensagens de commit em português sem acentos.
- Tema claro e escuro conforme o sistema. Cor, fonte e raio vêm de `var(--cofre-*)`, em
  `src/theme/variables.css`. Os gráficos leem os mesmos tokens via `getComputedStyle`.
- Azul (`--cofre-accent`) é ação, seleção e "este ano/realizado"; cinza (`--cofre-reference`) é
  previsto e anos anteriores. Verde, âmbar e vermelho são só situação, sempre com texto junto.
- Sem fontes ou recursos remotos: o app funciona offline.
- `CampoValor.vue` é o campo de dinheiro; `ion-segment` usa `mode="ios"`.
- Mantenha os ids estáveis (`#btn-planejar`, `#input-ano`…) ao mexer no markup.
- `tests/e2e/` ainda é o boilerplate do starter Ionic e não roda no CI.
- Nunca coloque dados financeiros reais no repositório; os testes usam `tests/unit/fabrica.ts`.
