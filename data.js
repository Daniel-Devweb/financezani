// ==============================
// MÓDULOS DE EDUCAÇÃO FINANCEIRA
// ==============================

const modulesData = [
  {
    id: 1,
    title: "Introdução às Finanças Pessoais",
    description: "Aprenda o básico sobre como gerenciar seu dinheiro e criar um orçamento pessoal.",
    requiredScore: 40,
    unlocked: true,
    lessons: [
      {
        content: `
          <div class="lesson-text">
            <p>As finanças pessoais são a base da sua estabilidade econômica. Aprender a cuidar do seu dinheiro é o primeiro passo para conquistar liberdade financeira.</p>
            <p>Você aprenderá a controlar seus gastos, entender seus hábitos de consumo e estabelecer metas financeiras realistas.</p>
          </div>
        `
      }
    ],
    exercises: [
      {
        question: "Qual é o primeiro passo para organizar as finanças pessoais?",
        options: [
          "Anotar receitas e despesas",
          "Investir em ações",
          "Aumentar os gastos mensais",
          "Evitar qualquer forma de poupança"
        ],
        correct: 0,
        explanation: "Registrar receitas e despesas é essencial para entender para onde o dinheiro está indo."
      },
      {
        question: "O que significa viver dentro do orçamento?",
        options: [
          "Gastar mais do que ganha",
          "Gastar menos do que ganha",
          "Não planejar as despesas",
          "Depender do cartão de crédito"
        ],
        correct: 1,
        explanation: "Viver dentro do orçamento significa gastar menos do que se ganha, garantindo sobras para poupança."
      }
    ]
  },

  {
    id: 2,
    title: "Educação Financeira Pessoal",
    description: "Aprenda a planejar, poupar e investir com inteligência para conquistar sua independência financeira.",
    requiredScore: 70,
    unlocked: false,
    lessons: [
      {
        content: `
          <div class="lesson-text">
            <h3>Conceito de Educação Financeira</h3>
            <p>Educação financeira é a habilidade de entender e aplicar conceitos que ajudam a lidar melhor com o dinheiro. 
            Isso inclui saber planejar, economizar, investir e evitar dívidas desnecessárias.</p>
          </div>
        `
      },
      {
        content: `
          <div class="lesson-text">
            <h3>Planejamento e Controle</h3>
            <p>Planejar é definir metas de curto, médio e longo prazo. Controlar é acompanhar os resultados e ajustar quando necessário.</p>
            <ul>
              <li>Crie metas realistas e alcançáveis.</li>
              <li>Reserve parte da renda para emergências.</li>
              <li>Evite gastos impulsivos.</li>
            </ul>
          </div>
        `
      },
      {
        content: `
          <div class="lesson-text">
            <h3>Investimentos e Futuro</h3>
            <p>O investimento é a aplicação do seu dinheiro para gerar rendimentos futuros. 
            É importante diversificar entre diferentes tipos de investimentos para reduzir riscos.</p>
          </div>
        `
      }
    ],
    exercises: [
      {
        question: "O que é educação financeira?",
        options: [
          "Estudo sobre economia global",
          "Habilidade de gerir bem o dinheiro e tomar decisões conscientes",
          "Um tipo de investimento em imóveis",
          "Um curso de contabilidade"
        ],
        correct: 1,
        explanation: "Educação financeira é o aprendizado sobre como administrar bem o dinheiro e tomar decisões responsáveis."
      },
      {
        question: "Qual o ideal de reserva de emergência recomendada?",
        options: [
          "Equivalente a 6 meses de despesas",
          "Apenas 1 mês de despesas",
          "Nenhuma reserva é necessária",
          "Mais de 2 anos de despesas"
        ],
        correct: 0,
        explanation: "Uma boa reserva deve cobrir pelo menos 6 meses do seu custo de vida."
      },
      {
        question: "O que significa diversificar investimentos?",
        options: [
          "Aplicar em vários tipos de ativos para reduzir risco",
          "Investir todo o dinheiro em um único tipo de aplicação",
          "Evitar qualquer tipo de investimento",
          "Aplicar apenas em imóveis"
        ],
        correct: 0,
        explanation: "Diversificar é uma estratégia que reduz o risco total ao investir em diferentes tipos de ativos."
      },
      {
        question: "Qual dessas práticas é mais saudável financeiramente?",
        options: [
          "Usar o cartão de crédito para cobrir gastos fixos",
          "Registrar despesas e planejar metas de economia",
          "Evitar planejar e gastar livremente",
          "Pedir empréstimos para despesas diárias"
        ],
        correct: 1,
        explanation: "Anotar despesas e planejar metas é a base de uma boa saúde financeira."
      },
      {
        question: "Por que é importante ter metas financeiras?",
        options: [
          "Para manter um foco claro e evitar gastos impulsivos",
          "Para gastar todo o dinheiro em lazer",
          "Para aumentar o uso do crédito",
          "Para evitar poupar"
        ],
        correct: 0,
        explanation: "Metas financeiras dão direção ao seu planejamento e ajudam a priorizar decisões."
      }
    ]
  },

  {
    id: 3,
    title: "Planejamento Familiar e Investimentos",
    description: "Aprenda a gerenciar as finanças da família e investir de forma segura.",
    requiredScore: 70,
    unlocked: false,
    lessons: [
      {
        content: `
          <div class="lesson-text">
            <h3>Orçamento Familiar</h3>
            <p>Um orçamento familiar ajuda todos a participarem do controle das finanças, garantindo equilíbrio e segurança financeira.</p>
          </div>
        `
      }
    ],
    exercises: [
      {
        question: "Por que é importante um orçamento familiar?",
        options: [
          "Porque ajuda a planejar despesas e evitar dívidas.",
          "Porque aumenta o consumo.",
          "Porque elimina a necessidade de controle.",
          "Porque reduz a poupança."
        ],
        correct: 0,
        explanation: "O orçamento familiar cria clareza sobre os gastos e facilita o alcance de objetivos comuns."
      }
    ]
  }
];