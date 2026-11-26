export const RESOURCE_CONFIG = {
  electricity: {
    id: 'electricity',
    name: 'Электричество',
    unit: 'кВт·ч',
    icon: '⚡',
    color: '#fbbf24',
    bgGlow: 'rgba(251, 191, 36, 0.14)',
    defaultTariff: 450,
    isFixed: false,
  },
  coldWater: {
    id: 'coldWater',
    name: 'Холодная вода',
    unit: 'м³',
    icon: '💧',
    color: '#38bdf8',
    bgGlow: 'rgba(56, 189, 248, 0.14)',
    defaultTariff: 1400,
    isFixed: false,
  },
  hotWater: {
    id: 'hotWater',
    name: 'Горячая вода',
    unit: 'м³',
    icon: '🔥',
    color: '#fb7185',
    bgGlow: 'rgba(251, 113, 133, 0.14)',
    defaultTariff: 6500,
    isFixed: false,
  },
  gas: {
    id: 'gas',
    name: 'Природный газ',
    unit: 'м³',
    icon: '🔵',
    color: '#34d399',
    bgGlow: 'rgba(52, 211, 153, 0.14)',
    defaultTariff: 650,
    isFixed: false,
  },
  heating: {
    id: 'heating',
    name: 'Отопление',
    unit: 'фикс. / мес',
    icon: '🌡️',
    color: '#a78bfa',
    bgGlow: 'rgba(167, 139, 250, 0.14)',
    defaultTariff: 120000,
    isFixed: true,
  },
};

export const RESOURCE_LIST = Object.values(RESOURCE_CONFIG);

export const INITIAL_TARIFFS = Object.fromEntries(
  RESOURCE_LIST.map((r) => [
    r.id,
    { rate: r.defaultTariff, isFixed: r.isFixed },
  ])
);
