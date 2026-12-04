import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatTND,
  calculateDiscountPercent,
  filterProducts,
  computeKpiStats,
  calculateCartTotals,
  validateProductInput,
  isSecretAdminHash,
  isAdminLoginRoute,
  canRolePerformAdminAction,
  authenticateAdminAccount,
  getAllowedTabsForRole,
  getDefaultTabForRole,
  createCategoryItem,
  createBrandItem,
  createShipmentRecord,
  createStaffAccount,
  removeById,
  DEFAULT_CATEGORIES,
  DEFAULT_BRANDS,
  DEFAULT_SHIPMENTS,
  authenticateClientAccount,
  validateClientRegistration,
  createClientAccountAndSession,
  filterClientOrders,
  validateOrderInput,
  createCustomerOrder,
  createDirectCodOrder,
  TUNISIAN_GOVERNORATES,
  buildWhatsAppOrderUrl,
  AVERO_WHATSAPP_DISPLAY,
  AVERO_WHATSAPP_BASE_URL,
  AVERO_WHATSAPP_FLOATING_URL,
  type Product,
} from './catalogLogic';

const sampleProducts: Product[] = [
  {
    id: 'p1',
    name: 'WADFOW testeur circuit WTP416301',
    brand: 'WADFOW',
    sku: 'WTP416301',
    price: 7.64,
    oldPrice: 9.0,
    section: 'selection',
    category: 'Outillage',
    image: 'data:image/svg+xml;utf8,<svg></svg>',
    rating: 5,
    inStock: true,
  },
  {
    id: 'p2',
    name: 'JORTAN projecteur led solaire 400w ART04501',
    brand: 'JORTAN',
    sku: 'ART04501',
    badgeText: '400w',
    price: 164.0,
    oldPrice: 192.94,
    section: 'offre_semaine',
    category: 'Solaire',
    image: 'data:image/svg+xml;utf8,<svg></svg>',
    rating: 5,
    inStock: true,
  },
  {
    id: 'p3',
    name: 'WADFOW Générateur inverter 2200w WGA2R22i',
    brand: 'WADFOW',
    sku: 'WGA2R22i',
    price: 2483.1,
    oldPrice: 2921.295,
    section: 'offre_semaine',
    category: 'Outillage',
    image: 'data:image/svg+xml;utf8,<svg></svg>',
    rating: 5,
    inStock: true,
  },
  {
    id: 'p4',
    name: 'EMTOP Enrouleur électrique 25m EEXR2541',
    brand: 'EMTOP',
    sku: 'EEXR2541',
    price: 97.75,
    oldPrice: 97.75,
    section: 'nouveautes',
    category: 'Bricolage',
    image: 'data:image/svg+xml;utf8,<svg></svg>',
    rating: 5,
    inStock: true,
  },
];

test('formatTND formats Tunisian Dinar with 3 decimals and thousand spaces', () => {
  assert.equal(formatTND(7.64), '7.640 TND');
  assert.equal(formatTND(0.764), '0.764 TND');
  assert.equal(formatTND(164), '164.000 TND');
  assert.equal(formatTND(890.32), '890.320 TND');
  assert.equal(formatTND(2483.1), '2 483.100 TND');
});

test('calculateDiscountPercent returns rounded discount percentage', () => {
  assert.equal(calculateDiscountPercent(85, 100), 15);
  assert.equal(calculateDiscountPercent(100, 100), 0);
  assert.equal(calculateDiscountPercent(120, 100), 0);
});

test('filterProducts filters by search, brand, category, section, and promo', () => {
  const bySearch = filterProducts(sampleProducts, { searchQuery: 'solaire' });
  assert.equal(bySearch.length, 1);
  assert.equal(bySearch[0].id, 'p2');

  const byBrand = filterProducts(sampleProducts, { brand: 'WADFOW' });
  assert.equal(byBrand.length, 2);

  const bySection = filterProducts(sampleProducts, { section: 'offre_semaine' });
  assert.equal(bySection.length, 2);

  const byPromo = filterProducts(sampleProducts, { onlyPromo: true });
  assert.equal(byPromo.length, 3);
});

test('computeKpiStats calculates total products, promos, active brands, and average price', () => {
  const stats = computeKpiStats(sampleProducts);
  assert.equal(stats.totalProducts, 4);
  assert.equal(stats.promoProducts, 3);
  assert.equal(stats.activeBrands, 3);
  assert.equal(Math.round(stats.averagePrice * 100) / 100, 688.12);
});

