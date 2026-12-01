export type BrandName =
  | 'AVERO'
  | 'AVERO PRO'
  | 'AVERO SANITAIRE'
  | 'AVERO PVC'
  | 'EMTOP'
  | 'TOTAL'
  | 'WADFOW'
  | 'JORTAN'
  | 'INGCO';

export type ProductSection = 'selection' | 'offre_semaine' | 'nouveautes';

export type ProductCategory =
  | 'Plomberie & Sanitaire'
  | 'Outillage'
  | 'Bricolage'
  | 'Jardinage'
  | 'Solaire';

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
   ADMIN MULTI-ACCOUNT AUTHENTICATION (OWNER + EMPLOYEES)
   ============================================================================ */

export type AdminRole = 'owner' | 'employee';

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
    displayName: 'Direction AVERO (Propriétaire)',
    role: 'owner',
    roleLabel: 'Propriétaire',
  },
  {
    id: 'acc-emp-1',
    username: 'vendeur',
    email: 'commercial@avero.tn',
    password: 'brico2026',
    displayName: 'Karim — Service Commercial',
    role: 'employee',
    roleLabel: 'Employé · Commercial',
  },
  {
    id: 'acc-emp-2',
    username: 'magasinier',
    email: 'stock@avero.tn',
    password: 'stock2026',
    displayName: 'Sami — Gestionnaire Stock',
    role: 'employee',
    roleLabel: 'Employé · Stock',
  },
];

/**
 * Checks whether a URL hash corresponds to the secret admin entry route.
 */
export function isSecretAdminHash(hash: string): boolean {
  const normalized = (hash || '').trim().toLowerCase();
  return (
    normalized === '#admin' ||
    normalized === '#/admin' ||
    normalized === '#avero-admin' ||
    normalized === '#/avero-admin'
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
  status: OrderStatus;
}

export interface OrderFormInput {
  customerName: string;
  customerPhone: string;
  customerGovernorate: string;
  customerAddress: string;
}

/**
 * Validates the Quick Order Checkout Form inside CartDrawer.
 */
export function validateOrderInput(input: Partial<OrderFormInput>): {
  valid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};

  if (!input.customerName || input.customerName.trim().length < 2) {
    errors.customerName = 'Veuillez saisir votre nom complet.';
  }

  const digitsOnly = (input.customerPhone || '').replace(/\D/g, '');
  if (digitsOnly.length < 8) {
    errors.customerPhone = 'Veuillez saisir un numéro de téléphone valide (8 chiffres).';
  }

  if (!input.customerGovernorate || input.customerGovernorate.trim().length === 0) {
    errors.customerGovernorate = 'Veuillez sélectionner votre gouvernorat.';
  }

  if (!input.customerAddress || input.customerAddress.trim().length < 4) {
    errors.customerAddress = 'Veuillez préciser votre adresse de livraison.';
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
    id: `ord-${Date.now()}`,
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
    status: 'en_attente',
  };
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

