const BASE = process.env.API_URL || 'http://localhost:5000/api';

let failures = 0;

function check(label, condition, detail = '') {
  if (condition) {
    console.log(`PASS  ${label}`);
  } else {
    failures += 1;
    console.error(`FAIL  ${label}${detail ? ` — ${detail}` : ''}`);
  }
}

async function call(path, options = {}) {
  const response = await fetch(`${BASE}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers },
  });
  const body = await response.json().catch(() => null);
  return { status: response.status, body };
}

const created = await call('/equipments', {
  method: 'POST',
  body: JSON.stringify({
    name: 'Smoke Test Switch',
    category: 'Équipement réseau',
    status: 'En service',
    location: 'Local technique · Test',
    brand: 'Cisco',
    price: 990,
  }),
});

check('create valid equipment', created.status === 201, JSON.stringify(created.body));
const item = created.body?.data;
check('inventory code auto-generated', Boolean(item?.inventoryCode));

const fetched = await call(`/equipments/${item.id}`);
check('get by id', fetched.status === 200 && fetched.body.data.name === 'Smoke Test Switch');

const updated = await call(`/equipments/${item.id}`, {
  method: 'PUT',
  body: JSON.stringify({ status: 'En panne', price: 750, assignedTo: 'Smoke' }),
});
check(
  'update equipment',
  updated.status === 200 &&
    updated.body.data.status === 'En panne' &&
    updated.body.data.price === 750
);

const searched = await call('/equipments?search=smoke&limit=50');
check('search finds item', searched.body.data.some((row) => row.id === item.id));

const filtered = await call('/equipments?category=Équipement réseau&status=En panne&limit=100');
check(
  'filter by category + status',
  filtered.body.data.some((row) => row.id === item.id) &&
    filtered.body.data.every(
      (row) => row.category === 'Équipement réseau' && row.status === 'En panne'
    )
);

const stats = await call('/stats');
check('stats endpoint', stats.status === 200 && stats.body.data.total >= 1);

const removed = await call(`/equipments/${item.id}`, { method: 'DELETE' });
check('delete equipment', removed.status === 200);

const missing = await call(`/equipments/${item.id}`);
check('deleted equipment returns 404', missing.status === 404);

const invalid = await call('/equipments', {
  method: 'POST',
  body: JSON.stringify({ name: 'A', category: 'Serveur', status: 'En service', location: '' }),
});
check('validation returns 422', invalid.status === 422);

console.log(failures === 0 ? '\nAll smoke checks passed.' : `\n${failures} check(s) failed.`);
process.exitCode = failures === 0 ? 0 : 1;
