const categories: Record<string, string> = {
  "food": "Alimentação", "food delivery": "Entrega de comida", "bakeries": "Padarias", "coffee shops": "Cafeterias",
  "eating out": "Restaurantes e lanches", "restaurants": "Restaurantes e lanches",
  "restaurants and bars": "Restaurantes e bares", "food and drinks": "Alimentação",
  groceries: "Supermercado", supermarket: "Supermercado", shopping: "Compras", "online shopping": "Compras pela internet", "home improvement": "Manutenção da casa",
  "furniture": "Móveis", "household": "Itens para casa", "laundry": "Lavanderia",
  clothing: "Roupas e acessórios", "clothing and accessories": "Roupas e acessórios",
  "mutual funds": "Fundos de investimento", "fixed income": "Renda fixa",
  investments: "Investimentos", investment: "Investimentos", "investment income": "Rendimentos de investimentos",
  "investment withdrawal": "Resgate de investimentos", "investment redemption": "Resgate de investimentos",
  transfers: "Transferências", transfer: "Transferências", pix: "Pix",
  "same person transfer": "Transferência entre contas próprias", "internal transfer": "Transferência entre contas próprias",
  "credit card payment": "Pagamento de fatura", "credit card bill": "Pagamento de fatura",
  "credit card": "Cartão de crédito", "credit card refund": "Estorno", refund: "Estorno",
  salary: "Salário", salaries: "Salário", wages: "Salário", income: "Outras receitas",
  "retirement income": "Aposentadoria", "other income": "Outras receitas",
  rent: "Aluguel", housing: "Moradia", home: "Casa", utilities: "Contas da casa",
  electricity: "Energia elétrica", water: "Água", internet: "Internet", telephone: "Telefone",
  transportation: "Transporte", transport: "Transporte", fuel: "Combustível",
  "public transportation": "Transporte público", "taxi and ride sharing": "Táxi e transporte por aplicativo",
  entertainment: "Lazer", leisure: "Lazer", travel: "Viagens", education: "Educação",
  health: "Saúde", healthcare: "Saúde", pharmacy: "Farmácia", fitness: "Academia",
  insurance: "Seguros", taxes: "Impostos", fees: "Tarifas", "bank fees": "Tarifas bancárias", "financial fees": "Tarifas financeiras", "interest": "Juros", "interest income": "Receita de juros",
  "income taxes": "Imposto de renda", "bills and utilities": "Contas da casa",
  loans: "Empréstimos", loan: "Empréstimos", "loan payment": "Pagamento de empréstimo",
  "cash withdrawal": "Saque em dinheiro", subscriptions: "Assinaturas",
  "digital services": "Serviços digitais", "online services": "Serviços digitais",
  "personal care": "Cuidados pessoais", gifts: "Presentes", donations: "Doações",
  pets: "Animais de estimação", electronics: "Eletrônicos", services: "Serviços",
  "other expenses": "Outras despesas", others: "Outros", other: "Outros",
  unknown: "Sem categoria", "uncategorized": "Sem categoria"
};

export function categoryLabel(value: string, fromBank = false) {
  const trimmed = value.trim();
  const translated = categories[trimmed.toLowerCase()];
  if (translated) return translated;
  const knownPortuguese = Object.values(categories).some((label) => label.toLowerCase() === trimmed.toLowerCase())
    || /[áàâãéêíóôõúç]/i.test(trimmed);
  return fromBank && !knownPortuguese && trimmed ? "Outras movimentações" : trimmed;
}

export function bankStatusLabel(value: string) {
  return ({
    UPDATED: "Atualizado", UPDATING: "Atualizando", OUTDATED: "Desatualizado",
    LOGIN_ERROR: "Erro de acesso", WAITING_USER_INPUT: "Aguardando autorização",
    ACTIVE: "Ativo", PENDING: "Pendente", TOTAL_WITHDRAWAL: "Resgatado",
    POSTED: "Confirmado", CANCELLED: "Cancelado", DELETED: "Removido", ERROR: "Erro"
  } as Record<string, string>)[value] ?? "Não informado";
}
