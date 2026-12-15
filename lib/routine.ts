export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type RoutineItem = {
  label: string;
  days?: Weekday[];
};

export type RoutineSection = {
  key: string;
  label: string;
  shortLabel: string;
  icon: string;
  color: string;
  bg: string;
  time: string;
  note?: string;
  guideLabel?: string;
  referenceVersion?: string;
  days?: Weekday[];
  items: RoutineItem[];
  references?: string[];
  referenceGroups?: Array<{
    title: string;
    note?: string;
    items: string[];
  }>;
};

const weekdays: Weekday[] = [1, 2, 3, 4, 5];
const focusedWeekdays: Weekday[] = [2, 3, 4];

export const routineSections: RoutineSection[] = [
  {
    key: "personal",
    icon: "Coffee",
    label: "Café da Manhã",
    shortLabel: "Café",
    color: "#f7c948",
    bg: "rgba(247, 201, 72, 0.12)",
    time: "05:00-06:00",
    days: weekdays,
    items: [
      { label: "Preparar o café da manhã" },
      { label: "Tomar o café da manhã" },
      { label: "Organizar a cozinha após o café" },
      { label: "Planejamento do dia" }
    ]
  },
  {
    key: "english",
    icon: "EN",
    label: "Inglês",
    shortLabel: "Inglês",
    color: "#34d399",
    bg: "rgba(52, 211, 153, 0.12)",
    time: "10:00-11:00",
    days: weekdays,
    guideLabel: "Guia de Inglês",
    note: "Estes cinco hábitos entram no progresso da rotina. O mapa completo de conhecimento fica no Guia de Inglês, junto aos outros guias para consultar.",
    items: [
      { label: "Duolingo" },
      { label: "Leitura em inglês" },
      { label: "Vocabulário" },
      { label: "Conversação" },
      { label: "Listening" }
    ],
    referenceGroups: [
      {
        title: "Fundamentos do idioma",
        items: [
          "Alfabeto, soletração, números, datas, horas e valores",
          "Pronomes pessoais, possessivos, demonstrativos e objetos",
          "Verbo to be no presente e no passado",
          "There is, there are, have e have got",
          "Artigos a, an e the e quando não usar artigo",
          "Plural, substantivos contáveis e incontáveis",
          "Some, any, much, many, few, little e a lot of"
        ]
      },
      {
        title: "Present Simple e Present Continuous",
        items: [
          "Present Simple para rotina, fatos e hábitos",
          "Do, does, negativas e perguntas no Present Simple",
          "Advérbios de frequência: always, usually, often, sometimes e never",
          "Present Continuous para ações acontecendo agora",
          "Am, is, are + verbo com -ing em frases, negativas e perguntas",
          "Regras de escrita do -ing: working, making, running e lying",
          "Diferença entre Present Simple e Present Continuous",
          "Stative verbs: know, want, need, believe, understand e prefer"
        ]
      },
      {
        title: "Passado e narrativas",
        items: [
          "Past Simple com verbos regulares e irregulares",
          "Did, negativas e perguntas no passado",
          "Past Continuous para ações em andamento no passado",
          "Diferença entre Past Simple e Past Continuous",
          "Used to para hábitos e situações antigas",
          "Marcadores de tempo: ago, last, yesterday, when e while",
          "Contar uma sequência de acontecimentos com clareza"
        ]
      },
      {
        title: "Present Perfect e tempos perfeitos",
        items: [
          "Present Perfect com have ou has + particípio",
          "Experiências com ever, never, already, yet e just",
          "Ações com duração usando since e for",
          "Diferença entre Present Perfect e Past Simple",
          "Present Perfect Continuous para duração e atividade recente",
          "Past Perfect para ordenar acontecimentos no passado",
          "Particípios dos verbos irregulares mais frequentes"
        ]
      },
      {
        title: "Futuro",
        items: [
          "Will para decisões, previsões, promessas e ofertas",
          "Going to para planos e previsões com evidência",
          "Present Continuous para compromissos futuros",
          "Present Simple para horários e programações",
          "Future Continuous e Future Perfect",
          "Orações de tempo futuro com when, as soon as, before e after",
          "Diferenças práticas entre will, going to e formas do presente"
        ]
      },
      {
        title: "Modais, condições e hipóteses",
        items: [
          "Can, could, may e might para capacidade e possibilidade",
          "Must, have to, should e ought to para obrigação e conselho",
          "Would para pedidos, preferências e situações hipotéticas",
          "Zero e First Conditional para fatos e possibilidades reais",
          "Second Conditional para hipóteses presentes",
          "Third Conditional para hipóteses passadas",
          "Mixed Conditionals",
          "Wish, if only e would rather"
        ]
      },
      {
        title: "Estruturas gramaticais avançadas",
        items: [
          "Voz passiva nos principais tempos verbais",
          "Reported Speech e mudanças de tempo, pronome e referência",
          "Relative clauses com who, which, that, whose e where",
          "Gerunds e infinitives: doing, to do e bare infinitive",
          "Comparativos, superlativos e estruturas com as...as",
          "Question tags e perguntas indiretas",
          "Inversão e estruturas de ênfase",
          "Phrasal verbs, collocations e padrões verbo + preposição"
        ]
      },
      {
        title: "Construção de frases",
        items: [
          "Ordem de palavras em afirmações, negativas e perguntas",
          "Adjetivos, advérbios e posição na frase",
          "Preposições de tempo, lugar, movimento e combinação fixa",
          "Conectores de adição, contraste, causa, efeito e conclusão",
          "Orações simples, compostas e complexas",
          "Pontuação, contrações e uso de maiúsculas",
          "Coesão: referência, substituição e evitar repetição",
          "Paráfrase e escolha de registro formal ou informal"
        ]
      },
      {
        title: "Vocabulário geral",
        items: [
          "Apresentações, família, casa, alimentação e rotina",
          "Cidade, transporte, viagens e direções",
          "Saúde, corpo, emoções e bem-estar",
          "Compras, dinheiro, serviços e atendimento",
          "Educação, notícias, cultura e entretenimento",
          "Trabalho, carreira, reuniões e produtividade",
          "Sinônimos, antônimos, word families e formação de palavras",
          "Expressões idiomáticas e phrasal verbs de alta frequência"
        ]
      },
      {
        title: "Pronúncia",
        items: [
          "Sons vocálicos curtos, longos e ditongos",
          "Consoantes difíceis para falantes de português: th, r, h, w e final sounds",
          "Pronúncia das terminações -ed e -s",
          "Word stress e sílaba tônica",
          "Sentence stress, ritmo e redução de palavras funcionais",
          "Connected speech: linking, assimilation e contractions",
          "Entonação em afirmações, perguntas, contraste e emoção",
          "Alfabeto fonético e uso de dicionário com áudio"
        ]
      },
      {
        title: "Listening",
        items: [
          "Identificar ideia principal antes de buscar detalhes",
          "Reconhecer números, nomes, datas e palavras-chave",
          "Entender diferentes sotaques e velocidades de fala",
          "Acompanhar conversas, entrevistas, vídeos e podcasts",
          "Entender instruções, explicações e opiniões",
          "Inferir significado pelo contexto",
          "Praticar shadowing, transcrição e repetição espaçada",
          "Assistir sem legenda, com legenda em inglês e revisar trechos difíceis"
        ]
      },
      {
        title: "Speaking",
        items: [
          "Apresentar-se e sustentar uma conversa cotidiana",
          "Descrever pessoas, lugares, processos e experiências",
          "Narrar acontecimentos no presente, passado e futuro",
          "Expressar opinião, concordar, discordar e justificar",
          "Pedir repetição, esclarecimento e tempo para pensar",
          "Falar com fluidez sem traduzir cada frase mentalmente",
          "Reformular quando não souber uma palavra",
          "Gravar a própria fala e corrigir clareza, gramática e pronúncia"
        ]
      },
      {
        title: "Reading",
        items: [
          "Skimming para identificar assunto e estrutura",
          "Scanning para localizar informações específicas",
          "Distinguir fato, opinião, argumento e exemplo",
          "Inferir palavras desconhecidas pelo contexto",
          "Reconhecer referência de pronomes e conectores",
          "Ler notícias, artigos, mensagens e textos longos",
          "Resumir ideias principais com as próprias palavras",
          "Usar dicionário monolíngue sem interromper toda a leitura"
        ]
      },
      {
        title: "Writing",
        items: [
          "Escrever frases corretas e parágrafos com uma ideia central",
          "Organizar introdução, desenvolvimento e conclusão",
          "Usar conectores e evitar repetição",
          "Escrever mensagens, e-mails e solicitações claras",
          "Descrever fatos, processos, problemas e soluções",
          "Resumir e parafrasear sem copiar o texto original",
          "Revisar gramática, vocabulário, tom e pontuação",
          "Escrever textos formais e informais adequados ao público"
        ]
      },
      {
        title: "Inglês profissional",
        items: [
          "Apresentar trajetória, responsabilidades e resultados",
          "Participar de reuniões, one-on-ones e apresentações",
          "Negociar prazo, prioridade, escopo e expectativas",
          "Dar e receber feedback com clareza e educação",
          "Escrever mensagens de Slack e e-mails profissionais",
          "Fazer networking e manter small talk",
          "Preparar currículo, LinkedIn e entrevistas em inglês",
          "Explicar um assunto complexo para pessoas não técnicas"
        ]
      },
      {
        title: "Inglês para desenvolvimento de software",
        items: [
          "Explicar andamento, próximos passos e bloqueios na daily",
          "Ler documentação, RFCs, tickets e critérios de aceite",
          "Escrever commits, pull requests e comentários de code review",
          "Descrever bugs, passos para reprodução e resultados esperados",
          "Explicar código, arquitetura, decisões e trade-offs",
          "Discutir testes, deploy, incidentes e causa raiz",
          "Vocabulário de frontend, backend, dados, cloud e segurança",
          "Acompanhar demos, talks, cursos e entrevistas técnicas"
        ]
      }
    ]
  },
  {
    key: "work",
    icon: "Job",
    label: "Programação",
    shortLabel: "Código",
    color: "#4f8ef7",
    bg: "rgba(79, 142, 247, 0.12)",
    time: "06:00-09:00",
    days: weekdays,
    items: [
      { label: "Daily técnica" },
      { label: "Priorizar tasks do sprint" },
      { label: "Implementar feature ou correção" },
      { label: "Revisar pull requests" },
      { label: "Escrever ou ajustar testes" },
      { label: "Atualizar Jira" },
      { label: "Documentação técnica" },
      { label: "Fechar pendências e próximo passo" }
    ]
  },
  {
    key: "technical-study",
    icon: "Code",
    label: "Estudos Técnicos — Cursos",
    shortLabel: "Cursos",
    color: "#a78bfa",
    bg: "rgba(167, 139, 250, 0.12)",
    time: "09:00-10:00",
    days: weekdays,
    note: "Use este bloco para avançar no cronograma Fullstack com IA da B7Web. Consulte a semana e a entrega prática no guia B7Web.",
    items: [
      { label: "Assistir às aulas do módulo em andamento" },
      { label: "Escrever código prático junto com a aula" },
      { label: "Implementar os exercícios ou o projeto do módulo" },
      { label: "Anotar conceitos-chave, padrões e dúvidas para revisão" }
    ]
  },
  {
    key: "programming-study",
    icon: "TechnicalEnglish",
    label: "Coders — Inglês Técnico",
    shortLabel: "Coders",
    color: "#38bdf8",
    bg: "rgba(56, 189, 248, 0.12)",
    time: "16:00-17:00",
    days: focusedWeekdays,
    note: "Curso de inglês técnico concentrado de terça a quinta para preservar uma segunda-feira de entrada gradual e uma sexta-feira de fechamento leve.",
    items: [
      { label: "Assistir à aula diária do curso Coders" },
      { label: "Anotar e fichar novos termos de vocabulário técnico" },
      { label: "Praticar pronúncia e simular contextos técnicos de trabalho" }
    ]
  },
  {
    key: "career",
    icon: "Rocket",
    label: "Guia do Desenvolvedor",
    shortLabel: "Guia Dev",
    color: "#fb923c",
    bg: "rgba(251, 146, 60, 0.12)",
    time: "guia permanente",
    note: "Mapa de competências para sua formação como desenvolvedor. Marque o que já domina e use os itens pendentes para decidir os próximos estudos. Este guia não entra no progresso da rotina.",
    items: [],
    referenceGroups: [
      {
        title: "Lógica, algoritmos e estruturas de dados",
        items: [
          "Variáveis, tipos, operadores, condições e laços",
          "Funções, escopo, recursão e tratamento de erros",
          "Arrays, listas, pilhas, filas, conjuntos, mapas, árvores e grafos",
          "Busca, ordenação e técnicas de resolução de problemas",
          "Complexidade de tempo e espaço com notação Big O",
          "Decompor problemas, escrever pseudocódigo e validar casos extremos",
          "Imutabilidade, efeitos colaterais e programação funcional básica",
          "Resolver exercícios e explicar a solução em voz alta"
        ]
      },
      {
        title: "Fundamentos de computação",
        items: [
          "Como CPU, memória, disco e processos executam um programa",
          "Sistemas operacionais, threads, concorrência e paralelismo",
          "Bits, bytes, codificação de texto e representação de dados",
          "Internet, DNS, TCP, UDP, TLS e modelo cliente-servidor",
          "Terminal, sistema de arquivos, permissões e variáveis de ambiente",
          "Compilação, interpretação, runtime e gerenciamento de memória",
          "Virtualização, containers e diferenças para máquinas virtuais"
        ]
      },
      {
        title: "Git e colaboração",
        items: [
          "Criar repositório, commits, branches, merges e tags",
          "Entender working tree, staging area e histórico",
          "Resolver conflitos, rebase, cherry-pick e revert com segurança",
          "Escrever commits pequenos e mensagens claras",
          "Trabalhar com pull requests, code review e proteção de branches",
          "Usar .gitignore e evitar segredos no histórico",
          "Definir estratégias de branch e fluxo de entrega em equipe"
        ]
      },
      {
        title: "Web — HTML, CSS e navegador",
        items: [
          "HTML semântico, formulários, tabelas, mídia e metadados",
          "CSS: cascata, especificidade, box model e posicionamento",
          "Flexbox, Grid, responsividade e mobile first",
          "Acessibilidade: teclado, foco, contraste, labels e ARIA",
          "DOM, eventos, armazenamento, cookies e ciclo de renderização",
          "DevTools, network, console, performance e depuração no navegador",
          "SEO técnico e fundamentos de compatibilidade entre navegadores"
        ]
      },
      {
        title: "JavaScript e TypeScript",
        items: [
          "Tipos, coerção, igualdade, escopo, closures e hoisting",
          "Objetos, arrays, destructuring, spread e módulos",
          "Promises, async/await, event loop e tratamento de erros",
          "Funções de alta ordem, map, filter, reduce e composição",
          "TypeScript: tipos, interfaces, unions, narrowing e generics",
          "Configuração, lint, formatação, bundling e gerenciamento de pacotes",
          "Boas práticas para código assíncrono e segurança de tipos"
        ]
      },
      {
        title: "Frontend com React",
        items: [
          "Componentes, JSX, props, estado e eventos",
          "Hooks, efeitos, refs, contexto e hooks personalizados",
          "Composição, separação de responsabilidades e design de componentes",
          "Formulários, validação, rotas e consumo de APIs",
          "Estado local, estado do servidor e gerenciamento global",
          "Loading, erro, estados vazios e atualizações otimistas",
          "Testes de componentes e acessibilidade",
          "Performance, memoização, code splitting e Server Components",
          "Next.js: renderização, rotas, cache, metadados e deploy"
        ]
      },
      {
        title: "Java e orientação a objetos",
        items: [
          "Sintaxe, tipos, operadores, controle de fluxo e métodos",
          "Classes, objetos, encapsulamento, herança e polimorfismo",
          "Interfaces, classes abstratas, records, enums e generics",
          "Collections, streams, lambdas e Optional",
          "Exceptions, recursos, datas e entrada e saída",
          "Imutabilidade, equals, hashCode e contratos de objetos",
          "Concorrência, threads, executors e CompletableFuture",
          "JVM, garbage collection, build com Maven ou Gradle e testes"
        ]
      },
      {
        title: "Backend com Spring",
        items: [
          "Spring Boot, configuração e injeção de dependência",
          "Controllers, services, repositories e separação em camadas",
          "DTOs, validação, mapeamento e tratamento global de erros",
          "Spring Data JPA, Hibernate, transações e paginação",
          "Spring Security, autenticação, autorização e CORS",
          "Configuração por ambiente, secrets e profiles",
          "Testes unitários, integração e Testcontainers",
          "Documentação OpenAPI e observabilidade da aplicação"
        ]
      },
      {
        title: "APIs e integrações",
        items: [
          "HTTP, métodos, status codes, headers, cookies e cache",
          "REST, recursos, contratos, versionamento e compatibilidade",
          "Validação, paginação, filtros, ordenação e idempotência",
          "OpenAPI, documentação e testes de contrato",
          "Autenticação com sessão, JWT e OAuth 2.0",
          "Webhooks, retries, timeout, circuit breaker e rate limiting",
          "Mensageria, filas, eventos e processamento assíncrono",
          "GraphQL, WebSocket e quando usar cada alternativa"
        ]
      },
      {
        title: "Bancos de dados e dados",
        items: [
          "Modelagem relacional, normalização e relacionamentos",
          "SQL: SELECT, JOIN, agregações, subqueries e window functions",
          "Índices, planos de execução e otimização de consultas",
          "Transações, isolamento, locks e consistência",
          "Migrations, backup, restauração e segurança de dados",
          "NoSQL: documento, chave-valor, coluna e grafo",
          "Cache com Redis, invalidação e estratégias de expiração",
          "Escolher armazenamento conforme acesso, volume e consistência"
        ]
      },
      {
        title: "Testes e qualidade de software",
        items: [
          "Testes unitários, integração, contrato e ponta a ponta",
          "Pirâmide de testes, cobertura útil e testes baseados em comportamento",
          "Mocks, stubs, fakes, fixtures e test data builders",
          "Testar casos felizes, falhas, limites e concorrência",
          "Clean Code, SOLID, coesão, acoplamento e refatoração",
          "Lint, análise estática, qualidade no CI e dívida técnica",
          "Code review respeitoso, objetivo e orientado a risco",
          "Depuração sistemática e investigação de causa raiz"
        ]
      },
      {
        title: "Arquitetura e design de software",
        items: [
          "Separação de responsabilidades e arquitetura em camadas",
          "Design patterns e critérios para não superutilizá-los",
          "Domain-Driven Design: entidades, value objects e bounded contexts",
          "Arquitetura hexagonal, Clean Architecture e ports and adapters",
          "Monólito modular, microsserviços e trade-offs",
          "Acoplamento síncrono e assíncrono entre módulos e serviços",
          "ADRs, diagramas C4 e documentação de decisões",
          "Evoluir arquitetura de forma incremental conforme a necessidade"
        ]
      },
      {
        title: "System design e sistemas distribuídos",
        items: [
          "Levantar requisitos funcionais, não funcionais e estimativas",
          "Escalabilidade horizontal e vertical, balanceamento e CDN",
          "Disponibilidade, confiabilidade, latência e throughput",
          "Consistência, particionamento, replicação e teorema CAP",
          "Cache, filas, streaming, backpressure e processamento em lote",
          "Idempotência, deduplicação e consistência eventual",
          "Tolerância a falhas, retries, timeouts e circuit breakers",
          "Desenhar APIs, dados, componentes, gargalos e trade-offs"
        ]
      },
      {
        title: "Cloud, Docker e entrega",
        items: [
          "Linux, processos, rede, logs e automação por scripts",
          "Dockerfiles, imagens, containers, volumes e redes",
          "Docker Compose e configuração local reproduzível",
          "CI/CD, pipelines, artefatos, ambientes e aprovações",
          "Deploy, rollback, blue-green, canary e feature flags",
          "AWS: IAM, VPC, EC2, S3, RDS, Lambda e CloudWatch",
          "Infraestrutura como código e fundamentos de Terraform",
          "Kubernetes: pods, deployments, services e configuração básica"
        ]
      },
      {
        title: "Segurança de aplicações",
        items: [
          "Princípios de menor privilégio, defesa em profundidade e threat modeling",
          "OWASP Top 10: injection, XSS, CSRF, SSRF e falhas de acesso",
          "Hash de senhas, sessões, tokens e armazenamento seguro",
          "Autenticação, autorização, RBAC e auditoria",
          "TLS, CORS, CSP, headers e cookies seguros",
          "Validação de entrada, encoding de saída e queries parametrizadas",
          "Gestão de secrets, dependências e supply chain",
          "Privacidade, proteção de dados, backups e resposta a incidentes"
        ]
      },
      {
        title: "Observabilidade e performance",
        items: [
          "Logs estruturados, correlação e níveis adequados",
          "Métricas, traces, dashboards e alertas acionáveis",
          "SLI, SLO, SLA e error budgets",
          "Profiling de CPU e memória e análise de gargalos",
          "Performance de frontend, Core Web Vitals e tamanho de bundle",
          "Performance de APIs, consultas, cache e pool de conexões",
          "Health checks, graceful shutdown e readiness",
          "Conduzir incidentes, post-mortems e ações preventivas"
        ]
      },
      {
        title: "Produto e trabalho em equipe",
        items: [
          "Entender problema, usuário, regra de negócio e resultado esperado",
          "Refinar requisitos, critérios de aceite e casos extremos",
          "Dividir entregas grandes em incrementos pequenos",
          "Estimar com incerteza e comunicar risco, bloqueio e dependência",
          "Scrum, Kanban, planning, daily, review e retrospectiva",
          "Documentar decisões, APIs, runbooks e onboarding",
          "Colaborar com produto, design, QA, dados e operações",
          "Equilibrar velocidade, qualidade, manutenção e valor para o usuário"
        ]
      },
      {
        title: "Carreira e evolução profissional",
        items: [
          "Construir projetos completos e explicar suas decisões",
          "Manter GitHub, portfólio, currículo e LinkedIn claros",
          "Preparar entrevistas de código, backend, frontend e system design",
          "Comunicar impacto, contexto, ações e resultados",
          "Pedir feedback, criar plano de desenvolvimento e acompanhar evolução",
          "Aprender por documentação, experimentos e projetos, não só por cursos",
          "Contribuir com revisões, mentoria, documentação e comunidade",
          "Desenvolver autonomia sem deixar de pedir ajuda cedo"
        ]
      }
    ]
  },
  {
    key: "professional-roadmap",
    icon: "Target",
    label: "Rota Profissional 2026–2027",
    shortLabel: "Rota Prof.",
    color: "#c084fc",
    bg: "rgba(192, 132, 252, 0.12)",
    time: "plano permanente",
    note: "Rota baseada no Mapa de Competências de Vinicius Barbosa, de 15/12/2026. Parte da experiência em full stack, N3, integrações e automação com Claude para definir entregas verificáveis em 2027. Os trimestres são uma proposta ajustável. Marque somente competências demonstradas; este guia não entra no progresso diário. As marcações da versão anterior ficam preservadas, mas não são transferidas para tópicos novos.",
    referenceVersion: "competencias-2026-12-15",
    items: [],
    referenceGroups: [
      {
        title: "Dezembro/2026 — ponto de partida e posicionamento",
        note: "Baseado no Mapa de competências técnicas de 15/12/2026. Experiência relatada não substitui avaliação formal; marque quando conseguir apresentar evidências próprias.",
        items: [
          "Apresentar meu perfil: Full Stack Developer | TypeScript, Node.js, Angular e React | AWS Serverless | Sustentação N3 e automação com IA",
          "Reconhecer como base prática o front-end, as APIs, integrações, SQL, AWS e investigação de incidentes, sem reiniciar tudo do zero",
          "Organizar evidências de atuação em timeout e idempotência, Redis READONLY, pedidos assíncronos, whitelist e validação de produtos",
          "Distinguir experiência de configuração e diagnóstico em Helm/EKS de autonomia para implantar e operar uma aplicação",
          "Distinguir personalização avançada do Claude de implementação comprovada de MCP, RAG e agentes em produção",
          "Pedir feedback à liderança sobre autonomia, validação e impacto; tratar pleno full stack como estimativa, sem promoção automática a sênior"
        ]
      },
      {
        title: "Entrega de 2026 — portfólio e evidências",
        note: "Encerramento de 2026: consolidar o que já foi feito antes de iniciar novas trilhas.",
        items: [
          "Escrever um caso de cashback explicando orçamento de tempo de 28 segundos, redução de timeout e repetição segura de operações",
          "Explicar um caso Redis: destinos de leitura e escrita, atraso de replicação e comportamento do fallback para DynamoDB",
          "Reconstruir a linha do tempo de um pedido por identificadores, do evento ao parceiro, incluindo verificação de duplicidade",
          "Documentar um fluxo interface → API → persistência e as configurações que variam por ambiente",
          "Criar uma matriz de validação de produto com vazio, tamanho máximo, excesso e caracteres permitidos",
          "Preparar versões públicas anonimizadas com dados fictícios; guardar materiais internos apenas no ambiente autorizado"
        ]
      },
      {
        title: "1º trimestre/2027 — System Design e fluxo de pedidos",
        note: "Entrega: desenho explicável de um sistema de pedidos e um ADR com alternativas e modos de falha.",
        items: [
          "Definir requisitos, volume esperado, limites de tempo e critérios de sucesso para o fluxo de atualização de pedidos",
          "Desenhar cliente, API, fila, consumidor, banco e parceiro; explicar o contrato de cada fronteira",
          "Justificar filas, consistência, concorrência, cache e escolha entre SQL e NoSQL",
          "Definir idempotência, timeout, retry com limite, backoff, DLQ e recuperação após falha",
          "Comparar alternativas em um ADR, incluindo custo, manutenção, escala e riscos operacionais",
          "Apresentar o desenho e demonstrar como localizar a primeira etapa sem confirmação em um incidente"
        ]
      },
      {
        title: "1º trimestre/2027 — API Node.js e TypeScript",
        note: "Critério de conclusão: duas entregas do mesmo evento produzem um único efeito, demonstrado por testes.",
        items: [
          "Implementar uma API de pedidos com contratos tipados, validação de entrada e erros consistentes",
          "Aplicar autenticação e autorização e testar acesso indevido aos dados de outro usuário",
          "Modelar estados do pedido, transações, índices e chave de idempotência persistida",
          "Testar eventos duplicados e concorrentes, inclusive resposta perdida após persistir a operação",
          "Testar indisponibilidade de dependência, tempo excedido e recuperação sem efeitos duplicados",
          "Entregar README reproduzível, testes de integração e explicação das decisões sem depender da IA para justificá-las"
        ]
      },
      {
        title: "AWS essencial aplicada à produção",
        note: "Consolidar os serviços já presentes no trabalho. Praticar alterações em laboratório ou em demanda autorizada.",
        items: [
          "IAM: demonstrar menor privilégio e distinguir falha do código, da role e da policy",
          "Lambda: mapear evento, trigger, timeout, memória, concorrência, dependências e consumo de recursos",
          "API Gateway: seguir rotas, estágios, integração, JWT e Cognito até localizar uma falha de acesso",
          "SQS: explicar standard/FIFO, visibility timeout, retenção, DLQ, redrive e partial batch failure",
          "DynamoDB: escolher chaves e índices conforme padrões de acesso e justificar Query versus Scan",
          "Gerenciar segredos por IAM Role, registrar correlação no CloudWatch e estimar custo do laboratório"
        ]
      },
      {
        title: "2º trimestre/2027 — AWS, Kubernetes e Helm",
        note: "Entrega: implantar o serviço em ambiente de estudo, reproduzir uma falha e recuperar com procedimento documentado.",
        items: [
          "Implantar a API e o consumidor em laboratório AWS, com permissões e configurações separadas por ambiente",
          "Ler Dockerfile, pipeline e valores Helm; rastrear o caminho do código até a implantação",
          "Identificar cluster, namespace, deployment, pod, service, ConfigMap e Secret da aplicação",
          "Explicar requests, limits, liveness e readiness e reproduzir uma falha de readiness",
          "Localizar o sinal correto em logs, métricas ou eventos e executar rollback no laboratório",
          "Documentar implantação, falha, recuperação e limpeza de recursos; aprofundar Terraform apenas quando necessário"
        ]
      },
      {
        title: "Engenharia e arquitetura de software",
        note: "Aplicação contínua nos projetos e nos problemas já vividos, sem adicionar complexidade sem necessidade.",
        items: [
          "Explicar contratos REST, autenticação, autorização e validação de regras em mais de um sistema",
          "Distinguir aceite HTTP, persistência e estado observado para investigar uma resposta de sucesso sem efeito visível",
          "Justificar timeout, retry, circuit breaker, fallback e idempotência conforme o modo de falha",
          "Investigar pool de conexões, concorrência e uso de recursos a partir de casos como EMFILE e pressão de memória",
          "Comparar desempenho de consultas, índices, cache e replicação usando medidas do experimento",
          "Desenhar logs, métricas, traces e recuperação junto com o fluxo funcional, e não somente após a falha"
        ]
      },
      {
        title: "Observabilidade, incidentes e segurança",
        note: "Entrega: RCA com ação preventiva e acompanhamento, respeitando a governança N3.",
        items: [
          "Definir impacto, hipóteses, evidências, horário, identificadores e versão antes de propor uma correção",
          "Correlacionar CloudWatch, Graylog, Dynatrace e Zabbix com o ponto do fluxo investigado",
          "Escolher métricas e alertas acionáveis e distinguir indisponibilidade, lentidão e inconsistência de dados",
          "Investigar HTTP 403 distinguindo WAF/Imperva, autenticação, autorização e aplicação",
          "Organizar atualização de dependências por compatibilidade, risco e jornadas de regressão; acompanhar scans do Veracode",
          "Registrar causa, validação, recuperação e prevenção; alterar produção somente com demanda e autorização adequadas"
        ]
      },
      {
        title: "2º trimestre/2027 — Claude com avaliações reproduzíveis",
        note: "Primeiro experimento do documento: avaliar analise-demanda-horus com dez casos fictícios e revisão humana.",
        items: [
          "Inventariar e versionar as instruções, skills e o plugin fluxo-demandas-horus",
          "Preparar dez casos sintéticos com pedidos normais, incompletos e fora de escopo",
          "Definir quando a skill deve ser acionada, quais fontes deve citar e quando deve reconhecer evidência insuficiente",
          "Comparar versão atual e anterior com os mesmos casos, sem trocar critérios após observar o resultado",
          "Registrar erros, qualidade, tempo de revisão humana e tempo economizado, sem confundir configuração com eficácia",
          "Usar o resultado para melhorar análise, revisão pré-MR, documentação e retrospectiva, mantendo aprovação humana nas ações sensíveis"
        ]
      },
      {
        title: "3º trimestre/2027 — Assistente N3 com IA",
        note: "Entrega: assistente com dados sintéticos, fontes, limites de acesso e medições. Implementar RAG e MCP como prática própria, não como domínio já comprovado.",
        items: [
          "Criar um conjunto de incidentes, runbooks e documentos sintéticos com referências verificáveis",
          "Construir ingestão, divisão de documentos, recuperação e resposta com citações de fonte",
          "Aplicar permissões à recuperação e recusar pedidos fora do escopo ou sem evidência suficiente",
          "Integrar uma ferramenta por MCP ou SDK com contrato, limites, timeout e auditoria",
          "Avaliar respostas com casos reproduzíveis e medir qualidade, custo, latência e falhas",
          "Demonstrar fallback, tratamento de indisponibilidade e prevenção de exposição de dados; não usar conteúdo corporativo sem autorização"
        ]
      },
      {
        title: "4º trimestre/2027 — operar e comprovar impacto",
        note: "Entrega: piloto controlado e aplicação observável de ponta a ponta. As datas são uma proposta ajustável, não prazos garantidos.",
        items: [
          "Publicar o assistente em ambiente de estudo com autenticação, isolamento de dados e segredos protegidos",
          "Configurar monitoramento de erros, latência, custo, qualidade das respostas e limites de uso",
          "Versionar prompts, dados e avaliações e testar regressões antes de atualizar o modelo ou a recuperação",
          "Realizar um piloto com escopo e aprovação definidos e registrar resultados e limitações",
          "Preparar demonstração de arquitetura, incidente, recuperação e trade-offs com material público anonimizado",
          "Revisar com a liderança evidências de autonomia, decisões, validação pós-entrega e reutilização pelo time"
        ]
      },
      {
        title: "Inglês técnico e oportunidades",
        note: "Critério de conclusão do documento: explicar um caso de arquitetura por cinco minutos e responder perguntas sobre alternativas e falhas.",
        items: [
          "Manter contato frequente com inglês técnico sem competir com saúde e descanso",
          "Ler documentação dos serviços utilizados e explicar os conceitos com minhas palavras",
          "Praticar relatos de andamento, bloqueios, decisões e próximos passos para reuniões",
          "Gravar uma explicação em inglês de cinco minutos sobre o fluxo de pedidos ou um caso de resiliência",
          "Responder perguntas sobre alternativas, falhas, recuperação e minha responsabilidade na entrega",
          "Atualizar currículo, LinkedIn e portfólio com o posicionamento full stack e evidências mensuráveis, sem prometer senioridade por curso"
        ]
      },
      {
        title: "Ritmo semanal sustentável",
        note: "Sugestão de execução: um projeto principal por vez; avaliações e inglês fazem parte do projeto.",
        items: [
          "Segunda: 45 a 60 minutos no projeto principal de backend, System Design ou AWS conforme a etapa",
          "Quarta: 45 a 60 minutos de implementação ou laboratório e registro de evidências",
          "Sexta: 45 a 60 minutos para testes, revisão do experimento e fechamento semanal",
          "Terça e quinta: priorizar inglês, treino e recuperação, sem obrigação de outra trilha técnica",
          "Sábado: speaking ou demonstração curta opcional; domingo com descanso e revisão leve opcional",
          "Em semanas de plantão ou cansaço, reduzir o volume; não abrir um curso simultâneo para cada tecnologia"
        ]
      },
      {
        title: "Método de estudo e resultado para 2027",
        note: "Checklist de conclusão para cada entrega, baseado no registro de evidências do mapa de competências.",
        items: [
          "Descrever o problema e quem foi afetado, delimitando minha responsabilidade",
          "Registrar hipóteses, evidências que mudaram a decisão e alternativas descartadas",
          "Validar o comportamento normal, a falha e a recuperação com um procedimento reproduzível",
          "Comprovar resultados após a entrega em vez de somente concluir aulas ou configurar ferramentas",
          "Produzir um artefato reutilizável pelo time: teste, ADR, runbook, skill avaliada ou documentação",
          "Revisar trimestralmente a rota com feedback e evidências; medir progresso técnico sem somar este guia ao progresso diário"
        ]
      }
    ]
  },
  {
    key: "house-cleaning",
    icon: "Home",
    label: "Limpeza da Casa",
    shortLabel: "Limpeza",
    color: "#6dd3b2",
    bg: "rgba(109, 211, 178, 0.12)",
    time: "11:00-12:00",
    days: weekdays,
    note: "Pouco por dia para a casa não acumular. Proteja coluna e joelhos: evite torcer o tronco, ajoelhar e carregar peso excessivo.",
    items: [
      { label: "Manutenção diária: guardar o que está fora do lugar (10 min)" },
      { label: "Manutenção diária: lavar louça e limpar pia e bancada" },
      { label: "Segunda — Cozinha leve: fogão, mesa e lixo", days: [1] },
      { label: "Terça — Banheiro: vaso, pia, espelho, box e trocar toalhas", days: [2] },
      { label: "Quarta — Quarto e roupas: tirar pó, organizar e lavar roupa", days: [3] },
      { label: "Quinta — Sala, escritório e pisos: organizar, tirar pó e aspirar", days: [4] },
      { label: "Sexta — Trocar roupa de cama e fazer uma revisão leve", days: [5] }
    ]
  },
  {
    key: "health",
    icon: "Fit",
    label: "Movimento & Treino em Casa",
    shortLabel: "Treino",
    color: "#8ec3f7",
    bg: "rgba(142, 195, 247, 0.12)",
    time: "18:00-19:00",
    days: weekdays,
    note: "Rotina essencial de baixo impacto, combinando caminhada, bicicleta e o nível iniciante do app Home Workout. No app, escolha versões sem salto e reduza amplitude ou repetições quando necessário. Pare se houver dor aguda, formigamento ou piora dos sintomas e procure orientação profissional para adaptações da coluna e do joelho.",
    items: [
      { label: "Aquecimento suave e sem impacto (5 min)" },
      { label: "Desacelerar, alongar sem dor e hidratar (5-10 min)" },
      { label: "Segunda leve — Caminhada confortável ou bicicleta (25-35 min)", days: [1] },
      { label: "Terça — Home Workout: Corpo Inteiro, nível iniciante e sem saltos (15-25 min)", days: [2] },
      { label: "Quarta — Bicicleta confortável ou caminhada contínua (30-40 min)", days: [3] },
      { label: "Quinta — Home Workout: alternar Peito & Braços e Pernas & Glúteos, nível iniciante (15-25 min)", days: [4] },
      { label: "Sexta leve — Caminhada curta ou bicicleta leve e mobilidade confortável (20-30 min)", days: [5] }
    ]
  },
  {
    key: "functional-life",
    icon: "Home",
    label: "Adulto Funcional",
    shortLabel: "Funcional",
    color: "#f4b860",
    bg: "rgba(244, 184, 96, 0.12)",
    time: "guia permanente",
    note: "Um mapa do que vale saber para cuidar da própria vida. Consulte quando precisar; nada aqui é uma cobrança semanal.",
    items: [],
    referenceGroups: [
      {
        title: "Autonomia e organização pessoal",
        items: [
          "Manter agenda, prazos, contatos importantes e uma rotina básica sustentável",
          "Definir prioridades, dividir problemas em próximos passos e cumprir combinados",
          "Organizar documentos físicos e digitais e saber onde encontrar cada um",
          "Pedir ajuda, pesquisar com senso crítico e reconhecer quando chamar um profissional"
        ]
      },
      {
        title: "Cozinha e alimentação",
        items: [
          "Planejar refeições e compras sem desperdício e dentro do orçamento",
          "Preparar arroz, feijão, massas, ovos, carnes, legumes, saladas, sopas e molhos básicos",
          "Usar faca, fogão, forno, air fryer e panela de pressão com segurança",
          "Armazenar, congelar, descongelar e reaproveitar alimentos com higiene",
          "Ler validade e rótulos e montar refeições equilibradas para o dia a dia",
          "Limpar a cozinha e evitar contaminação cruzada"
        ]
      },
      {
        title: "Casa, limpeza e manutenção",
        items: [
          "Limpar banheiro, cozinha, quartos, pisos, vidros e eletrodomésticos",
          "Lavar, secar, passar e guardar roupas entendendo etiquetas e tipos de tecido",
          "Criar rotinas de lixo, compras, despensa, geladeira e prevenção de pragas",
          "Trocar lâmpada, resistência do chuveiro e pilhas e fazer pequenos reparos com segurança",
          "Saber fechar registros de água e gás e desligar disjuntores em uma emergência",
          "Identificar vazamento, mofo, curto, infiltração e quando chamar assistência",
          "Ter ferramentas básicas, contatos de confiança e noção dos custos da casa"
        ]
      },
      {
        title: "Dinheiro e patrimônio",
        items: [
          "Montar orçamento, acompanhar gastos e gastar menos do que ganha",
          "Pagar contas em dia, entender juros, crédito, empréstimos e parcelamentos",
          "Criar reserva de emergência e proteção para imprevistos",
          "Entender conta bancária, cartão, Pix, golpes e segurança financeira",
          "Declarar imposto de renda e guardar comprovantes e contratos",
          "Conhecer o básico de inflação, investimentos, seguros e aposentadoria",
          "Comparar preços, negociar e decidir compras grandes pelo custo total"
        ]
      },
      {
        title: "Documentos, direitos e vida civil",
        items: [
          "Manter RG, CPF, CNH, título, passaporte, cartões e certidões válidos e seguros",
          "Ler contratos antes de assinar e guardar cópias e comprovantes",
          "Conhecer direitos básicos de consumidor, trabalho, moradia e privacidade",
          "Resolver serviços públicos, banco, cartório, correios e atendimentos oficiais",
          "Entender aluguel, condomínio, garantias, multas e cancelamentos",
          "Reconhecer quando buscar Procon, Defensoria, advogado ou outro especialista"
        ]
      },
      {
        title: "Saúde, autocuidado e emergências",
        items: [
          "Manter higiene, sono, alimentação, exercício e saúde bucal",
          "Agendar consultas e exames preventivos e organizar receitas e histórico médico",
          "Usar medicamentos apenas com orientação e entender dose, horário e validade",
          "Montar kit de primeiros socorros e saber agir em cortes, queimaduras e engasgos",
          "Reconhecer sinais de urgência e saber acionar SAMU, Bombeiros e contatos de emergência",
          "Cuidar da saúde mental, perceber limites e procurar apoio profissional",
          "Conhecer prevenção de ISTs, contracepção, consentimento e cuidados sexuais"
        ]
      },
      {
        title: "Relacionamentos e convivência",
        items: [
          "Comunicar necessidades e sentimentos com clareza, respeito e escuta",
          "Estabelecer limites, aceitar um não e respeitar consentimento",
          "Conversar sobre dinheiro, tarefas, expectativas, sexo e futuro numa parceria",
          "Resolver conflitos sem humilhar, ameaçar, manipular ou fugir do problema",
          "Reconhecer relações abusivas e saber buscar uma rede de apoio",
          "Cultivar família, amizades, comunidade e tempo de qualidade",
          "Pedir desculpas, reparar erros e encerrar relações com maturidade"
        ]
      },
      {
        title: "Carro, moto e transporte",
        items: [
          "Conhecer documentos, licenciamento, seguro, multas e responsabilidades do veículo",
          "Verificar combustível, óleo, água, pneus, luzes, bateria e painel",
          "Calibrar pneus, trocar pneu com segurança e saber quando chamar assistência",
          "Seguir o plano de revisão e entender manutenção preventiva e sinais de defeito",
          "Agir em pane ou acidente, sinalizar o local e registrar as informações necessárias",
          "Planejar rota, estacionamento, pedágios e custo real do transporte",
          "Usar transporte público, aplicativos, bicicleta e caminhada com segurança"
        ]
      },
      {
        title: "Trabalho e vida profissional",
        items: [
          "Criar currículo e portfólio, procurar vagas e se preparar para entrevistas",
          "Comunicar andamento, riscos, dúvidas e resultados no trabalho",
          "Organizar tarefas, prazos, arquivos, reuniões e aprendizado contínuo",
          "Entender salário, benefícios, férias, impostos e direitos trabalhistas",
          "Negociar remuneração e limites e construir uma rede profissional",
          "Manter postura ética, documentar acordos e planejar mudanças de carreira"
        ]
      },
      {
        title: "Tecnologia e segurança digital",
        items: [
          "Usar senhas únicas, gerenciador de senhas e autenticação em dois fatores",
          "Fazer backup e organizar fotos, arquivos, e-mails e contas importantes",
          "Reconhecer phishing, golpes, links suspeitos e engenharia social",
          "Configurar privacidade, atualizações e bloqueio dos dispositivos",
          "Usar editor de texto, planilhas, videoconferência e serviços digitais essenciais",
          "Planejar o que acontece com contas e dados digitais numa emergência"
        ]
      },
      {
        title: "Segurança e imprevistos",
        items: [
          "Ter contatos de emergência, cópias de documentos, lanterna e itens essenciais",
          "Saber o que fazer em incêndio, enchente, falta de energia, vazamento de gás e invasão",
          "Conhecer rotas de saída e números de emergência do lugar onde vive",
          "Evitar riscos domésticos e avaliar situações antes de tentar resolver sozinho",
          "Ter um plano para perda ou roubo de celular, carteira, cartões e documentos"
        ]
      },
      {
        title: "Viagens, lazer e vida em sociedade",
        items: [
          "Planejar viagem, orçamento, documentos, hospedagem, deslocamento e seguro",
          "Fazer mala adequada e cuidar da segurança em lugares desconhecidos",
          "Receber visitas, ser um bom hóspede e praticar etiqueta básica à mesa e em público",
          "Acompanhar notícias por fontes confiáveis e entender deveres cívicos básicos",
          "Construir hobbies, descanso e lazer sem comprometer saúde ou finanças",
          "Cuidar do meio ambiente próximo: consumo, descarte, reciclagem e uso consciente"
        ]
      }
    ]
  },
  {
    key: "b7web-fullstack",
    icon: "Learning",
    label: "Fullstack com IA — B7Web",
    shortLabel: "B7Web",
    color: "#c084fc",
    bg: "rgba(192, 132, 252, 0.12)",
    time: "23/11/2026 a 17/01/2027",
    note: "Consolide Full Stack com foco em Backend e Engenharia de Software. São 8 semanas, com 1 hora por dia útil e 40 horas planejadas para uma formação seletiva.",
    items: [],
    references: [
      "📈 Marcos do prazo: 23/11 · início (0/31); 06/12 · 25% (13/31); 20/12 · 50% (19/31); 03/01 · 75% (24/31); 17/01 · 100% (31/31). Os percentuais indicam o tempo transcorrido.",
      "🗓️ Segunda e terça: teoria. Quarta: implementação. Quinta: continuação dos módulos. Sexta: revisão. Sábado: recuperação opcional, inclusive nas semanas de festas. Domingo: descanso.",
      "🤖 Use IA para planejar, desenvolver, investigar erros, testar e documentar. Entenda e valide o código gerado. Use dados fictícios nos exercícios.",
      "📌 Mantenha a B7Web como formação principal. Revise rapidamente assuntos dominados, priorize Backend, testes e arquitetura e estude temas externos conforme a demanda profissional. Marque os módulos após validar o aprendizado.",
      "🔜 A partir de 18/01/2027: Backend avançado → NestJS → Microsserviços → AWS e Serverless → Kubernetes e DevOps → System Design → Liderança Técnica."
    ],
    referenceGroups: [
      {
        title: "🟦 Semana 1 — Fundamentos | 23/11 a 29/11",
        note: "Entrega prática: consumir uma API com TypeScript e tratar falhas de requisição.",
        items: [
          "01 — Ambiente + HTML + CSS + Landing Page (revisão)",
          "02 — Lógica e algoritmos (revisão)",
          "03 — Fundamentos JS + DOM + Lista de Tarefas (revisão)",
          "04 — Git + GitHub (revisão)",
          "05 — JS Avançado: Fetch, Async/Await e Timers",
          "06 — Node, NPM e TypeScript",
          "07 — Projeto: App de Clima"
        ]
      },
      {
        title: "⚛️ Semana 2 — React | 30/11 a 06/12",
        note: "Entrega prática: implementar gerenciamento de estado e histórico de mensagens.",
        items: [
          "08 — Fundamentos React",
          "09 — State, Effects e Listas Dinâmicas em React",
          "10 — TailwindCSS",
          "11 — Projeto: Chat Offline",
          "12 — Context API + Zustand",
          "13 — Projeto: Chat Offline Multi-Conversa"
        ]
      },
      {
        title: "🐳 Semana 3 — Backend e Docker | 07/12 a 13/12",
        note: "Entrega prática: executar uma API e um banco PostgreSQL localmente.",
        items: ["14 — Node + Express (rotas e controllers)", "15 — Docker + PostgreSQL + DBeaver"]
      },
      {
        title: "🗄️ Semana 4 — Banco de dados | 14/12 a 20/12",
        note: "Entrega prática: modelar tabelas e implementar uma API CRUD com validação.",
        items: [
          "16 — Planejamento de DB (SQL estrutural)",
          "17 — Uso de DB (SELECT, WHERE, JOIN, COUNT, SUBQUERY, UPDATE, DELETE)",
          "18 — DrizzleORM + Projeto: API de contatos",
          "19 — Zod + validação"
        ]
      },
      {
        title: "🔐 Semana 5 — Segurança e testes | 21/12 a 27/12",
        note: "Entrega prática: proteger endpoints e testar cenários de sucesso e falha.",
        items: [
          "20 — Autenticação e Autorização",
          "21 — TDD + testes Unitários e de Integração",
          "22 — Projeto: API de blog (spec-driven + TDD)"
        ]
      },
      {
        title: "🏗️ Semana 6 — Arquitetura | 28/12 a 03/01",
        note: "Entrega prática: separar responsabilidades e justificar decisões arquiteturais.",
        items: ["23 — Clean Architecture / Layered / SOLID", "24 — Repository Pattern, Use Cases, DTO"]
      },
      {
        title: "📨 Semana 7 — Produção e mensageria | 04/01 a 10/01",
        note: "Entrega prática: implementar uma fila, simular uma falha e investigar pelos logs.",
        items: [
          "25 — Error handling global + logging",
          "26 — Projeto: Refatorar projeto anterior + likes e replies",
          "27 — Upload + imagem + e-mail",
          "28 — Queues (Redis + BullMQ)"
        ]
      },
      {
        title: "🏁 Semana 8 — Integração Full Stack | 11/01 a 17/01",
        note: "Entrega prática: integrar a aplicação, testar o fluxo completo e usar pagamentos em ambiente de teste.",
        items: [
          "29 — Projeto: Frontend + Backend (integração do projeto anterior)",
          "30 — Integração a pagamentos (Stripe)",
          "31 — Testes E2E (Playwright)"
        ]
      },
      {
        title: "✅ Checklist de consolidação final",
        items: [
          "Construir uma API REST com TypeScript e Express.",
          "Integrar React com o Backend.",
          "Modelar e consultar um banco relacional.",
          "Executar a aplicação com Docker.",
          "Implementar validação, autenticação e autorização.",
          "Aplicar SOLID e separação de responsabilidades.",
          "Escrever testes unitários, de integração e E2E.",
          "Implementar logging e tratamento de erros.",
          "Trabalhar com Redis e filas.",
          "Investigar uma falha simulada e documentar a causa.",
          "Explicar as decisões técnicas do projeto."
        ]
      }
    ]
  },
  {
    key: "growth",
    icon: "Learning",
    label: "Almoço & Aulas de Crescimento",
    shortLabel: "Almoço",
    color: "#b57bee",
    bg: "rgba(181, 123, 238, 0.12)",
    time: "12:00-13:30",
    note: "Alimentação, recuperação e apenas uma aula de crescimento por dia, alternando as trilhas para evitar sobrecarga.",
    days: weekdays,
    items: [
      { label: "Almoçar com tranquilidade" },
      { label: "Descansar e desacelerar após a refeição" },
      { label: "Segunda — Aula de YouTube e criação de conteúdo", days: [1] },
      { label: "Terça — Aula de investimentos e finanças pessoais", days: [2] },
      { label: "Quarta — Aula de marketing digital e posicionamento", days: [3] },
      { label: "Quinta — Aula de YouTube e criação de conteúdo", days: [4] },
      { label: "Sexta — Aula leve de investimentos ou revisão", days: [5] }
    ]
  },
  {
    key: "projects-meetings",
    icon: "Admin",
    label: "Reuniões & Projetos Práticos",
    shortLabel: "Projetos",
    color: "#f59e0b",
    bg: "rgba(245, 158, 11, 0.12)",
    time: "13:30-16:00",
    days: weekdays,
    note: "Terça a quinta concentram a prática mais intensa. Segunda e sexta ficam voltadas a alinhamento, organização e fechamento leve.",
    items: [
      { label: "Participar das reuniões agendadas no Google Calendar" },
      { label: "Avançar em projetos pessoais ou laboratórios dos cursos", days: focusedWeekdays },
      { label: "Segunda — Organizar a semana e definir próximos passos", days: [1] },
      { label: "Sexta — Fechar pendências e revisar a semana", days: [5] }
    ]
  },
  {
    key: "transition",
    icon: "Coffee",
    label: "Intervalo & Transição",
    shortLabel: "Intervalo",
    color: "#2dd4bf",
    bg: "rgba(45, 212, 191, 0.12)",
    time: "17:00-18:00",
    days: weekdays,
    note: "Pausa curta para recuperar energia e preparar o restante do dia.",
    items: [
      { label: "Fazer um lanche pré-treino leve e nutritivo" },
      { label: "Hidratar-se adequadamente" },
      { label: "Preparar roupas e mochila da academia" }
    ]
  },
  {
    key: "evening",
    icon: "Night",
    label: "Jantar & Encerramento do Dia",
    shortLabel: "Noite",
    color: "#818cf8",
    bg: "rgba(129, 140, 248, 0.12)",
    time: "19:30-21:00",
    days: weekdays,
    note: "Encerramento consciente para reduzir estímulos e preparar o sono.",
    items: [
      { label: "Jantar de forma leve e nutritiva" },
      { label: "Tomar um banho relaxante" },
      { label: "Conferir o checklist diário no Minha Rotina" },
      { label: "Desligar telas luminosas e iniciar a desaceleração" }
    ]
  },
  {
    key: "sleep",
    icon: "Night",
    label: "Sono",
    shortLabel: "Sono",
    color: "#6366f1",
    bg: "rgba(99, 102, 241, 0.12)",
    time: "21:00-05:00",
    days: weekdays,
    note: "Oito horas completas de sono, das 21:00 às 05:00 do dia seguinte.",
    items: [
      { label: "Dormir no horário planejado" }
    ]
  }
];

