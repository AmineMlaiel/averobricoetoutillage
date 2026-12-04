export type BrandName =
  | 'AVERO'
  | 'AVERO PRO'
  | 'AVERO SANITAIRE'
  | 'AVERO PVC'
  | 'EMTOP'
  | 'TOTAL'
  | 'WADFOW'
  | 'JORTAN'
  | 'INGCO'
  | (string & {});

export type ProductSection = 'selection' | 'offre_semaine' | 'nouveautes';

export type ProductCategory =
  | 'Plomberie & Sanitaire'
  | 'Outillage'
  | 'Bricolage'
  | 'Jardinage'
  | 'Solaire'
  | (string & {});

export interface Product {
  id: string;
  name: string;
  brand: BrandName;
  sku: string;
  badgeText?: string; // bottom-right pill on image, defaults to sku if omitted
  price: number;
  oldPrice: number;
  section: ProductSection;
  category: ProductCategory;
  image: string;
  rating: number;
  inStock: boolean;
  isNew?: boolean;
  discountBadge?: string; // e.g., "-15%", "Promo", "En stock"
  secondaryBadge?: string; // e.g., "RUPTURE DE STOCK"
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface CatalogFilter {
  searchQuery?: string;
  brand?: string | null;
  category?: string | null;
  section?: ProductSection | 'all';
  onlyPromo?: boolean;
  onlyWishlist?: boolean;
  wishlistIds?: string[];
}

export interface KpiStats {
  totalProducts: number;
  promoProducts: number;
  activeBrands: number;
  averagePrice: number;
  totalCatalogValue: number;
}

/* ============================================================================
   MULTI-ACTOR DASHBOARD AUTHENTICATION (ADMIN, MAGAZIN, EXPÉDITEUR)
   ============================================================================ */

export type AdminRole = 'owner' | 'magazin' | 'expediteur' | 'employee';

export type DashboardTab = 'products' | 'taxonomy' | 'orders' | 'shipments' | 'users';

export interface AdminAccount {
  id: string;
  username: string;
  email: string;
  password: string;
  displayName: string;
  role: AdminRole;
  roleLabel: string;
}

export interface AdminSession {
  id: string;
  username: string;
  email: string;
  displayName: string;
  role: AdminRole;
  roleLabel: string;
  loggedInAt: string;
}

export const DEFAULT_ADMIN_ACCOUNTS: AdminAccount[] = [
  {
    id: 'acc-owner-1',
    username: 'admin',
    email: 'admin@avero.tn',
    password: 'avero2026',
    displayName: 'Direction AVERO (Admin)',
    role: 'owner',
    roleLabel: 'Admin',
  },
  {
    id: 'acc-magazin-1',
    username: 'magazin',
    email: 'magazin@avero.tn',
    password: 'stock2026',
    displayName: 'Sami — Responsable Magazin',
    role: 'magazin',
    roleLabel: 'Magazin',
  },
  {
    id: 'acc-expediteur-1',
    username: 'expediteur',
    email: 'expediteur@avero.tn',
    password: 'livraison2026',
    displayName: 'Walid — Service Expéditeur',
    role: 'expediteur',
    roleLabel: 'Expéditeur',
  },
  {
    id: 'acc-emp-1',
    username: 'vendeur',
    email: 'commercial@avero.tn',
    password: 'brico2026',
    displayName: 'Karim — Magazin Commercial',
    role: 'employee',
    roleLabel: 'Magazin · Commercial',
  },
];

export function getAllowedTabsForRole(role: AdminRole): DashboardTab[] {
  if (role === 'owner') {
    return ['products', 'taxonomy', 'orders', 'shipments', 'users'];
  }
  if (role === 'expediteur') {
    return ['shipments', 'orders', 'products'];
  }
  // magazin or employee
  return ['products', 'taxonomy', 'orders'];
}

export function getDefaultTabForRole(role: AdminRole): DashboardTab {
  return role === 'expediteur' ? 'shipments' : 'products';
}

export function getRoleLabelForRole(role: AdminRole): string {
  if (role === 'owner') return 'Admin';
  if (role === 'magazin') return 'Magazin';
  if (role === 'expediteur') return 'Expéditeur';
  return 'Magazin · Commercial';
}

/* ============================================================================
   MANAGED CATEGORIES, BRANDS, SHIPMENTS & STAFF CRUD
   ============================================================================ */

export interface CatalogCategoryItem {
  id: string;
  name: string;
  description: string;
  createdAt: string;
}

export interface CatalogBrandItem {
  id: string;
  name: string;
  origin: string;
  createdAt: string;
}

export type ShipmentStatus = 'en_preparation' | 'en_transit' | 'livree' | 'retournee';

export interface ShipmentRecord {
  id: string;
  trackingCode: string;
  orderNumber: string;
  orderId?: string;
  customerName: string;
  customerPhone: string;
  governorate: string;
  address: string;
  carrier: string;
  codAmount: number;
  status: ShipmentStatus;
  createdAt: string;
}

export const DEFAULT_CATEGORIES: CatalogCategoryItem[] = [
  {
    id: 'cat-1',
    name: 'Plomberie & Sanitaire',
    description: 'Raccords laiton, tubes PVC, mitigeurs et accessoires sanitaires',
    createdAt: '2026-10-01T08:00:00.000Z',
  },
  {
    id: 'cat-2',
    name: 'Outillage',
    description: 'Outillage électroportatif, compresseurs, générateurs et pinces',
    createdAt: '2026-10-01T08:00:00.000Z',
  },
  {
    id: 'cat-3',
    name: 'Bricolage',
    description: 'Colles, mastics, électricité domestique et consommables',
    createdAt: '2026-10-01T08:00:00.000Z',
  },
  {
    id: 'cat-4',
    name: 'Jardinage',
    description: 'Terreaux, pulvérisateurs et entretien extérieur',
    createdAt: '2026-10-01T08:00:00.000Z',
  },
  {
    id: 'cat-5',
    name: 'Solaire',
    description: 'Projecteurs LED solaires haute puissance et éclairage autonome',
    createdAt: '2026-10-01T08:00:00.000Z',
  },
];

export const DEFAULT_BRANDS: CatalogBrandItem[] = [
  { id: 'brd-1', name: 'AVERO PRO', origin: 'Tunisie · Gamme Pro', createdAt: '2026-10-01T08:00:00.000Z' },
  { id: 'brd-2', name: 'AVERO SANITAIRE', origin: 'Tunisie · Sanitaire', createdAt: '2026-10-01T08:00:00.000Z' },
  { id: 'brd-3', name: 'AVERO PVC', origin: 'Tunisie · Évacuation', createdAt: '2026-10-01T08:00:00.000Z' },
  { id: 'brd-4', name: 'AVERO', origin: 'Tunisie · Bricolage', createdAt: '2026-10-01T08:00:00.000Z' },
  { id: 'brd-5', name: 'EMTOP', origin: 'Outillage Industriel', createdAt: '2026-10-01T08:00:00.000Z' },
  { id: 'brd-6', name: 'TOTAL', origin: 'One-Stop Tools Station', createdAt: '2026-10-01T08:00:00.000Z' },
  { id: 'brd-7', name: 'WADFOW', origin: 'Équipement Pro', createdAt: '2026-10-01T08:00:00.000Z' },
  { id: 'brd-8', name: 'JORTAN', origin: 'Éclairage Solaire LED', createdAt: '2026-10-01T08:00:00.000Z' },
  { id: 'brd-9', name: 'INGCO', origin: 'Outillage Professionnel', createdAt: '2026-10-01T08:00:00.000Z' },
];

export const DEFAULT_SHIPMENTS: ShipmentRecord[] = [
  {
    id: 'shp-1',
    trackingCode: 'EXP-2026-501',
    orderNumber: 'CMD-2026-1041',
    orderId: 'ord-demo-1',
    customerName: 'Mohamed Amine Ben Salah',
    customerPhone: '22 458 910',
    governorate: 'Tunis',
    address: '18 Avenue Habib Bourguiba, La Marsa, Tunis',
    carrier: 'Aramex Tunisie · Tournée Grand Tunis',
    codAmount: 102.1,
    status: 'en_preparation',
    createdAt: '2026-11-24T10:10:00.000Z',
  },
  {
    id: 'shp-2',
    trackingCode: 'EXP-2026-502',
    orderNumber: 'CMD-2026-1042',
    orderId: 'ord-demo-2',
    customerName: 'Hichem Trabelsi (Entreprise BTP)',
    customerPhone: '55 812 300',
    governorate: 'Sfax',
    address: 'Route de Gabès Km 3, Sfax',
    carrier: 'First Delivery · Sud Express',
    codAmount: 263.0,
    status: 'en_transit',
    createdAt: '2026-11-23T16:45:00.000Z',
  },
];

export function createCategoryItem(name: string, description: string): CatalogCategoryItem {
  return {
    id: `cat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: name.trim(),
    description: description.trim() || 'Catégorie gérée depuis le tableau de bord',
    createdAt: new Date().toISOString(),
  };
}

export function createBrandItem(name: string, origin: string): CatalogBrandItem {
  return {
    id: `brd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: name.trim().toUpperCase(),
    origin: origin.trim() || 'Distributeur officiel AVERO',
    createdAt: new Date().toISOString(),
  };
}

export function createShipmentRecord(
  input: {
    orderNumber: string;
    orderId?: string;
    customerName: string;
    customerPhone: string;
    governorate: string;
    address: string;
    carrier: string;
    codAmount: number;
    status?: ShipmentStatus;
  },
  existingCount = 0
): ShipmentRecord {
  const seq = String(501 + existingCount);
  return {
    id: `shp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    trackingCode: `EXP-2026-${seq}`,
    orderNumber: input.orderNumber.trim() || `CMD-2026-${1040 + existingCount + 1}`,
    orderId: input.orderId,
    customerName: input.customerName.trim(),
    customerPhone: input.customerPhone.trim(),
    governorate: input.governorate.trim(),
    address: input.address.trim(),
    carrier: input.carrier.trim() || 'Livraison Interne AVERO',
    codAmount: Number.isFinite(input.codAmount) ? Math.max(0, input.codAmount) : 0,
    status: input.status || 'en_preparation',
    createdAt: new Date().toISOString(),
  };
}

export function createStaffAccount(input: {
  displayName: string;
  username: string;
  email: string;
  password: string;
  role: AdminRole;
}): AdminAccount {
  return {
    id: `acc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    displayName: input.displayName.trim(),
    username: input.username.trim().toLowerCase(),
    email: input.email.trim().toLowerCase(),
    password: input.password.trim(),
    role: input.role,
    roleLabel: getRoleLabelForRole(input.role),
  };
}

export function removeById<T extends { id: string }>(items: T[], id: string): T[] {
  return items.filter((item) => item.id !== id);
}

/**
 * Checks whether a URL hash corresponds to the protected Admin/Staff login route.
 */
export function isSecretAdminHash(hash: string): boolean {
  const normalized = (hash || '').trim().toLowerCase();
  return (
    normalized === '#admin' ||
    normalized === '#/admin' ||
    normalized === '#login' ||
    normalized === '#/login' ||
    normalized === '#avero-admin' ||
    normalized === '#/avero-admin'
  );
}

/**
 * Checks whether either the URL pathname (/admin, /login) or hash targets the protected login portal.
 */
export function isAdminLoginRoute(pathname: string, hash: string): boolean {
  const cleanPath = (pathname || '').trim().toLowerCase().replace(/\/+$/, '');
  if (cleanPath === '/admin' || cleanPath === '/login' || cleanPath === '/avero-admin') {
    return true;
  }
  return isSecretAdminHash(hash);
}

/**
 * Enforces explicit role-based authorization before executing dashboard actions.
 */
export function canRolePerformAdminAction(
  session: AdminSession | null,
  requiredScope: 'owner' | 'any_staff' = 'any_staff'
): boolean {
  if (!session) return false;
  if (requiredScope === 'owner') {
    return session.role === 'owner';
  }
  return (
    session.role === 'owner' ||
    session.role === 'magazin' ||
    session.role === 'expediteur' ||
    session.role === 'employee'
  );
}

/**
 * Authenticates an admin or employee by email or username + password.
 */
export function authenticateAdminAccount(
  identifier: string,
  password: string,
  accounts: AdminAccount[] = DEFAULT_ADMIN_ACCOUNTS
): AdminSession | null {
  const cleanId = (identifier || '').trim().toLowerCase();
  const cleanPass = (password || '').trim();

  if (!cleanId || !cleanPass) {
    return null;
  }

  const matched = accounts.find(
    (acc) =>
      (acc.email.toLowerCase() === cleanId || acc.username.toLowerCase() === cleanId) &&
      acc.password === cleanPass
  );

  if (!matched) {
    return null;
  }

  return {
    id: matched.id,
    username: matched.username,
    email: matched.email,
    displayName: matched.displayName,
    role: matched.role,
    roleLabel: matched.roleLabel,
    loggedInAt: new Date().toISOString(),
  };
}

/* ============================================================================
   CLIENT AUTHENTICATION (CONNEXION & CRÉATION DE COMPTE)
   ============================================================================ */

export interface ClientAccount {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  password: string;
  createdAt: string;
}

export interface ClientSession {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  loggedInAt: string;
}

export const DEFAULT_CLIENT_ACCOUNTS: ClientAccount[] = [
  {
    id: 'cli-1',
    fullName: 'Mohamed Amine Ben Salah',
    phone: '22 458 910',
    email: 'amine@avero.tn',
    password: 'client2026',
    createdAt: '2026-11-10T10:00:00.000Z',
  },
  {
    id: 'cli-2',
    fullName: 'Hichem Trabelsi',
    phone: '55 812 300',
    email: 'hichem.btp@gmail.com',
    password: 'btp2026',
    createdAt: '2026-11-15T14:30:00.000Z',
  },
];

/**
 * Normalizes a Tunisian phone string to digits (last 8 digits when prefixed with 216).
 */
export function normalizePhoneDigits(phone: string): string {
  const digits = (phone || '').replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('216')) {
    return digits.slice(3);
  }
  return digits;
}

