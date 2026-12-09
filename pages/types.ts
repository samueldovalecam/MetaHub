
export type PlanType = 'free' | 'basic';
export type IndicatorUnit = 'number' | 'percent' | 'currency';

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
  responsible: string; // Required field for responsible person
  deadline?: string; // Optional date
}

export interface ActionItem {
  id: string;
  title: string;
  description?: string; // Optional description
  responsible: string; // Required field for responsible person
  deadline?: string; // Optional date string (YYYY-MM-DD)
  completed: boolean;
  completedAt?: string; // Date when the action was completed
  contribution: number; // The "weight" or value this action adds
  subTasks: SubTask[];
}

// Resultado real lançado pelo usuário em uma data.
export interface Measurement {
  id: string;
  value: number;
  measuredAt: string; // AAAA-MM-DD
  note?: string;
  createdAt: string;
}

export interface Indicator {
  id: string;
  title: string;
  description?: string; // Optional description
  unit: IndicatorUnit;
  initialValue: number; // The starting value set by the user
  // Último resultado real registrado; sem registros, valor inicial + ações concluídas.
  currentValue: number;
  // O que as ações concluídas previam: valor inicial + soma das contribuições.
  plannedValue: number;
  targetValue: number;
  targetDate?: string; // Prazo da meta (AAAA-MM-DD)
  startDate: string; // Data de criação do indicador (AAAA-MM-DD)
  measurements: Measurement[]; // Mais recente primeiro
  actions: ActionItem[];
  // Quando o dono conferiu o resultado depois de fazer todas as tarefas (PDCA: checar).
  conferidoEm?: string;
}

export interface UserProfile {
  name: string;
  email: string;
  phone?: string;
  plan: PlanType;
  whatsappNotifications: boolean;
  weeklySummary: boolean; // resumo semanal por e-mail
}