export function getVisibleItems(section: RoutineSection, date = new Date()) {
  const weekday = date.getDay() as Weekday;
  if (section.days && !section.days.includes(weekday)) return [];
  return section.items
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => !item.days || item.days.includes(weekday));
}

export function hasScheduledItems(section: RoutineSection, date = new Date()) {
  return getVisibleItems(section, date).length > 0;
}

export function getSectionScheduleLabel(section: RoutineSection) {
  if (isReferenceSection(section)) return "referência";
  const days = section.days ?? uniqueDays(section.items.flatMap((item) => item.days ?? []));
  if (!days.length) return "todos os dias";
  if (isSameDays(days, weekdays)) return "segunda a sexta";
  return days.map((day) => ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"][day]).join(", ");
}

export function isReferenceSection(section: RoutineSection) {
  return section.items.length === 0 && Boolean(section.references?.length || section.referenceGroups?.length);
}

const routineSectionEmoji: Record<string, string> = {
  personal: "☕",
  english: "🇬🇧",
  "english-guide": "🇬🇧",
  work: "💻",
  "technical-study": "🧑‍💻",
  "programming-study": "📚",
  career: "🚀",
  "professional-roadmap": "🧭",
  "house-cleaning": "🧹",
  health: "💪",
  "functional-life": "🏠",
  growth: "📈",
  "projects-meetings": "🗓️",
  transition: "🥤",
  evening: "🌙",
  sleep: "😴"
};

export function getRoutineSectionEmoji(section: Pick<RoutineSection, "key">) {
  return routineSectionEmoji[section.key] ?? "📌";
}

export const trackedRoutineSections = routineSections
  .filter((section) => !isReferenceSection(section))
  .sort((left, right) => getStartMinutes(left.time) - getStartMinutes(right.time));
export const routineReferenceSections: RoutineSection[] = routineSections.flatMap((section) => {
  if (section.key === "english" && section.referenceGroups?.length) {
    return [{
      ...section,
      key: "english-guide",
      label: section.guideLabel ?? "Guia de Inglês",
      shortLabel: "Guia Inglês",
      time: "guia permanente",
      note: "Marque o que você já domina. Os itens desmarcados mostram o que ainda precisa aprender e não entram no progresso da rotina.",
      guideLabel: undefined,
      days: undefined,
      items: []
    }];
  }

  return isReferenceSection(section) ? [section] : [];
});

function uniqueDays(days: Weekday[]) {
  return [...new Set(days)].sort();
}

function getStartMinutes(time: string) {
  const match = /^(\d{2}):(\d{2})/.exec(time);
  return match ? Number(match[1]) * 60 + Number(match[2]) : Number.POSITIVE_INFINITY;
}

function isSameDays(a: Weekday[], b: Weekday[]) {
  return a.length === b.length && a.every((day, index) => day === b[index]);
}

// Version only guides whose content was replaced, so index-based checks from an
// earlier curriculum cannot mark unrelated competencies as mastered.
export function getGuideProgressKey(section: RoutineSection) {
  return section.referenceVersion ? `${section.key}:${section.referenceVersion}` : section.key;
}
