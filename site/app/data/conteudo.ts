export const REPOSITORIO = 'https://github.com/barbieri97/cofre'
export const URL_APK = `${REPOSITORIO}/releases/latest`

/** Posição do celular na cena. Rotações em radianos; a largura do aparelho é 1. */
export interface Pose {
  rx: number
  ry: number
  rz: number
  y: number
  escala: number
}

export interface Recurso {
  id: string
  titulo: string
  texto: string
  tela: string
  alt: string
  pose: Pose
}

export const RECURSOS: Recurso[] = [
  {
    id: 'orcamento',
    titulo: 'Orçamento',
    texto: 'Previsto, realizado e restante de cada categoria, com aviso quando a despesa se aproxima do limite.',
    tela: 'orcamento',
    alt: 'Tela Orçamento: saldo realizado, receitas e despesas com barra de progresso. Uma despesa está em Atenção e outra em Estourou.',
    pose: { rx: 0, ry: 0.2, rz: 0, y: 0, escala: 1 },
  },
  {
    id: 'lancamento',
    titulo: 'Lançamento',
    texto: 'Um campo por categoria, uma vez por mês.',
    tela: 'lancar',
    alt: 'Tela Lançar: campos de valor para cada receita e despesa de setembro de 2026.',
    pose: { rx: 0, ry: -0.2, rz: 0, y: -0.22, escala: 1.16 },
  },
  {
    id: 'saldo',
    titulo: 'Saldo',
    texto: 'Previsto e realizado, mês a mês e acumulado.',
    tela: 'saldo',
    alt: 'Tela Saldo: gráfico de colunas do saldo de cada mês e gráfico de linha do saldo acumulado, com previsto e realizado.',
    pose: { rx: 0, ry: 0.2, rz: 0, y: -0.18, escala: 1.16 },
  },
  {
    id: 'comparacao',
    titulo: 'Comparação',
    texto: 'O ano atual contra o anterior ou a média dos últimos 2, 5 ou 10 anos.',
    tela: 'comparar',
    alt: 'Tela Comparar: tabela com receitas, despesas e saldo de 2025 e 2026 e a variação entre os anos.',
    pose: { rx: 0, ry: -0.2, rz: 0, y: -0.2, escala: 1.16 },
  },
  {
    id: 'novo-ano',
    titulo: 'Novo ano',
    texto: 'Copie um ano e ajuste receitas e despesas por percentual.',
    tela: 'novo-ano',
    alt: 'Tela Novo ano: cópia de 2026 para 2027 com receitas mantidas e despesas aumentadas em 5%.',
    pose: { rx: 0, ry: 0.2, rz: 0, y: 0, escala: 1 },
  },
]

export const PROBLEMAS = [
  {
    tarefa: 'Calcular totais',
    planilha: 'Escrever as fórmulas e corrigi-las quando uma linha muda.',
    cofre: 'Totais, percentuais e situação de cada categoria já vêm calculados.',
  },
  {
    tarefa: 'Começar outro ano',
    planilha: 'Duplicar a aba e refazer os valores.',
    cofre: 'Copiar um ano e aplicar um percentual às receitas e outro às despesas.',
  },
  {
    tarefa: 'Comparar períodos',
    planilha: 'Montar outra aba com os dados de cada ano.',
    cofre: 'Escolher 1, 2, 5 ou 10 anos anteriores.',
  },
]

export const PASSOS = [
  { titulo: 'Planeje o ano', texto: 'Crie suas categorias e informe quanto espera receber e gastar em cada uma.' },
  { titulo: 'Lance o mês', texto: 'Informe o total de cada categoria. Não é preciso registrar cada compra.' },
  { titulo: 'Acompanhe e compare', texto: 'Veja quanto resta no ano e como ele se compara aos anteriores.' },
]

export const PERGUNTAS = [
  {
    pergunta: 'Preciso conectar minha conta bancária?',
    resposta: 'Não. O Cofre não se conecta a bancos. Você informa o total de cada categoria.',
  },
  {
    pergunta: 'Onde ficam os dados?',
    resposta: 'No armazenamento do app, no seu aparelho. O Cofre não tem servidor próprio nem cadastro. Conforme a configuração do Android, o sistema pode incluir os dados do app no backup da sua conta Google.',
  },
  {
    pergunta: 'Como faço uma cópia dos dados?',
    resposta: 'Em Ajustes, exporte um arquivo de backup em JSON e guarde-o onde preferir. O mesmo arquivo restaura os dados em outro aparelho.',
  },
  {
    pergunta: 'O app está na Play Store?',
    resposta: 'Não. A instalação é feita pelo arquivo APK publicado no GitHub. O Android pede permissão para instalar de fonte desconhecida.',
  },
  {
    pergunta: 'Funciona no iPhone?',
    resposta: 'Não há versão publicada para iPhone. O Cofre é distribuído para Android 7.0 ou superior.',
  },
  {
    pergunta: 'A versão 2 lê os dados da versão 1?',
    resposta: 'Não. Dados e backups das versões 1.x não são compatíveis com a versão atual.',
  },
]