test('calculateCartTotals computes item quantities and TND subtotals accurately', () => {
  const totals = calculateCartTotals(
    [
      { productId: 'p1', quantity: 2 },
      { productId: 'p2', quantity: 1 },
    ],
    sampleProducts
  );
  assert.equal(totals.totalCount, 3);
  assert.equal(Math.round(totals.subtotal * 1000) / 1000, 179.28);
});

test('validateProductInput enforces required fields and numeric price', () => {
  const invalid = validateProductInput({ name: '', sku: '', price: 0, image: '' });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.sku);
  assert.ok(invalid.errors.price);
  assert.ok(invalid.errors.image);

  const valid = validateProductInput({
    name: 'Perceuse Sans Fil 20V',
    sku: 'TDLI20051',
    price: 185,
    oldPrice: 215,
    image: 'https://example.com/tool.jpg',
  });
  assert.equal(valid.valid, true);
});

test('Plomberie & Sanitaire category filtering works with AVERO PRO and AVERO SANITAIRE products', () => {
  const plumbingItem: Product = {
    id: 'plb-1',
    name: 'Raccord Droit à Compression Laiton Nickelé Ø20',
    brand: 'AVERO PRO',
    sku: 'PLB-1042',
    price: 6.8,
    oldPrice: 8.5,
    section: 'selection',
    category: 'Plomberie & Sanitaire',
    image: '/assets/aistudio/WhatsApp_Image_2026-11-19_at_7.59.08_PM_5e9c4e3c.jpeg',
    rating: 5,
    inStock: true,
    discountBadge: '-20%',
  };
  const byCategory = filterProducts([...sampleProducts, plumbingItem], {
    category: 'Plomberie & Sanitaire',
  });
  assert.equal(byCategory.length, 1);
  assert.equal(byCategory[0].sku, 'PLB-1042');
});

test('isSecretAdminHash detects #admin and #avero-admin hashes', () => {
  assert.equal(isSecretAdminHash('#admin'), true);
  assert.equal(isSecretAdminHash('#/admin'), true);
  assert.equal(isSecretAdminHash('#avero-admin'), true);
  assert.equal(isSecretAdminHash('#/avero-admin'), true);
  assert.equal(isSecretAdminHash('#footer-contact'), false);
  assert.equal(isSecretAdminHash(''), false);
});

test('authenticateAdminAccount validates Owner and Employee accounts by email or username', () => {
  const ownerByEmail = authenticateAdminAccount('admin@avero.tn', 'avero2026');
  assert.ok(ownerByEmail);
  assert.equal(ownerByEmail.role, 'owner');

  const empByUsername = authenticateAdminAccount('vendeur', 'brico2026');
  assert.ok(empByUsername);
  assert.equal(empByUsername.role, 'employee');

  const wrongPass = authenticateAdminAccount('admin@avero.tn', 'wrong');
  assert.equal(wrongPass, null);
});

test('validateOrderInput and createCustomerOrder validate and build Tunisian customer orders', () => {
  const invalid = validateOrderInput({
    customerName: 'A',
    customerPhone: '123',
    customerGovernorate: '',
    customerAddress: 'Rue',
  });
  assert.equal(invalid.valid, false);

  const valid = validateOrderInput({
    customerName: 'Sami Gharbi',
    customerPhone: '22 555 888',
    customerGovernorate: 'Nabeul',
    customerAddress: 'Avenue Habib Thameur, Nabeul',
  });
  assert.equal(valid.valid, true);

  const order = createCustomerOrder(
    {
      customerName: 'Sami Gharbi',
      customerPhone: '22 555 888',
      customerGovernorate: 'Nabeul',
      customerAddress: 'Avenue Habib Thameur, Nabeul',
    },
    [{ productId: 'p1', quantity: 2 }],
    sampleProducts,
    2
  );
  assert.equal(order.orderNumber, 'CMD-2026-1043');
  assert.equal(order.totalCount, 2);
  assert.equal(Math.round(order.subtotal * 1000) / 1000, 15.28);
  assert.equal(order.status, 'en_attente');
});

