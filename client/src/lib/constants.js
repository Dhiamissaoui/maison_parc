export const CATEGORIES = [
  'Ordinateur',
  'Imprimante',
  'Serveur',
  'Vidéoprojecteur',
  'Équipement réseau',
  'Autre',
];

export const STATUSES = ['En service', 'En maintenance', 'En panne', 'Retiré'];

export const CATEGORY_ICONS = {
  Ordinateur: 'laptop',
  Imprimante: 'printer',
  Serveur: 'server',
  Vidéoprojecteur: 'projector',
  'Équipement réseau': 'wifi',
  Autre: 'box',
};

export const STATUS_TONE = {
  'En service': 'service',
  'En maintenance': 'maintenance',
  'En panne': 'down',
  Retiré: 'retired',
};

export const STATUS_ICONS = {
  'En service': 'checkCircle',
  'En maintenance': 'wrench',
  'En panne': 'alertCircle',
  Retiré: 'archive',
};

export const SORT_OPTIONS = [
  { value: 'recent', label: 'Plus récents' },
  { value: 'oldest', label: 'Plus anciens' },
  { value: 'name', label: 'Nom (A–Z)' },
  { value: 'price-desc', label: 'Valeur décroissante' },
  { value: 'price-asc', label: 'Valeur croissante' },
];

export const PAGE_SIZE = 8;

export const EMPTY_FORM = {
  name: '',
  inventoryCode: '',
  category: 'Ordinateur',
  brand: '',
  model: '',
  serialNumber: '',
  status: 'En service',
  location: '',
  assignedTo: '',
  purchaseDate: '',
  price: '',
  notes: '',
};
