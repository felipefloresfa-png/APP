import { Category } from './types';

export const CATEGORIES_ORDER: Category[] = [
  Category.LIVING,
  Category.COCINA,
  Category.COMEDOR,
  Category.DORMITORIO_PRINCIPAL,
  Category.DORMITORIO_PIPE,
  Category.BANO,
  Category.LAVANDERIA,
  Category.TERRAZA_1,
  Category.TERRAZA_2,
  Category.OTROS,
];

export const CATEGORY_DETAILS: Record<Category, { name: string; emoji: string }> = {
  [Category.LIVING]: { name: 'Living', emoji: '🛋️' },
  [Category.COCINA]: { name: 'Cocina', emoji: '🍳' },
  [Category.DORMITORIO_PRINCIPAL]: { name: 'Dormitorio Principal', emoji: '🛏️' },
  [Category.DORMITORIO_PIPE]: { name: 'Dormitorio Pipe', emoji: '🛌' },
  [Category.BANO]: { name: 'Baño', emoji: '🛁' },
  [Category.COMEDOR]: { name: 'Comedor', emoji: '🍽️' },
  [Category.LAVANDERIA]: { name: 'Lavandería', emoji: '🧺' },
  [Category.TERRAZA_1]: { name: 'Terraza 1', emoji: '☀️' },
  [Category.TERRAZA_2]: { name: 'Terraza 2', emoji: '🪴' },
  [Category.OTROS]: { name: 'Otros', emoji: '📦' },
};