test('buildWhatsAppOrderUrl generates clean https://wa.me/21620888607 URL with cart items and TND total', () => {
  assert.equal(AVERO_WHATSAPP_DISPLAY, '+216 20 888 607');
  assert.equal(AVERO_WHATSAPP_BASE_URL, 'https://wa.me/21620888607');
  assert.equal(
    AVERO_WHATSAPP_FLOATING_URL,
    "https://wa.me/21620888607?text=Bonjour%20Avero%20Brico%20et%20Outillage,%20j'ai%20une%20question"
  );

  const url = buildWhatsAppOrderUrl(
    [
      { productId: 'p1', quantity: 2 },
      { productId: 'p2', quantity: 1 },
    ],
    sampleProducts,
    {
      customerName: 'Amine',
      customerPhone: '20 888 607',
      customerGovernorate: 'Tunis',
      customerAddress: 'Charguia 1',
    }
  );

  assert.ok(url.startsWith('https://wa.me/21620888607?text='));
  const decoded = decodeURIComponent(url.replace('https://wa.me/21620888607?text=', ''));
  assert.ok(decoded.includes('WADFOW testeur circuit WTP416301'));
  assert.ok(decoded.includes('Qté: 2'));
  assert.ok(decoded.includes('179.280 TND'));
  assert.ok(decoded.includes('Amine'));
});

test('authenticateClientAccount logs in client by email or phone number', () => {
  const byEmail = authenticateClientAccount('amine@avero.tn', 'client2026');
  assert.ok(byEmail);
  assert.equal(byEmail.fullName, 'Mohamed Amine Ben Salah');

  const byPhone = authenticateClientAccount('22458910', 'client2026');
  assert.ok(byPhone);
  assert.equal(byPhone.email, 'amine@avero.tn');

  const invalid = authenticateClientAccount('amine@avero.tn', 'wrongpass');
  assert.equal(invalid, null);
});

test('validateClientRegistration and createClientAccountAndSession validate and register new client', () => {
  const invalid = validateClientRegistration({
    fullName: 'A',
    phone: '123',
    email: 'invalid-email',
    password: '123',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.phone);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.password);

  const duplicate = validateClientRegistration({
    fullName: 'Amine Dup',
    phone: '22 458 910',
    email: 'amine@avero.tn',
    password: 'password123',
  });
  assert.equal(duplicate.valid, false);
  assert.ok(duplicate.errors.email);

  const valid = validateClientRegistration({
    fullName: 'Sonia Mansouri',
    phone: '98 765 432',
    email: 'sonia.mansouri@example.tn',
    password: 'secret123',
  });
  assert.equal(valid.valid, true);

  const { account, session } = createClientAccountAndSession({
    fullName: 'Sonia Mansouri',
    phone: '98 765 432',
    email: 'sonia.mansouri@example.tn',
    password: 'secret123',
  });
  assert.equal(account.fullName, 'Sonia Mansouri');
  assert.equal(session.email, 'sonia.mansouri@example.tn');

  const order = createCustomerOrder(
    {
      customerName: 'Sonia Mansouri',
      customerPhone: '98 765 432',
      customerGovernorate: 'Tunis',
      customerAddress: 'Lac 2, Tunis',
    },
    [{ productId: 'p1', quantity: 1 }],
    sampleProducts,
    0
  );
  const clientOrders = filterClientOrders([order], session);
  assert.equal(clientOrders.length, 1);
  assert.equal(clientOrders[0].customerName, 'Sonia Mansouri');
});

test('createDirectCodOrder builds single-product COD order and validates 8-digit Tunisian phone + 24 governorates', () => {
  assert.equal(TUNISIAN_GOVERNORATES.length, 24);

  const tooLongPhone = validateOrderInput({
    customerName: 'Nabil Khelifi',
    customerPhone: '123456789',
    customerGovernorate: 'Sfax',
    customerAddress: 'Route de Tunis Km 4, Sfax',
  });
  assert.equal(tooLongPhone.valid, false);
  assert.ok(tooLongPhone.errors.customerPhone);

  const validWithPrefix = validateOrderInput({
    customerName: 'Nabil Khelifi',
    customerPhone: '+216 25 444 999',
    customerGovernorate: 'Sfax',
    customerAddress: 'Route de Tunis Km 4, Sfax',
  });
  assert.equal(validWithPrefix.valid, true);

  const codOrder = createDirectCodOrder(
    {
      customerName: 'Nabil Khelifi',
      customerPhone: '25 444 999',
      customerGovernorate: 'Sfax',
      customerAddress: 'Route de Tunis Km 4, Sfax',
    },
    sampleProducts[1],
    3,
    4
  );

  assert.equal(codOrder.orderNumber, 'CMD-2026-1045');
  assert.equal(codOrder.paymentMethod, 'COD');
  assert.equal(codOrder.status, 'en_attente');
  assert.equal(codOrder.totalCount, 3);
  assert.equal(codOrder.subtotal, 492);
  assert.equal(codOrder.items.length, 1);
  assert.equal(codOrder.items[0].sku, 'ART04501');
});

