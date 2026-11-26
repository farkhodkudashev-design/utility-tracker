export const formatCurrency = (amount) => {
  return (
    new Intl.NumberFormat('ru-RU', {
      maximumFractionDigits: 0,
    }).format(Math.round(amount || 0)) + ' сум'
  );
};

export const formatNumber = (num) => {
  return new Intl.NumberFormat('ru-RU', {
    maximumFractionDigits: 2,
  }).format(num || 0);
};

export const getCurrentMonthKey = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
};

export const formatMonthLabel = (monthKey) => {
  if (!monthKey) return '';
  const [year, month] = monthKey.split('-');
  const date = new Date(Number(year), Number(month) - 1, 1);
  const label = date.toLocaleDateString('ru-RU', {
    month: 'long',
    year: 'numeric',
  });
  return label.charAt(0).toUpperCase() + label.slice(1);
};

export const formatShortDate = (isoDate) => {
  if (!isoDate) return '—';
  return new Date(isoDate).toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};
