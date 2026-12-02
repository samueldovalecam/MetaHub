import { IndicatorUnit } from '../types';

// Modelos prontos: indicador + ações sugeridas. A contribuição de cada ação é
// uma fatia (share) da distância entre o valor de hoje e a meta, então serve
// para qualquer tamanho de empresa. As fatias de cada modelo somam 1.

export interface TemplateAction {
  title: string;
  description: string;
  share: number;
}

export interface IndicatorTemplate {
  id: string;
  title: string;
  description: string;
  unit: IndicatorUnit;
  hint: string; // ajuda para preencher os valores
  actions: TemplateAction[];
}

export interface TemplateSegment {
  id: string;
  label: string;
  templates: IndicatorTemplate[];
}

export const TEMPLATE_SEGMENTS: TemplateSegment[] = [
  {
    id: 'varejo',
    label: 'Comércio / loja',
    templates: [
      {
        id: 'varejo-faturamento',
        title: 'Faturamento mensal',
        description: 'Total vendido no mês',
        unit: 'currency',
        hint: 'Use o faturamento do último mês como valor atual.',
        actions: [
          { title: 'Campanha para clientes antigos', description: 'Mandar oferta pelo WhatsApp para quem já comprou', share: 0.3 },
          { title: 'Criar kits e combos', description: 'Juntar produtos que vendem juntos para aumentar o ticket', share: 0.25 },
          { title: 'Programa de indicação', description: 'Desconto para quem indicar um novo cliente', share: 0.2 },
          { title: 'Postar produtos 3x por semana', description: 'Instagram e status do WhatsApp com preço e chamada para comprar', share: 0.25 },
        ],
      },
      {
        id: 'varejo-ticket',
        title: 'Ticket médio',
        description: 'Valor médio de cada venda',
        unit: 'currency',
        hint: 'Ticket médio = faturamento do mês ÷ número de vendas.',
        actions: [
          { title: 'Oferecer produto complementar no caixa', description: 'Lista de 5 itens para sugerir em toda venda', share: 0.4 },
          { title: 'Montar combos com desconto', description: 'Leve 2 ou 3 itens com preço menor que separado', share: 0.35 },
          { title: 'Treinar a equipe em venda adicional', description: 'Conversa de 30 minutos com exemplos práticos', share: 0.25 },
        ],
      },
    ],
  },
  {
    id: 'alimentacao',
    label: 'Alimentação (restaurante, padaria…)',
    templates: [
      {
        id: 'alimentacao-faturamento',
        title: 'Faturamento mensal',
        description: 'Total vendido no mês (salão + delivery)',
        unit: 'currency',
        hint: 'Use o faturamento do último mês como valor atual.',
        actions: [
          { title: 'Lançar prato executivo ou combo', description: 'Opção de preço fechado para o almoço', share: 0.3 },
          { title: 'Reforçar o delivery', description: 'Cardápio atualizado nos apps e no WhatsApp', share: 0.3 },
          { title: 'Cartão fidelidade', description: 'A cada 10 refeições, 1 grátis', share: 0.2 },
          { title: 'Promoção nos dias mais fracos', description: 'Ação específica para o dia de menor movimento', share: 0.2 },
        ],
      },
      {
        id: 'alimentacao-cmv',
        title: 'Custo da mercadoria (CMV)',
        description: 'Quanto do faturamento vai para insumos',
        unit: 'percent',
        hint: 'CMV % = gasto com insumos ÷ faturamento × 100. Meta: reduzir.',
        actions: [
          { title: 'Fazer ficha técnica dos pratos', description: 'Quantidade e custo de cada ingrediente por prato', share: 0.4 },
          { title: 'Renegociar com fornecedores', description: 'Cotar com pelo menos 3 fornecedores os 10 itens mais caros', share: 0.3 },
          { title: 'Controlar o desperdício', description: 'Anotar o que vai para o lixo por 2 semanas e agir nos maiores', share: 0.3 },
        ],
      },
    ],
  },
  {
    id: 'servicos',
    label: 'Serviços (clínica, escritório, salão, oficina…)',
    templates: [
      {
        id: 'servicos-clientes',
        title: 'Clientes novos por mês',
        description: 'Quantos clientes novos fecharam no mês',
        unit: 'number',
        hint: 'Conte os clientes novos do último mês.',
        actions: [
          { title: 'Pedir indicação aos clientes atuais', description: 'Mensagem pedindo 1 indicação após cada serviço entregue', share: 0.35 },
          { title: 'Atualizar o Google Meu Negócio', description: 'Fotos, horários e pedir avaliações aos clientes', share: 0.3 },
          { title: 'Fechar 2 parcerias', description: 'Negócios que atendem o mesmo cliente e podem indicar você', share: 0.35 },
        ],
      },
      {
        id: 'servicos-faturamento',
        title: 'Faturamento mensal',
        description: 'Total recebido no mês',
        unit: 'currency',
        hint: 'Use o faturamento do último mês como valor atual.',
        actions: [
          { title: 'Criar plano mensal (recorrente)', description: 'Pacote com preço fixo por mês para clientes frequentes', share: 0.4 },
          { title: 'Oferecer serviço extra aos clientes atuais', description: 'Lista de clientes e o que mais pode ser vendido a cada um', share: 0.3 },
          { title: 'Prospecção ativa semanal', description: 'Contatar 10 possíveis clientes por semana', share: 0.3 },
        ],
      },
    ],
  },
  {
    id: 'geral',
    label: 'Qualquer negócio',
    templates: [
      {
        id: 'geral-despesas',
        title: 'Despesas mensais',
        description: 'Total de gastos fixos e variáveis no mês',
        unit: 'currency',
        hint: 'Some os gastos do último mês. Meta: reduzir.',
        actions: [
          { title: 'Revisar contratos e assinaturas', description: 'Cancelar o que não é usado (sistemas, planos, serviços)', share: 0.4 },
          { title: 'Renegociar com fornecedores', description: 'Pedir desconto ou prazo maior nos 5 maiores gastos', share: 0.35 },
          { title: 'Cortar desperdícios', description: 'Energia, material, retrabalho: escolher 3 pontos e agir', share: 0.25 },
        ],
      },
      {
        id: 'geral-margem',
        title: 'Margem de lucro',
        description: 'Quanto sobra de cada R$ 100 vendidos',
        unit: 'percent',
        hint: 'Margem % = lucro ÷ faturamento × 100.',
        actions: [
          { title: 'Revisar a tabela de preços', description: 'Conferir custo de cada produto/serviço e ajustar o preço', share: 0.5 },
          { title: 'Reduzir os 3 maiores custos', description: 'Atacar os gastos que mais pesam no resultado', share: 0.5 },
        ],
      },
    ],
  },
];

export const findTemplate = (id: string): IndicatorTemplate | undefined =>
  TEMPLATE_SEGMENTS.flatMap(s => s.templates).find(t => t.id === id);
