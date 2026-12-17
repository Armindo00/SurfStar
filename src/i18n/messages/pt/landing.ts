export const landing = {
  launchBanner: {
    percentLabel: '−{{percent}}%',
    title: 'Desconto de lançamento',
    body: 'primeiro ano nos planos Coach',
    cta: 'Escolher plano',
  },
  nav: {
    whatsNew: 'Novidades',
    features: 'Funcionalidades',
    pricing: 'Preços',
    faq: 'FAQ',
    coachSignIn: 'Entrada treinador',
    athleteSignIn: 'Entrada atleta',
    createCoachAccount: 'Criar conta de treinador',
    createAthleteAccount: 'Criar conta de atleta',
    contactUs: 'Contacta-nos',
    mobileNavLabel: 'Navegação móvel',
    sectionsLabel: 'Secções',
  },
  hero: {
    eyebrow: 'Surfa · Evolui · Vence',
    titlePrefix: 'Estatísticas de surf para',
    titleAccent: 'treinadores exigentes',
    leadDesktop: 'Regista cada onda, vê estatísticas em direto na praia e acompanha a evolução mensal e totais da época para toda a equipa.',
    leadMobile: 'Estatísticas em direto na praia. Gestão de equipamento, check-ins de bem-estar e análise de época para toda a equipa.',
    checks: ['Estatísticas em direto em cada sessão', 'Quiver e check-ins de bem-estar', 'Atletas incluídos gratuitamente', 'Cancela quando quiseres'],
    showcase: {
      imageAlt: 'Ecrã SurfStar no telemóvel: estatísticas em direto de uma sessão técnica',
    },
  },
  whatsNew: {
    sectionEyebrow: 'Novidades',
    sectionTitle: 'Ferramentas novas para treinadores e atletas',
    sectionSub: 'Últimas adições ao SurfStar — gestão de equipamento, insights de bem-estar e suporte direto.',
    items: [
      { tag: 'Novo', title: 'Quiver de equipamento do atleta', text: 'Os atletas adicionam pranchas e quilhas — os treinadores avaliam o quiver no perfil do atleta.', audience: 'Atleta' },
      { tag: 'Novo', title: 'Bem-estar pós-sessão', text: 'Os atletas completam um check-in rápido após o treino — os treinadores veem tendências de estado mental entre sessões e na época.', audience: 'Atleta' },
      { tag: 'Novo', title: 'Treino de combos', text: 'Regista sequências de manobras ligadas por nível — acompanha taxas de sucesso em combos completos, não só manobras isoladas.', audience: 'Treinador' },
      { tag: 'Novo', title: 'Heats e campeonatos', text: 'Simula heats de competição, corre brackets de campeonato e revê estatísticas — pontuações, classificação e timing de heats.', audience: 'Treinador' },
    ] as const,
  },
  pillars: {
    ariaLabel: 'Capacidades principais',
    items: [
      { icon: '▣', title: 'Estatísticas em direto', text: 'Taxas de sucesso e detalhes de manobras atualizam onda a onda na praia.' },
      { icon: '⚙', title: 'Treino personalizado', text: 'Coach Premium — os teus botões de skill, níveis, temporizador e regras.' },
      { icon: '≋', title: 'Análise de mar', text: 'Compara dois picos com observações cronometradas e escolha baseada em dados.' },
      { icon: '◆', title: 'Análise de época', text: 'Treinadores acedem a estatísticas completas dos últimos 6 meses, 1 mês e 1 semana — por atleta ou equipa.' },
    ] as const,
  },
  premiumSpotlights: {
    sectionEyebrow: 'Coach Premium',
    sectionTitle: 'Ferramentas avançadas de treino',
    sectionSub: 'De sessões predefinidas a ferramenta de trabalho real — treino personalizado e análise de mar no Coach Premium.',
    tabsLabel: 'Ferramentas premium de treino',
    recommendedPeak: 'Pico recomendado',
    items: [
      {
        id: 'custom' as const,
        eyebrow: 'Coach Premium',
        title: 'Treino personalizado',
        lead: 'O SurfStar passa de exercícios fixos ao teu espaço de treino — cria treinos com os teus objetivos, regras, skills e níveis, e corre em direto na praia.',
        bullets: ['Define objetivos e regras como realmente treinas', 'Nomeia botões de skill, define níveis e regista sucesso / falha', 'Temporizador integrado com arranque automático para exercícios cronometrados'],
        preview: {
          pill: 'Estatísticas em direto · Custom',
          spot: 'Foco cutback',
          athlete: 'Atleta João Silva · Carcavelos',
          kpis: [
            { value: '18', label: 'Tentativas' },
            { value: '76%', label: 'Sucesso' },
            { value: '9', label: 'Ondas' },
            { value: '12:40', label: 'Temporizador' },
          ],
          levels: [
            { name: 'Cutback nível 1', rate: '90% · 9/10' },
            { name: 'Cutback nível 2', rate: '75% · 6/8' },
            { name: 'Cutback nível 3', rate: '50% · 2/4' },
            { name: 'Cutback ★', rate: '100% · 1/1' },
          ],
        },
      },
      {
        id: 'sea' as const,
        eyebrow: 'Coach Premium',
        title: 'Análise de mar',
        lead: 'O mar raramente é previsível — os treinadores enfrentam condições difíceis e mutáveis em cada sessão. A análise de mar pontua cada pico com contagem de ondas × tipo × frequência, para escolheres a estratégia certa por atleta.',
        bullets: ['Compara dois picos com pontuação calculada — não só intuição', 'Contagem, tipo e frequência combinados numa recomendação', 'Linha temporal completa de cada intervalo — revê, edita ou elimina a qualquer momento'],
        preview: {
          pill: 'Análise de mar · 18:42 restantes',
          spot: 'Supertubos · Offshore',
          recommend: { peak: 'Pico 1', note: 'Pontuação mais alta no Pico 1 por contagem × tipo × frequência' },
          peaks: [{ name: 'Pico 1', score: '42 pts', obs: '18 observações' }, { name: 'Pico 2', score: '31 pts', obs: '14 observações' }],
          chips: ['Set', 'Int. grande', 'Int. pequena', 'Pequena'],
        },
      },
    ] as const,
  },
  valueGroups: {
    sectionEyebrow: 'Porquê SurfStar',
    sectionTitle: 'Feito para treinadores, atletas e equipas',
    sectionSub: 'Os treinadores subscrevem — os atletas entram grátis. Todos recebem feedback mais claro e uma época mais forte.',
    items: [
      { id: 'coach' as const, icon: '◎', label: 'Treinadores', headline: 'Treina com dados, não suposições', lead: 'Uma subscrição cobre os teus atletas — regista na praia e sustenta cada decisão com números reais.', benefits: ['Taxas de sucesso em direto — ajusta o foco antes do fim da sessão', 'Heats, campeonatos e estatísticas de competição que os atletas entendem', 'Análise de época e relatórios PDF para transferir ou partilhar com pais ou atletas'] },
      { id: 'athlete' as const, icon: '⇄', label: 'Atletas', headline: 'O teu progresso, grátis para sempre', lead: 'Entra com código de treinador sem custo — mantém quiver, sessões e estatísticas partilhadas numa app.', benefits: ['Emparelha com vários treinadores e controla o que cada um vê', 'Adiciona quiver de pranchas e quilhas — treinadores avaliam o teu equipamento', 'Vê as estatísticas que o treinador escolhe partilhar após cada sessão'] },
      { id: 'team' as const, icon: '◆', label: 'Equipas e academias', headline: 'Uma plataforma para todo o plantel', lead: 'De pequenos grupos a federações — treinadores, atletas e análise em sincronia.', benefits: ['Atletas entram grátis — só o treinador subscreve', 'Tendências de equipa a seis meses e perfis por atleta num hub', 'Team Academy: até 5 treinadores, plantel partilhado, todas as ferramentas Premium'] },
    ] as const,
  },
  steps: {
    sectionEyebrow: 'Como funciona',
    sectionTitle: 'Começa em três passos',
    items: [
      { step: '01', title: 'Escolhe o teu plano', text: 'Coach, Coach Premium ou Team Academy.' },
      { step: '02', title: 'Configura a equipa', text: 'Cria spots, convida atletas por código e começa a registar.' },
      { step: '03', title: 'Revê com dados', text: 'Estatísticas em direto na praia, tendências mensais e totais da época.' },
    ] as const,
  },
  pricing: {
    sectionEyebrow: 'Preços',
    sectionTitle: 'Escolhe o plano certo',
    sectionSub:
      'Faturação mensal ou anual. Planos anuais incluem 2 meses grátis. Lançamento −50% nos planos Coach e Coach Premium no primeiro ano (oferta até 31 dez 2027).',
  },
  faq: {
    sectionEyebrow: 'FAQ',
    sectionTitle: 'Perguntas frequentes',
    items: [
      {
        q: 'O que é a oferta de lançamento −50%?',
        a: 'Novas subscrições Coach e Coach Premium têm 50% de desconto nos primeiros 12 meses. Depois do primeiro ano aplica-se o preço normal. Team Academy é por aprovação e não está incluída. A oferta de inscrição corre até 31 de dezembro de 2027.',
      },
      { q: 'Os atletas pagam?', a: 'Não. Só o treinador subscreve. Os atletas entram grátis com código de emparelhamento.' },
      { q: 'Posso ver estatísticas durante o treino?', a: 'Sim. Abre Estatísticas em direto em sessões técnicas ou de combos — taxa de sucesso e detalhes atualizam em tempo real.' },
      { q: 'O que há de novo no SurfStar?', a: 'Atletas gerem o quiver e completam check-ins de bem-estar pós-sessão. Treinadores avaliam equipamento e veem tendências de bem-estar. Todos podem contactar o SurfStar na app.' },
      { q: 'Funciona no telemóvel?', a: 'Sim. O SurfStar foi feito para a praia — adiciona ao ecrã inicial como uma app (vê a pergunta seguinte).' },
      {
        q: 'Como descarrego a app para o ecrã inicial do meu telemóvel?',
        a: 'O SurfStar é uma web app — não precisas da App Store. Adiciona ao ecrã inicial assim:\n\niPhone (Safari):\n1. Abre o SurfStar no Safari\n2. Toca em Partilhar (□ com seta)\n3. Escolhe Adicionar ao ecrã inicial\n4. Toca em Adicionar — o ícone SurfStar aparece no telemóvel\n\nAndroid (Chrome):\n1. Abre o SurfStar no Chrome\n2. Abre o menu (⋮)\n3. Toca em Instalar app ou Adicionar ao ecrã inicial\n4. Confirma — o ícone fica no ecrã inicial para abrir com um toque',
      },
    ] as const,
  },
  cta: { eyebrow: 'Pronto para surfar com dados?', title: 'Leva a tua equipa ao próximo nível', createCoachAccount: 'Criar conta de treinador', contactUs: 'Contacta-nos' },
  footer: { tagline: 'Estatísticas de surf para treinadores e atletas.', explore: 'Explorar', account: 'Conta', support: 'Suporte', contactSurfStar: 'Contactar SurfStar', copyright: '© {{year}} SurfStar' },
} as const
