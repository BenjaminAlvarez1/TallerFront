export const CATEGORY_COLORS = {
  Divisas: 'primary',
  'Índices Tributarios': 'secondary',
  'Inflación y Tasas': 'warning',
  Commodities: 'success',
  Criptomonedas: 'info',
};

export function getCategoryColor(category) {
  return CATEGORY_COLORS[category] || 'default';
}

export function getCategoryAvatarBg(category) {
  const color = CATEGORY_COLORS[category];
  return color ? `${color}.main` : 'grey.600';
}
