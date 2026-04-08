export type CategoryId = 'academia' | 'organizacao' | 'pjpt' | 'almoco' | 'faculdade' | 'ctf' | 'ingles' | 'lazer' | 'cinza' | 'azulEscuro' | 'verdeClaro' | 'roxoEscuro';

export interface Category {
  id: CategoryId;
  label: string;
  colorVar: string;
  textColor?: string;
}

export const CATEGORIES: Record<CategoryId, Category> = {
  'academia': { id: 'academia', label: 'Ciano', colorVar: 'var(--c-teal)' },
  'organizacao': { id: 'organizacao', label: 'Verde', colorVar: 'var(--c-green)' },
  'pjpt': { id: 'pjpt', label: 'Laranja', colorVar: 'var(--c-orange)' },
  'almoco': { id: 'almoco', label: 'Amarelo', colorVar: 'var(--c-yellow)' },
  'faculdade': { id: 'faculdade', label: 'Rosa', colorVar: 'var(--c-pink)' },
  'ctf': { id: 'ctf', label: 'Lilás', colorVar: 'var(--c-purple)' },
  'ingles': { id: 'ingles', label: 'Vermelho', colorVar: 'var(--c-red)' },
  'lazer': { id: 'lazer', label: 'Azul Claro', colorVar: 'var(--c-blue-light)' },
  'cinza': { id: 'cinza', label: 'Cinza', colorVar: 'var(--c-gray)' },
  'azulEscuro': { id: 'azulEscuro', label: 'Azul Escuro', colorVar: 'var(--c-dark-blue)', textColor: '#fff' },
  'verdeClaro': { id: 'verdeClaro', label: 'Verde Claro', colorVar: 'var(--c-light-green)' },
  'roxoEscuro': { id: 'roxoEscuro', label: 'Roxo Escuro', colorVar: 'var(--c-dark-purple)', textColor: '#fff' },
};

export interface Task {
  id: string;
  content: string;
  durationMinutes: number; // e.g. 60 for 1 hour
  categoryId: CategoryId;
  completed?: boolean;
  startTime?: string; // HH:mm
}

export interface PlannerColumn {
  id: string;
  title: string;
  taskIds: string[];
  startHour?: number;
  startMinute?: number;
}

export interface SpecialEvent {
  id: string;
  dateStr: string; // e.g. "09", "13", "14"
  title: string;
}

export interface PlannerSettings {
  startHour: number;
  startMinute: number;
  monthName?: string;
}

export interface PlannerData {
  tasks: Record<string, Task>;
  columns: Record<string, PlannerColumn>;
  events: SpecialEvent[];
  settings?: PlannerSettings;
}

// Based on the image layout
const defaultTasks: Record<string, Task> = {
  't1': { id: 't1', content: 'Academia', durationMinutes: 120, categoryId: 'academia' },
  't2': { id: 't2', content: 'Organização Pessoal', durationMinutes: 60, categoryId: 'organizacao' },
  't3': { id: 't3', content: '(PJPT)', durationMinutes: 120, categoryId: 'pjpt' },
  't4': { id: 't4', content: 'Almoço e descanso', durationMinutes: 60, categoryId: 'almoco' },
  't5': { id: 't5', content: 'Faculdade', durationMinutes: 90, categoryId: 'faculdade' },
  't6': { id: 't6', content: 'CTF', durationMinutes: 90, categoryId: 'ctf' },
  't7': { id: 't7', content: 'Inglês', durationMinutes: 60, categoryId: 'ingles' },
  't8': { id: 't8', content: 'Lazer', durationMinutes: 150, categoryId: 'lazer' },
  't9': { id: 't9', content: 'Lazer 2', durationMinutes: 120, categoryId: 'lazer' },
};

export const INITIAL_DATA: PlannerData = {
  tasks: defaultTasks,
  columns: {
    'col-sun': { id: 'col-sun', title: 'SUN', taskIds: [] },
    'col-mon': { id: 'col-mon', title: 'MON', taskIds: ['t1', 't2', 't3', 't4', 't5', 't6', 't7', 't8', 't9'] }, // Just simulating MON
    'col-tue': { id: 'col-tue', title: 'TUE', taskIds: [] },
    'col-wed': { id: 'col-wed', title: 'WED', taskIds: [] },
    'col-thu': { id: 'col-thu', title: 'THU', taskIds: [] },
    'col-fri': { id: 'col-fri', title: 'FRI', taskIds: [] },
    'col-sat': { id: 'col-sat', title: 'SAT', taskIds: [] },
    'col-backlog': { id: 'col-backlog', title: 'BACKLOG', taskIds: [] }
  },
  events: [
    { id: 'e1', dateStr: '09', title: 'AWS Skills Centers: ...' },
    { id: 'e2', dateStr: '13', title: 'AI-Based Breach and Attack...' },
  ]
};
