export const CATEGORIES = [
  { id: 'an', label: 'Ăn uống' },
  { id: 'di', label: 'Đi lại' },
  { id: 'o', label: 'Ở' },
  { id: 've', label: 'Vé & tham quan' },
  { id: 'khac', label: 'Khác' },
];

export function categoryLabel(id) {
  return CATEGORIES.find((c) => c.id === id)?.label || 'Khác';
}