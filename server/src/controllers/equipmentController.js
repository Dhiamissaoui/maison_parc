import { Equipment } from '../models/Equipment.js';
import { CATEGORIES, STATUSES } from '../config/constants.js';
import { ApiError, asyncHandler } from '../utils/http.js';

const SORT_OPTIONS = {
  recent: { createdAt: -1 },
  oldest: { createdAt: 1 },
  name: { name: 1 },
  'price-asc': { price: 1 },
  'price-desc': { price: -1 },
};

const WRITABLE_FIELDS = [
  'name',
  'inventoryCode',
  'category',
  'brand',
  'model',
  'serialNumber',
  'status',
  'location',
  'assignedTo',
  'purchaseDate',
  'price',
  'notes',
];

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parsePositiveInt(value, fallback, max) {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed) || parsed < 1) return fallback;
  return Math.min(parsed, max);
}

function buildFilter({ search, category, status }) {
  const filter = {};

  if (search && search.trim()) {
    const pattern = new RegExp(escapeRegExp(search.trim()), 'i');
    filter.$or = [
      { name: pattern },
      { inventoryCode: pattern },
      { brand: pattern },
      { model: pattern },
      { serialNumber: pattern },
      { location: pattern },
      { assignedTo: pattern },
    ];
  }

  if (category && CATEGORIES.includes(category)) filter.category = category;
  if (status && STATUSES.includes(status)) filter.status = status;

  return filter;
}

function pickWritableFields(body) {
  return WRITABLE_FIELDS.reduce((payload, field) => {
    if (!(field in body)) return payload;
    let value = body[field];

    if (field === 'purchaseDate') value = value ? new Date(value) : null;
    if (field === 'price') value = value === '' || value === null ? 0 : Number(value);

    payload[field] = value;
    return payload;
  }, {});
}

export const listEquipments = asyncHandler(async (req, res) => {
  const page = parsePositiveInt(req.query.page, 1, 10_000);
  const limit = parsePositiveInt(req.query.limit, 8, 100);
  const sort = SORT_OPTIONS[req.query.sort] ?? SORT_OPTIONS.recent;
  const filter = buildFilter(req.query);

  const [items, total] = await Promise.all([
    Equipment.find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit),
    Equipment.countDocuments(filter),
  ]);

  res.json({
    data: items,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      hasNext: page * limit < total,
      hasPrevious: page > 1,
    },
  });
});

export const getEquipment = asyncHandler(async (req, res) => {
  const equipment = await Equipment.findById(req.params.id);
  if (!equipment) throw new ApiError(404, 'Équipement introuvable.');
  res.json({ data: equipment });
});

export const createEquipment = asyncHandler(async (req, res) => {
  const payload = pickWritableFields(req.body);

  if (payload.inventoryCode === '') delete payload.inventoryCode;

  const equipment = await Equipment.create(payload);
  res.status(201).json({ data: equipment });
});

export const updateEquipment = asyncHandler(async (req, res) => {
  const equipment = await Equipment.findById(req.params.id);
  if (!equipment) throw new ApiError(404, 'Équipement introuvable.');

  const payload = pickWritableFields(req.body);
  if (payload.inventoryCode === '') delete payload.inventoryCode;

  equipment.set(payload);
  await equipment.save();
  res.json({ data: equipment });
});

export const deleteEquipment = asyncHandler(async (req, res) => {
  const equipment = await Equipment.findByIdAndDelete(req.params.id);
  if (!equipment) throw new ApiError(404, 'Équipement introuvable.');
  res.json({ data: { id: equipment.id } });
});

export const getStats = asyncHandler(async (_req, res) => {
  const [totalRow, byCategoryRows, byStatusRows, recent, outOfService] = await Promise.all([
    Equipment.aggregate([
      { $group: { _id: null, total: { $sum: 1 }, totalValue: { $sum: '$price' } } },
    ]),
    Equipment.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 }, value: { $sum: '$price' } } },
      { $sort: { count: -1, _id: 1 } },
    ]),
    Equipment.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Equipment.find().sort({ createdAt: -1 }).limit(5),
    Equipment.find({ status: { $in: ['En panne', 'En maintenance'] } })
      .sort({ updatedAt: -1 })
      .limit(3),
  ]);

  const total = totalRow[0]?.total ?? 0;
  const totalValue = Math.round(totalRow[0]?.totalValue ?? 0);

  const byStatus = STATUSES.map((status) => ({
    status,
    count: byStatusRows.find((row) => row._id === status)?.count ?? 0,
  }));

  const byCategory = CATEGORIES.map((category) => {
    const row = byCategoryRows.find((entry) => entry._id === category);
    return { category, count: row?.count ?? 0, value: Math.round(row?.value ?? 0) };
  }).sort((a, b) => b.count - a.count);

  res.json({
    data: {
      total,
      totalValue,
      healthy: byStatus.find((row) => row.status === 'En service')?.count ?? 0,
      byStatus,
      byCategory,
      recent,
      attention: outOfService,
    },
  });
});
