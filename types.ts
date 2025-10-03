export enum Category {
  LIVING = 'living',
  COCINA = 'cocina',
  DORMITORIO_PRINCIPAL = 'dormitorio_principal',
  DORMITORIO_PIPE = 'dormitorio_pipe',
  BANO = 'bano',
  COMEDOR = 'comedor',
  LAVANDERIA = 'lavanderia',
  TERRAZA_1 = 'terraza_1',
  TERRAZA_2 = 'terraza_2',
  OTROS = 'otros',
}

export enum Importance {
  HIGH = 'alta',
  MEDIUM = 'media',
  LOW = 'baja',
}

export interface ChecklistItem {
  id: string;
  name: string;
  category: Category;
  price: number;
  importance: Importance;
  completed: boolean;
  addedBy: string;
  addedDate: string;
  completedBy: string | null;
  completedDate: string | null;
}

export type Filter = 'all' | 'pending' | 'completed' | Category;

export interface PredefinedItem {
  name: string;
  importance: Importance;
}

export interface PredefinedCategory {
  category: Category;
  items: PredefinedItem[];
}