/**
 * Authenticates a client account by Email or Phone + Password.
 */
export function authenticateClientAccount(
  identifier: string,
  password: string,
  accounts: ClientAccount[] = DEFAULT_CLIENT_ACCOUNTS
): ClientSession | null {
  const cleanId = (identifier || '').trim().toLowerCase();
  const cleanPhone = normalizePhoneDigits(identifier || '');
  const cleanPass = (password || '').trim();

  if (!cleanId || !cleanPass) {
    return null;
  }

  const matched = accounts.find((acc) => {
    const emailMatch = acc.email.trim().toLowerCase() === cleanId;
    const accDigits = normalizePhoneDigits(acc.phone);
    const phoneMatch = cleanPhone.length >= 8 && accDigits === cleanPhone;
    return (emailMatch || phoneMatch) && acc.password === cleanPass;
  });

  if (!matched) {
    return null;
  }

  return {
    id: matched.id,
    fullName: matched.fullName,
    phone: matched.phone,
    email: matched.email,
    loggedInAt: new Date().toISOString(),
  };
}

/**
 * Validates the "Créer un compte" registration form fields.
 */
export function validateClientRegistration(
  input: {
    fullName?: string;
    phone?: string;
    email?: string;
    password?: string;
  },
  existingAccounts: ClientAccount[] = DEFAULT_CLIENT_ACCOUNTS
): { valid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};

  const fullName = (input.fullName || '').trim();
  if (fullName.length < 2) {
    errors.fullName = 'Veuillez saisir votre nom complet (min. 2 caractères).';
  }

  const phoneDigits = normalizePhoneDigits(input.phone || '');
  if (phoneDigits.length < 8) {
    errors.phone = 'Veuillez saisir un numéro de téléphone valide (8 chiffres).';
  }

  const email = (input.email || '').trim().toLowerCase();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    errors.email = 'Veuillez saisir une adresse email valide.';
  } else {
    const duplicate = existingAccounts.some(
      (acc) =>
        acc.email.trim().toLowerCase() === email ||
        (phoneDigits.length >= 8 && normalizePhoneDigits(acc.phone) === phoneDigits)
    );
    if (duplicate) {
      errors.email = 'Un compte existe déjà avec cet email ou ce numéro de téléphone.';
    }
  }

  const password = (input.password || '').trim();
  if (password.length < 6) {
    errors.password = 'Le mot de passe doit contenir au moins 6 caractères.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Creates a new ClientAccount and active ClientSession from validated registration inputs.
 */
export function createClientAccountAndSession(input: {
  fullName: string;
  phone: string;
  email: string;
  password: string;
}): { account: ClientAccount; session: ClientSession } {
  const now = new Date().toISOString();
  const account: ClientAccount = {
    id: `cli-${Date.now()}`,
    fullName: input.fullName.trim(),
    phone: input.phone.trim(),
    email: input.email.trim().toLowerCase(),
    password: input.password.trim(),
    createdAt: now,
  };

  const session: ClientSession = {
    id: account.id,
    fullName: account.fullName,
    phone: account.phone,
    email: account.email,
    loggedInAt: now,
  };

  return { account, session };
}

/* ============================================================================
   CUSTOMER ORDERS & TUNISIAN GOVERNORATES
   ============================================================================ */

export const TUNISIAN_GOVERNORATES = [
  'Tunis',
  'Ariana',
  'Ben Arous',
  'Manouba',
  'Nabeul',
  'Zaghouan',
  'Bizerte',
  'Béja',
  'Jendouba',
  'Le Kef',
  'Siliana',
  'Sousse',
  'Monastir',
  'Mahdia',
  'Sfax',
  'Kairouan',
  'Kasserine',
  'Sidi Bouzid',
  'Gabès',
  'Médenine',
  'Tataouine',
  'Gafsa',
  'Tozeur',
  'Kébili',
] as const;

export type OrderStatus = 'en_attente' | 'confirmee' | 'expediee' | 'livree' | 'annulee';

export interface OrderLineItem {
  productId: string;
  name: string;
  sku: string;
  brand: string;
  price: number;
  quantity: number;
  lineTotal: number;
  image: string;
}

export interface CustomerOrder {
  id: string;
  orderNumber: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  customerGovernorate: string;
  customerAddress: string;
  items: OrderLineItem[];
  totalCount: number;
  subtotal: number;
  paymentMethod?: 'COD' | string;
  status: OrderStatus;
}

export interface OrderFormInput {
  customerName: string;
  customerPhone: string;
  customerGovernorate: string;
  customerAddress: string;
}

/**
 * Validates the Quick Order Checkout Form inside CartDrawer and Buy Now (COD) Modal.
 */
export function validateOrderInput(input: Partial<OrderFormInput>): {
  valid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};

  if (!input.customerName || input.customerName.trim().length < 2) {
    errors.customerName = 'Veuillez saisir votre nom et prénom.';
  }

  const normalizedPhone = normalizePhoneDigits(input.customerPhone || '');
  if (normalizedPhone.length !== 8) {
    errors.customerPhone = 'Veuillez saisir un numéro tunisien valide (exactement 8 chiffres).';
  }

  if (!input.customerGovernorate || input.customerGovernorate.trim().length === 0) {
    errors.customerGovernorate = 'Veuillez sélectionner votre gouvernorat.';
  }

  if (!input.customerAddress || input.customerAddress.trim().length < 4) {
    errors.customerAddress = 'Veuillez préciser votre adresse complète / ville.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Builds a complete CustomerOrder object from validated customer details and cart items.
 */
export function createCustomerOrder(
  input: OrderFormInput,
  cart: CartItem[],
  products: Product[],
  existingOrderCount = 0
): CustomerOrder {
  const { detailedItems, totalCount, subtotal } = calculateCartTotals(cart, products);
  const seq = String(1040 + existingOrderCount + 1);

  return {
    id: `ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    orderNumber: `CMD-2026-${seq}`,
    createdAt: new Date().toISOString(),
    customerName: input.customerName.trim(),
    customerPhone: input.customerPhone.trim(),
    customerGovernorate: input.customerGovernorate.trim(),
    customerAddress: input.customerAddress.trim(),
    items: detailedItems.map(({ product, quantity, lineTotal }) => ({
      productId: product.id,
      name: product.name,
      sku: product.sku,
      brand: product.brand,
      price: product.price,
      quantity,
      lineTotal,
      image: product.image,
    })),
    totalCount,
    subtotal,
    paymentMethod: 'COD',
    status: 'en_attente',
  };
}

/**
 * Builds a complete direct COD CustomerOrder from a single product + quantity (Buy Now modal).
 */
export function createDirectCodOrder(
  input: OrderFormInput,
  product: Product,
  quantity: number,
  existingOrderCount = 0
): CustomerOrder {
  const safeQty = Number.isFinite(quantity) && quantity >= 1 ? Math.floor(quantity) : 1;
  const lineTotal = product.price * safeQty;
  const seq = String(1040 + existingOrderCount + 1);

  return {
    id: `ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    orderNumber: `CMD-2026-${seq}`,
    createdAt: new Date().toISOString(),
    customerName: input.customerName.trim(),
    customerPhone: input.customerPhone.trim(),
    customerGovernorate: input.customerGovernorate.trim(),
    customerAddress: input.customerAddress.trim(),
    items: [
      {
        productId: product.id,
        name: product.name,
        sku: product.sku,
        brand: product.brand,
        price: product.price,
        quantity: safeQty,
        lineTotal,
        image: product.image,
      },
    ],
    totalCount: safeQty,
    subtotal: lineTotal,
    paymentMethod: 'COD',
    status: 'en_attente',
  };
}

/**
 * Filters orders that belong to a signed-in client (matched by normalized phone number or full name).
 */
export function filterClientOrders(
  orders: CustomerOrder[],
  client: ClientSession | null
): CustomerOrder[] {
  if (!client) return [];
  const clientDigits = normalizePhoneDigits(client.phone);
  const clientName = client.fullName.trim().toLowerCase();

  return orders.filter((ord) => {
    const ordDigits = normalizePhoneDigits(ord.customerPhone);
    if (clientDigits.length >= 8 && ordDigits === clientDigits) {
      return true;
    }
    const ordName = ord.customerName.trim().toLowerCase();
    return ordName.includes(clientName) || clientName.includes(ordName);
  });
}

/**
 * Formats a numeric amount into Tunisian Dinar with 3 decimals and space thousand separator.
 * Examples:
 *  7.64 -> "7.640 TND"
 *  164 -> "164.000 TND"
 *  2483.1 -> "2 483.100 TND"
 */
export function formatTND(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? Math.max(0, amount) : 0;
  const fixed = safeAmount.toFixed(3);
  const [intPart, decPart] = fixed.split('.');
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${formattedInt}.${decPart} TND`;
}

/**
 * Calculates discount percentage between oldPrice and current price.
 */
export function calculateDiscountPercent(price: number, oldPrice?: number): number {
  if (!oldPrice || oldPrice <= price || oldPrice <= 0) {
    return 0;
  }
  return Math.round(((oldPrice - price) / oldPrice) * 100);
}

/**
 * Filters products based on search query, brand, category, section, promo status, or wishlist.
 */
export function filterProducts(products: Product[], filter: CatalogFilter): Product[] {
  const query = (filter.searchQuery ?? '').trim().toLowerCase();

  return products.filter((product) => {
    if (filter.section && filter.section !== 'all' && product.section !== filter.section) {
      return false;
    }

    if (filter.brand && filter.brand !== 'ALL') {
      if (product.brand.toLowerCase() !== filter.brand.toLowerCase()) {
        return false;
      }
    }

    if (filter.category && filter.category !== 'ALL') {
      if (product.category.toLowerCase() !== filter.category.toLowerCase()) {
        return false;
      }
    }

    if (filter.onlyPromo) {
      if (!(product.oldPrice > product.price)) {
        return false;
      }
    }

    if (filter.onlyWishlist && filter.wishlistIds) {
      if (!filter.wishlistIds.includes(product.id)) {
        return false;
      }
    }

    if (query.length > 0) {
      const haystack = `${product.name} ${product.brand} ${product.sku} ${product.badgeText ?? ''} ${product.category}`.toLowerCase();
      if (!haystack.includes(query)) {
        return false;
      }
    }

    return true;
  });
}

/**
 * Computes Admin Dashboard KPI summary cards from the current product list.
 */
export function computeKpiStats(products: Product[]): KpiStats {
  const totalProducts = products.length;
  const promoProducts = products.filter((p) => p.oldPrice > p.price).length;
  const uniqueBrands = new Set(products.map((p) => p.brand.toUpperCase()));
  const totalCatalogValue = products.reduce((acc, p) => acc + (Number(p.price) || 0), 0);
  const averagePrice = totalProducts > 0 ? totalCatalogValue / totalProducts : 0;

  return {
    totalProducts,
    promoProducts,
    activeBrands: uniqueBrands.size,
    averagePrice,
    totalCatalogValue,
  };
}

/**
 * Computes detailed cart line items, total quantity, subtotal, and savings.
 */
export function calculateCartTotals(cart: CartItem[], products: Product[]) {
  const detailedItems = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product || item.quantity <= 0) return null;
      return {
        product,
        quantity: item.quantity,
        lineTotal: product.price * item.quantity,
        lineSavings: Math.max(0, (product.oldPrice - product.price) * item.quantity),
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const totalCount = detailedItems.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = detailedItems.reduce((sum, item) => sum + item.lineTotal, 0);
  const totalSavings = detailedItems.reduce((sum, item) => sum + item.lineSavings, 0);

  return {
    detailedItems,
    totalCount,
    subtotal,
    totalSavings,
  };
}

/**
 * Validates product form input before saving in Admin Dashboard.
 */
export function validateProductInput(input: {
  name?: string;
  sku?: string;
  price?: number | string;
  oldPrice?: number | string;
  image?: string;
}): { valid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};

  if (!input.name || input.name.trim().length < 2) {
    errors.name = 'Veuillez saisir un nom de produit valide (min. 2 caractères).';
  }
  if (!input.sku || input.sku.trim().length < 2) {
    errors.sku = 'Veuillez saisir une référence SKU valide.';
  }

  const parsedPrice = Number(input.price);
  if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
    errors.price = 'Le prix actuel doit être un nombre supérieur à 0 TND.';
  }

  if (input.oldPrice !== undefined && input.oldPrice !== '') {
    const parsedOld = Number(input.oldPrice);
    if (!Number.isFinite(parsedOld) || parsedOld < 0) {
      errors.oldPrice = "L'ancien prix doit être un nombre positif.";
    }
  }

  if (!input.image || input.image.trim().length === 0) {
    errors.image = "Veuillez téléverser une photo, choisir un preset ou saisir l'URL d'une image.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/* ============================================================================
   OFFICIAL WHATSAPP CONTACT & CART ORDER MESSAGE BUILDER (+216 20 888 607)
   ============================================================================ */

export const AVERO_WHATSAPP_DISPLAY = '+216 20 888 607';
export const AVERO_WHATSAPP_TEL = '+21620888607';
export const AVERO_WHATSAPP_BASE_URL = 'https://wa.me/21620888607';
export const AVERO_WHATSAPP_FLOATING_URL =
  "https://wa.me/21620888607?text=Bonjour%20Avero%20Brico%20et%20Outillage,%20j'ai%20une%20question";

/**
 * Generates a pre-filled WhatsApp URL (`https://wa.me/21620888607?text=...`)
 * listing the cart items, quantities, total price in TND, and optional customer details.
 */
export function buildWhatsAppOrderUrl(
  cart: CartItem[],
  products: Product[],
  customer?: Partial<OrderFormInput>
): string {
  const { detailedItems, totalCount, subtotal } = calculateCartTotals(cart, products);

  const lines: string[] = [
    'Bonjour Avero Brico et Outillage, je souhaite passer la commande suivante :',
    '',
  ];

  detailedItems.forEach(({ product, quantity, lineTotal }, index) => {
    lines.push(
      `${index + 1}. ${product.name} (Réf: ${product.sku}) — Qté: ${quantity} × ${formatTND(
        product.price
      )} = ${formatTND(lineTotal)}`
    );
  });

  lines.push('');
  lines.push(`Total Articles : ${totalCount}`);
  lines.push(`Total TTC : ${formatTND(subtotal)}`);

  const hasCustomerInfo =
    (customer?.customerName && customer.customerName.trim().length > 0) ||
    (customer?.customerPhone && customer.customerPhone.trim().length > 0) ||
    (customer?.customerAddress && customer.customerAddress.trim().length > 0);

  if (hasCustomerInfo) {
    lines.push('');
    lines.push('Coordonnées de livraison :');
    if (customer?.customerName?.trim()) {
      lines.push(`• Nom : ${customer.customerName.trim()}`);
    }
    if (customer?.customerPhone?.trim()) {
      lines.push(`• Téléphone : ${customer.customerPhone.trim()}`);
    }
    if (customer?.customerGovernorate?.trim()) {
      lines.push(`• Gouvernorat : ${customer.customerGovernorate.trim()}`);
    }
    if (customer?.customerAddress?.trim()) {
      lines.push(`• Adresse : ${customer.customerAddress.trim()}`);
    }
  }

  return `${AVERO_WHATSAPP_BASE_URL}?text=${encodeURIComponent(lines.join('\n'))}`;
}