test('Multi-actor roles (Admin, Magazin, Expéditeur) authenticate and enforce scoped dashboard tabs + CRUD helpers', () => {
  const admin = authenticateAdminAccount('admin@avero.tn', 'avero2026');
  const magazin = authenticateAdminAccount('magazin@avero.tn', 'stock2026');
  const expediteur = authenticateAdminAccount('expediteur@avero.tn', 'livraison2026');

  assert.equal(admin?.role, 'owner');
  assert.equal(magazin?.role, 'magazin');
  assert.equal(expediteur?.role, 'expediteur');

  assert.deepEqual(getAllowedTabsForRole('owner'), [
    'products',
    'taxonomy',
    'orders',
    'shipments',
    'users',
  ]);
  assert.deepEqual(getAllowedTabsForRole('magazin'), ['products', 'taxonomy', 'orders']);
  assert.deepEqual(getAllowedTabsForRole('expediteur'), ['shipments', 'orders', 'products']);
  assert.equal(getDefaultTabForRole('expediteur'), 'shipments');
  assert.equal(getDefaultTabForRole('magazin'), 'products');

  const newCat = createCategoryItem('Électricité', 'Câbles et tableaux');
  const catsAfterDelete = removeById([...DEFAULT_CATEGORIES, newCat], newCat.id);
  assert.equal(catsAfterDelete.length, DEFAULT_CATEGORIES.length);

  const newBrand = createBrandItem('bosch', 'Outillage Pro');
  assert.equal(newBrand.name, 'BOSCH');
  assert.equal(removeById([...DEFAULT_BRANDS, newBrand], newBrand.id).length, DEFAULT_BRANDS.length);

  const newShp = createShipmentRecord(
    {
      orderNumber: 'CMD-2026-1099',
      customerName: 'Amine',
      customerPhone: '22 111 222',
      governorate: 'Tunis',
      address: 'Charguia 2',
      carrier: 'Aramex',
      codAmount: 145,
    },
    DEFAULT_SHIPMENTS.length
  );
  assert.equal(newShp.trackingCode, 'EXP-2026-503');
  assert.equal(removeById([...DEFAULT_SHIPMENTS, newShp], newShp.id).length, DEFAULT_SHIPMENTS.length);

  const staff = createStaffAccount({
    displayName: 'Nabil',
    username: 'nabil',
    email: 'nabil@avero.tn',
    password: 'pass123',
    role: 'expediteur',
  });
  assert.equal(staff.roleLabel, 'Expéditeur');
});

test('isAdminLoginRoute and canRolePerformAdminAction enforce protected login routes and owner-only actions', () => {
  assert.equal(isAdminLoginRoute('/admin', ''), true);
  assert.equal(isAdminLoginRoute('/login', ''), true);
  assert.equal(isAdminLoginRoute('/', '#admin'), true);
  assert.equal(isAdminLoginRoute('/', '#login'), true);
  assert.equal(isAdminLoginRoute('/', ''), false);

  const admin = authenticateAdminAccount('admin@avero.tn', 'avero2026');
  const magazin = authenticateAdminAccount('magazin@avero.tn', 'stock2026');
  const expediteur = authenticateAdminAccount('expediteur@avero.tn', 'livraison2026');

  assert.equal(canRolePerformAdminAction(null, 'any_staff'), false);
  assert.equal(canRolePerformAdminAction(null, 'owner'), false);
  assert.equal(canRolePerformAdminAction(admin, 'owner'), true);
  assert.equal(canRolePerformAdminAction(magazin, 'owner'), false);
  assert.equal(canRolePerformAdminAction(expediteur, 'owner'), false);
  assert.equal(canRolePerformAdminAction(magazin, 'any_staff'), true);
  assert.equal(canRolePerformAdminAction(expediteur, 'any_staff'), true);
});





