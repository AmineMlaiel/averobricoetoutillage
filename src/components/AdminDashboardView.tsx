import React, { useState, useRef, useEffect } from 'react';
import {
  Package,
  Tag,
  Award,
  TrendingUp,
  Plus,
  Pencil,
  Trash2,
  Search,
  RotateCcw,
  CheckCircle2,
  Eye,
  Sparkles,
  Wrench,
  LogOut,
  Upload,
  ShoppingBag,
  Clock,
  Phone,
  MapPin,
  UserCheck,
  Image as ImageIcon,
  FolderKanban,
  Truck,
  Users,
  X,
} from 'lucide-react';
import {
  type Product,
  type BrandName,
  type ProductSection,
  type ProductCategory,
  type AdminAccount,
  type AdminRole,
  type AdminSession,
  type ClientAccount,
  type CustomerOrder,
  type OrderStatus,
  type DashboardTab,
  type CatalogCategoryItem,
  type CatalogBrandItem,
  type ShipmentRecord,
  type ShipmentStatus,
  getAllowedTabsForRole,
  getDefaultTabForRole,
  createShipmentRecord,
  computeKpiStats,
  formatTND,
  filterProducts,
  validateProductInput,
  calculateDiscountPercent,
} from '../utils/catalogLogic';
import { ADMIN_IMAGE_PRESETS, type QuickImagePreset } from '../utils/productArtwork';
import {
  DeleteConfirmModal,
  type DeleteConfirmTarget,
} from './DeleteConfirmModal';
import {
  TaxonomyCrudPanel,
  ShipmentsCrudPanel,
  UsersCrudPanel,
} from './DashboardCrudPanels';
import { type ToastVariant } from './ToastContainer';

interface AdminDashboardViewProps {
  products: Product[];
  orders: CustomerOrder[];
  categories: CatalogCategoryItem[];
  brands: CatalogBrandItem[];
  shipments: ShipmentRecord[];
  staffAccounts: AdminAccount[];
  clientAccounts: ClientAccount[];
  adminSession: AdminSession;
  onSaveProduct: (product: Product, isEdit: boolean) => void;
  onDeleteProduct: (productId: string) => void;
  onSaveCategory: (category: CatalogCategoryItem, isEdit: boolean) => void;
  onDeleteCategory: (categoryId: string) => void;
  onSaveBrand: (brand: CatalogBrandItem, isEdit: boolean) => void;
  onDeleteBrand: (brandId: string) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onDeleteOrder: (orderId: string) => void;
  onSaveShipment: (shipment: ShipmentRecord, isEdit: boolean) => void;
  onUpdateShipmentStatus: (shipmentId: string, status: ShipmentStatus) => void;
  onDeleteShipment: (shipmentId: string) => void;
  onSaveStaffAccount: (account: AdminAccount, isEdit: boolean) => void;
  onUpdateStaffRole: (accountId: string, role: AdminRole) => void;
  onDeleteStaffAccount: (accountId: string) => void;
  onDeleteClientAccount: (clientId: string) => void;
  onShowToast: (title: string, description?: string, variant?: ToastVariant) => void;
  onResetDemoData: () => void;
  onSwitchToStorefront: () => void;
  onLogout: () => void;
}

const SECTIONS: { value: ProductSection; label: string }[] = [
  { value: 'selection', label: 'Notre sélection' },
  { value: 'offre_semaine', label: 'Offre De La Semaine' },
  { value: 'nouveautes', label: 'Nouveautés' },
];

const PROMO_BADGE_OPTIONS = [
  { value: 'AUTO', label: 'Automatique (calculer % ou En stock)' },
  { value: 'En stock', label: 'En stock' },
  { value: 'Promo', label: 'Promo' },
  { value: '-15%', label: '-15%' },
  { value: '-20%', label: '-20%' },
  { value: '-25%', label: '-25%' },
  { value: '-30%', label: '-30%' },
  { value: 'Nouveau', label: 'Nouveau' },
];

const ORDER_STATUS_CONFIG: Record<
  OrderStatus,
  { label: string; badgeClass: string }
> = {
  en_attente: {
    label: 'En attente',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-300',
  },
  confirmee: {
    label: 'Confirmée',
    badgeClass: 'bg-sky-100 text-[#0c4a6e] border-sky-300',
  },
  expediee: {
    label: 'Expédiée',
    badgeClass: 'bg-indigo-100 text-indigo-800 border-indigo-300',
  },
  livree: {
    label: 'Livrée',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  },
  annulee: {
    label: 'Annulée',
    badgeClass: 'bg-red-100 text-red-800 border-red-300',
  },
};

/**
 * Converts an uploaded image File into a compressed Base64 Data URL so large phone/PC photos
 * render instantaneously and store reliably inside localStorage.
 */
function fileToOptimizedDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Impossible de lire le fichier image.'));
    reader.onload = () => {
      const rawDataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!rawDataUrl) {
        reject(new Error('Fichier image vide.'));
        return;
      }

      // Resize via canvas if larger than 640px to keep localStorage lightweight
      const img = new Image();
      img.onload = () => {
        try {
          const maxDim = 640;
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(rawDataUrl);
            return;
          }
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.86));
        } catch {
          resolve(rawDataUrl);
        }
      };
      img.onerror = () => resolve(rawDataUrl);
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  products,
  orders,
  categories,
  brands,
  shipments,
  staffAccounts,
  clientAccounts,
  adminSession,
  onSaveProduct,
  onDeleteProduct,
  onSaveCategory,
  onDeleteCategory,
  onSaveBrand,
  onDeleteBrand,
  onUpdateOrderStatus,
  onDeleteOrder,
  onSaveShipment,
  onUpdateShipmentStatus,
  onDeleteShipment,
  onSaveStaffAccount,
  onUpdateStaffRole,
  onDeleteStaffAccount,
  onDeleteClientAccount,
  onShowToast,
  onResetDemoData,
  onSwitchToStorefront,
  onLogout,
}) => {
  const allowedTabs = getAllowedTabsForRole(adminSession.role);
  const [activeTab, setActiveTab] = useState<DashboardTab>(() =>
    getDefaultTabForRole(adminSession.role)
  );
  const [deleteTarget, setDeleteTarget] = useState<DeleteConfirmTarget | null>(null);

  useEffect(() => {
    const allowed = getAllowedTabsForRole(adminSession.role);
    if (!allowed.includes(activeTab)) {
      setActiveTab(getDefaultTabForRole(adminSession.role));
    }
  }, [adminSession.role, activeTab]);

  const categoryNames = Array.from(
    new Set([...categories.map((c) => c.name), ...products.map((p) => p.category)])
  );
  const brandNames = Array.from(
    new Set([...brands.map((b) => b.name), ...products.map((p) => p.brand)])
  );

  const isAdmin = adminSession.role === 'owner';
  const isExpediteur = adminSession.role === 'expediteur';
  const isMagazin = adminSession.role === 'magazin' || adminSession.role === 'employee';

  // Product Form state
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [brand, setBrand] = useState<BrandName>(brandNames[0] || 'AVERO PRO');
  const [sku, setSku] = useState('');
  const [price, setPrice] = useState('');
  const [oldPrice, setOldPrice] = useState('');
  const [section, setSection] = useState<ProductSection>('selection');
  const [category, setCategory] = useState<ProductCategory>(
    categoryNames[0] || 'Plomberie & Sanitaire'
  );
  const [inStock, setInStock] = useState<boolean>(true);
  const [discountBadge, setDiscountBadge] = useState<string>('AUTO');
  const [image, setImage] = useState(ADMIN_IMAGE_PRESETS[0].image);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    ADMIN_IMAGE_PRESETS[0].id
  );
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Products Table filter state
  const [tableSearch, setTableSearch] = useState('');
  const [tableSection, setTableSection] = useState<ProductSection | 'all'>('all');
  const [tableCategory, setTableCategory] = useState<string>('ALL');
  const [tableBrand, setTableBrand] = useState<string>('ALL');

  // Orders Tab filter state
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<OrderStatus | 'ALL'>('ALL');

  const kpi = computeKpiStats(products);

  const filteredTableProducts = filterProducts(products, {
    searchQuery: tableSearch,
    section: tableSection,
    category: tableCategory === 'ALL' ? null : tableCategory,
    brand: tableBrand,
  });

  const pendingOrdersCount = orders.filter((o) => o.status === 'en_attente').length;
  const confirmedOrDeliveredOrdersCount = orders.filter(
    (o) => o.status === 'confirmee' || o.status === 'expediee' || o.status === 'livree'
  ).length;
  const totalOrdersRevenue = orders
    .filter((o) => o.status !== 'annulee')
    .reduce((sum, o) => sum + o.subtotal, 0);

  const filteredOrders = orders.filter((order) => {
    if (orderStatusFilter !== 'ALL' && order.status !== orderStatusFilter) {
      return false;
    }
    const q = orderSearch.trim().toLowerCase();
    if (q.length > 0) {
      const hay =
        `${order.orderNumber} ${order.customerName} ${order.customerPhone} ${order.customerGovernorate} ${order.customerAddress}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const showToast = (msg: string, variant: ToastVariant = 'success') => {
    onShowToast(msg, undefined, variant);
  };

  const resetForm = () => {
    setEditingId(null);
    setShowProductForm(false);
    setName('');
    setBrand('AVERO PRO');
    setSku('');
    setPrice('');
    setOldPrice('');
    setSection('selection');
    setCategory('Plomberie & Sanitaire');
    setInStock(true);
    setDiscountBadge('AUTO');
    setImage(ADMIN_IMAGE_PRESETS[0].image);
    setUploadedFileName(null);
    setSelectedPresetId(ADMIN_IMAGE_PRESETS[0].id);
    setFormErrors({});
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleApplyPreset = (preset: QuickImagePreset) => {
    setSelectedPresetId(preset.id);
    setImage(preset.image);
    setUploadedFileName(null);
    if (!editingId) {
      setName(preset.defaultName);
      setBrand(preset.defaultBrand);
      setSku(preset.defaultSku);
      setPrice(String(preset.defaultPrice));
      setOldPrice(String(preset.defaultOldPrice));
      setCategory(preset.defaultCategory);
      setFormErrors({});
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const dataUrl = await fileToOptimizedDataUrl(file);
      setImage(dataUrl);
      setUploadedFileName(file.name);
      setSelectedPresetId('');
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next.image;
        return next;
      });
      showToast(`Photo "${file.name}" chargée et prête avec aperçu instantané !`);
    } catch {
      showToast("Erreur lors du chargement de l'image. Veuillez essayer un autre fichier.");
    }
  };

  const handleStartEdit = (product: Product) => {
    setActiveTab('products');
    setShowProductForm(true);
    setEditingId(product.id);
    setName(product.name);
    setBrand(product.brand);
    setSku(product.sku);
    setPrice(String(product.price));
    setOldPrice(String(product.oldPrice));
    setSection(product.section);
    setCategory(product.category);
    setInStock(product.inStock);
    setDiscountBadge(product.discountBadge || 'AUTO');
    setImage(product.image);
    setUploadedFileName(
      product.image.startsWith('data:image/') ? 'Image personnalisée (Base64)' : null
    );
    setFormErrors({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateProductInput({
      name,
      sku,
      price,
      oldPrice,
      image,
    });

    if (!validation.valid) {
      setFormErrors(validation.errors);
      return;
    }

    const numericPrice = Number(price);
    const numericOldPrice = oldPrice ? Number(oldPrice) : numericPrice;
    const safeOldPrice = numericOldPrice >= numericPrice ? numericOldPrice : numericPrice;

    let resolvedBadge = discountBadge;
    if (discountBadge === 'AUTO') {
      const pct = calculateDiscountPercent(numericPrice, safeOldPrice);
      resolvedBadge = pct > 0 ? `-${pct}%` : 'En stock';
    }

    const payload: Product = {
      id: editingId || `prod-${Date.now()}`,
      name: name.trim(),
      brand,
      sku: sku.trim().toUpperCase(),
      badgeText: sku.trim().toUpperCase(),
      price: numericPrice,
      oldPrice: safeOldPrice,
      section,
      category,
      image: image.trim(),
      rating: 5,
      inStock,
      isNew: section === 'nouveautes' || resolvedBadge === 'Nouveau',
      discountBadge: resolvedBadge,
      secondaryBadge: inStock ? undefined : 'RUPTURE DE STOCK',
    };

    onSaveProduct(payload, Boolean(editingId));
    showToast(
      editingId
        ? `Produit "${payload.name}" mis à jour avec succès !`
        : `Nouveau produit "${payload.name}" ajouté au catalogue !`
    );
    resetForm();
  };

  const sectionLabel = (sec: ProductSection) => {
    if (sec === 'selection') return 'Notre sélection';
    if (sec === 'offre_semaine') return 'Offre De La Semaine';
    return 'Nouveautés';
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-16">
      {/* Top Admin Header Bar */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-2xs">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0c4a6e]">
              <Wrench className="w-3.5 h-3.5" />
              <span>
                {isAdmin
                  ? 'Espace Admin — AVERO Brico & Outillage'
                  : isExpediteur
                    ? 'Espace Expéditeur — Livraisons & Colis'
                    : 'Espace Magazin — Produits, Stock & Catégories'}
              </span>
              <span
                data-testid="active-role-badge"
                className="inline-flex items-center gap-1 text-slate-600 text-[11px] font-bold normal-case"
              >
                <span aria-hidden="true">·</span>
                <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>
                  {adminSession.displayName} ({adminSession.roleLabel})
                </span>
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-0.5">
              {isAdmin
                ? 'Administration Globale : Catalogue, Commandes, Expéditions & Comptes'
                : isExpediteur
                  ? 'Gestion des Expéditions, Livraisons & Commandes à Expédier'
                  : 'Gestion Magazin : Inventaire Produits, Catégories & Commandes'}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isAdmin && (
              <button
                type="button"
                onClick={onResetDemoData}
                className="px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Réinitialiser le catalogue</span>
              </button>
            )}

            <button
              type="button"
              onClick={onSwitchToStorefront}
              className="px-3.5 py-2 rounded-lg bg-[#0c4a6e] hover:bg-[#08334e] text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer whitespace-nowrap"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Voir la Boutique</span>
            </button>

            <button
              type="button"
              data-testid="admin-logout-btn"
              onClick={onLogout}
              className="px-3.5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Déconnexion</span>
            </button>
          </div>
        </div>

        {/* Role-Aware Navigation Tabs */}
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-1 overflow-x-auto border-t border-slate-100 pt-2">
          {allowedTabs.includes('products') && (
            <button
              type="button"
              data-testid="tab-admin-products"
              onClick={() => setActiveTab('products')}
              className={`px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider border-b-2 flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'products'
                  ? 'border-[#0c4a6e] text-[#0c4a6e] bg-sky-50/50'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Package className="w-4 h-4" />
              <span>
                {isMagazin
                  ? `Produits & Stock (${products.length})`
                  : isExpediteur
                    ? `Liste Produits (${products.length})`
                    : `Produits (${products.length})`}
              </span>
            </button>
          )}

          {allowedTabs.includes('taxonomy') && (
            <button
              type="button"
              data-testid="tab-admin-taxonomy"
              onClick={() => setActiveTab('taxonomy')}
              className={`px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider border-b-2 flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'taxonomy'
                  ? 'border-[#0c4a6e] text-[#0c4a6e] bg-sky-50/50'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <FolderKanban className="w-4 h-4" />
              <span>
                {isAdmin
                  ? `Catégories & Marques (${categories.length}/${brands.length})`
                  : `Catégories (${categories.length})`}
              </span>
            </button>
          )}

          {allowedTabs.includes('shipments') && (
            <button
              type="button"
              data-testid="tab-admin-shipments"
              onClick={() => setActiveTab('shipments')}
              className={`px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider border-b-2 flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'shipments'
                  ? 'border-[#0c4a6e] text-[#0c4a6e] bg-sky-50/50'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Truck className="w-4 h-4" />
              <span>Expéditions &amp; Livraisons ({shipments.length})</span>
            </button>
          )}

          {allowedTabs.includes('orders') && (
            <button
              type="button"
              data-testid="tab-admin-orders"
              onClick={() => setActiveTab('orders')}
              className={`px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider border-b-2 flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'orders'
                  ? 'border-[#0c4a6e] text-[#0c4a6e] bg-sky-50/50'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>
                {isExpediteur
                  ? `Commandes à expédier (${orders.length})`
                  : isMagazin
                    ? `Commandes assignées (${orders.length})`
                    : `Commandes (${orders.length})`}
              </span>
              {pendingOrdersCount > 0 && (
                <span
                  data-testid="pending-orders-badge"
                  className="px-1.5 py-0.5 rounded bg-[#dc2626] text-white text-[10px] font-black tabular-nums"
                >
                  {pendingOrdersCount} nouv.
                </span>
              )}
            </button>
          )}

          {allowedTabs.includes('users') && (
            <button
              type="button"
              data-testid="tab-admin-users"
              onClick={() => setActiveTab('users')}
              className={`px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider border-b-2 flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'users'
                  ? 'border-[#0c4a6e] text-[#0c4a6e] bg-sky-50/50'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>
                Utilisateurs ({staffAccounts.length + clientAccounts.length})
              </span>
            </button>
          )}
        </div>
      </div>

      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {activeTab === 'products' && allowedTabs.includes('products') ? (
          <>
            {/* ===============================================================
                1. KPI SUMMARY CARDS (4 Cards)
               =============================================================== */}
            <section
              aria-label="Indicateurs clés du catalogue"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
            >
              <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-slate-500 block">
                    Total Produits
                  </span>
                  <span
                    data-testid="kpi-total-products"
                    className="text-2xl font-black text-slate-900 tabular-nums mt-1 block"
                  >
                    {kpi.totalProducts}
                  </span>
                  <span className="text-[11px] text-slate-400 mt-0.5 block">
                    Synchronisés sur la boutique
                  </span>
                </div>
                <div className="w-11 h-11 rounded-lg bg-sky-50 text-[#0c4a6e] flex items-center justify-center">
                  <Package className="w-5 h-5" />
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-slate-500 block">
                    Produits en Promo
                  </span>
                  <span
                    data-testid="kpi-promo-products"
                    className="text-2xl font-black text-[#dc2626] tabular-nums mt-1 block"
                  >
                    {kpi.promoProducts}
                  </span>
                  <span className="text-[11px] text-slate-400 mt-0.5 block">
                    Offres actives avec remise
                  </span>
                </div>
                <div className="w-11 h-11 rounded-lg bg-red-50 text-[#dc2626] flex items-center justify-center">
                  <Tag className="w-5 h-5" />
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-slate-500 block">
                    Marques actives
                  </span>
                  <span
                    data-testid="kpi-active-brands"
                    className="text-2xl font-black text-slate-900 tabular-nums mt-1 block"
                  >
                    {kpi.activeBrands}
                  </span>
                  <span className="text-[11px] text-slate-400 mt-0.5 block">
                    AVERO, EMTOP, TOTAL, WADFOW...
                  </span>
                </div>
                <div className="w-11 h-11 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                  <Award className="w-5 h-5" />
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-slate-500 block">
                    Valeur moyenne
                  </span>
                  <span
                    data-testid="kpi-average-price"
                    className="text-xl font-black text-emerald-700 tabular-nums mt-1 block"
                  >
                    {formatTND(kpi.averagePrice)}
                  </span>
                  <span className="text-[11px] text-slate-400 mt-0.5 block">
                    Prix moyen par article TTC
                  </span>
                </div>
                <div className="w-11 h-11 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5" />
                </div>
              </div>
            </section>

            {/* ===============================================================
                2. COLLAPSIBLE ADD / EDIT PRODUCT FORM (Opens on demand)
               =============================================================== */}
            {(showProductForm || editingId !== null) && (
            <section
              aria-label="Formulaire d'ajout ou modification de produit"
              data-testid="product-editor-form-section"
              className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-5 border-b border-slate-200">
                <div>
                  <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                    {editingId ? (
                      <>
                        <Pencil className="w-4 h-4 text-[#0c4a6e]" />
                        <span>Modifier le produit sélectionné</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4 text-[#0c4a6e]" />
                        <span>Ajouter un nouveau produit au catalogue</span>
                      </>
                    )}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Téléversez directement une photo depuis votre téléphone/PC ou choisissez un
                    modèle rapide ci-dessous.
                  </p>
                </div>

                <button
                  type="button"
                  data-testid="close-product-form-btn"
                  onClick={resetForm}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-100 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>{editingId ? 'Annuler la modification' : 'Fermer le formulaire'}</span>
                </button>
              </div>

              {/* Quick Image Presets */}
              <div className="mb-6">
                <label className="block text-xs font-bold text-slate-700 mb-2 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#0c4a6e]" />
                  <span>Presets Images Rapides (1 clic pour pré-remplir un produit) :</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                  {ADMIN_IMAGE_PRESETS.map((preset) => {
                    const isSelected =
                      selectedPresetId === preset.id && image === preset.image;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleApplyPreset(preset)}
                        className={`p-2 rounded-lg border text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                          isSelected
                            ? 'border-[#0c4a6e] bg-sky-50/70 ring-2 ring-[#0c4a6e]/20'
                            : 'border-slate-200 hover:border-slate-300 bg-slate-50/50'
                        }`}
                      >
                        <img
                          src={preset.image}
                          alt={preset.label}
                          className="w-10 h-10 rounded bg-white border border-slate-200 object-contain p-0.5 shrink-0"
                        />
                        <div className="min-w-0">
                          <span className="text-xs font-bold text-slate-900 block truncate">
                            {preset.label}
                          </span>
                          <span className="text-[10px] text-slate-500 block truncate">
                            {preset.defaultBrand}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Product Form Fields */}
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Row 1: Nom, Marque, SKU, Catégorie */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="md:col-span-2">
                    <label
                      htmlFor="admin-prod-name"
                      className="block text-xs font-bold text-slate-700 mb-1"
                    >
                      Nom du produit *
                    </label>
                    <input
                      id="admin-prod-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ex: Mitigeur Évier Cuisine Chromé Bec Haut"
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0c4a6e]"
                    />
                    {formErrors.name && (
                      <p className="text-[11px] text-red-600 mt-1">{formErrors.name}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="admin-prod-brand"
                      className="block text-xs font-bold text-slate-700 mb-1"
                    >
                      Marque *
                    </label>
                    <select
                      id="admin-prod-brand"
                      value={brand}
                      onChange={(e) => setBrand(e.target.value as BrandName)}
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0c4a6e]"
                    >
                      {brandNames.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-prod-sku"
                      className="block text-xs font-bold text-slate-700 mb-1"
                    >
                      Référence SKU *
                    </label>
                    <input
                      id="admin-prod-sku"
                      type="text"
                      value={sku}
                      onChange={(e) => setSku(e.target.value)}
                      placeholder="Ex: PLB-1042 ou SAN-2085"
                      className="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0c4a6e]"
                    />
                    {formErrors.sku && (
                      <p className="text-[11px] text-red-600 mt-1">{formErrors.sku}</p>
                    )}
                  </div>
                </div>

                {/* Row 2: Prix actuel, Ancien prix, Section, Catégorie, Stock, Badge Promo */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
                  <div>
                    <label
                      htmlFor="admin-prod-price"
                      className="block text-xs font-bold text-slate-700 mb-1"
                    >
                      Prix actuel (TND) *
                    </label>
                    <input
                      id="admin-prod-price"
                      type="number"
                      step="0.001"
                      min="0"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      placeholder="Ex: 74.900"
                      className="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0c4a6e]"
                    />
                    {formErrors.price && (
                      <p className="text-[11px] text-red-600 mt-1">{formErrors.price}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="admin-prod-oldprice"
                      className="block text-xs font-bold text-slate-700 mb-1"
                    >
                      Ancien prix (TND)
                    </label>
                    <input
                      id="admin-prod-oldprice"
                      type="number"
                      step="0.001"
                      min="0"
                      value={oldPrice}
                      onChange={(e) => setOldPrice(e.target.value)}
                      placeholder="Ex: 92.000"
                      className="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0c4a6e]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="admin-prod-category"
                      className="block text-xs font-bold text-slate-700 mb-1"
                    >
                      Catégorie *
                    </label>
                    <select
                      id="admin-prod-category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value as ProductCategory)}
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0c4a6e]"
                    >
                      {categoryNames.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-prod-section"
                      className="block text-xs font-bold text-slate-700 mb-1"
                    >
                      Section Boutique *
                    </label>
                    <select
                      id="admin-prod-section"
                      value={section}
                      onChange={(e) => setSection(e.target.value as ProductSection)}
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0c4a6e]"
                    >
                      {SECTIONS.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-prod-stock"
                      className="block text-xs font-bold text-slate-700 mb-1"
                    >
                      Disponibilité Stock *
                    </label>
                    <select
                      id="admin-prod-stock"
                      value={inStock ? 'in_stock' : 'out_of_stock'}
                      onChange={(e) => setInStock(e.target.value === 'in_stock')}
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0c4a6e]"
                    >
                      <option value="in_stock">En stock (Disponible)</option>
                      <option value="out_of_stock">Rupture de stock</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-prod-badge"
                      className="block text-xs font-bold text-slate-700 mb-1"
                    >
                      Badge Promo
                    </label>
                    <select
                      id="admin-prod-badge"
                      value={discountBadge}
                      onChange={(e) => setDiscountBadge(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0c4a6e]"
                    >
                      {PROMO_BADGE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Row 3: Direct Image Upload (File -> Base64 Data URL with Instant Preview) + Optional Image URL */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                  {/* Live Image Preview */}
                  <div className="lg:col-span-2 flex items-center gap-3">
                    <div className="w-16 h-16 rounded-lg bg-white border border-slate-300 flex items-center justify-center p-1 shrink-0 shadow-2xs overflow-hidden">
                      {image ? (
                        <img
                          src={image}
                          alt="Aperçu produit"
                          data-testid="admin-image-preview"
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <ImageIcon className="w-6 h-6 text-slate-300" />
                      )}
                    </div>
                    <div className="lg:hidden">
                      <span className="text-xs font-bold text-slate-800 block">
                        Aperçu direct
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {uploadedFileName || 'Image active'}
                      </span>
                    </div>
                  </div>

                  {/* Direct File Upload Input */}
                  <div className="lg:col-span-5">
                    <label
                      htmlFor="admin-prod-file"
                      className="block text-xs font-bold text-slate-700 mb-1"
                    >
                      Téléverser une photo depuis Téléphone / PC (Base64 instantané)
                    </label>
                    <div className="flex items-center gap-2">
                      <label
                        htmlFor="admin-prod-file"
                        className="px-3.5 py-2 rounded-lg bg-[#0c4a6e] hover:bg-[#08334e] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors shrink-0"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>Choisir une photo...</span>
                      </label>
                      <input
                        ref={fileInputRef}
                        id="admin-prod-file"
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="text-xs text-slate-600 file:hidden cursor-pointer truncate"
                      />
                    </div>
                    {uploadedFileName && (
                      <p className="text-[11px] text-emerald-700 font-semibold mt-1">
                        ✓ Fichier chargé : {uploadedFileName}
                      </p>
                    )}
                  </div>

                  {/* Optional Image URL Input */}
                  <div className="lg:col-span-5">
                    <label
                      htmlFor="admin-prod-image"
                      className="block text-xs font-bold text-slate-700 mb-1"
                    >
                      Ou URL / Data URL de l'image *
                    </label>
                    <input
                      id="admin-prod-image"
                      type="text"
                      value={image}
                      onChange={(e) => {
                        setImage(e.target.value);
                        setUploadedFileName(null);
                      }}
                      placeholder="https://... ou photo téléversée"
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0c4a6e]"
                    />
                    {formErrors.image && (
                      <p className="text-[11px] text-red-600 mt-1">{formErrors.image}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="submit"
                    data-testid="admin-save-product-btn"
                    className="px-5 py-2.5 rounded-lg bg-[#0c4a6e] hover:bg-[#08334e] text-white text-xs font-extrabold uppercase tracking-wider flex items-center gap-2 transition-colors shadow-xs cursor-pointer"
                  >
                    {editingId ? (
                      <>
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Enregistrer les modifications</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4" />
                        <span>Ajouter le produit</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </section>
            )}

            {/* ===============================================================
                3. PRODUCT MANAGEMENT TABLE (Always Visible Above the Fold)
               =============================================================== */}
            <section
              aria-label="Tableau de gestion des produits"
              className="bg-white border border-slate-200 rounded-xl overflow-hidden"
            >
              <div className="p-5 border-b border-slate-200 flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-extrabold text-slate-900">
                      Liste des Produits ({filteredTableProducts.length} sur {products.length})
                    </h2>
                    <p className="text-xs text-slate-500">
                      Consultez, modifiez ou supprimez n'importe quel produit du catalogue en temps réel.
                    </p>
                  </div>

                  <button
                    type="button"
                    data-testid="toggle-add-product-btn"
                    onClick={() => {
                      if (showProductForm && !editingId) {
                        setShowProductForm(false);
                      } else {
                        setEditingId(null);
                        setShowProductForm(true);
                      }
                    }}
                    className="px-4 py-2 rounded-lg bg-[#0c4a6e] hover:bg-[#08334e] text-white text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{showProductForm && !editingId ? 'Masquer le formulaire' : 'Ajouter un produit'}</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="relative min-w-[200px]">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      value={tableSearch}
                      onChange={(e) => setTableSearch(e.target.value)}
                      placeholder="Chercher nom, SKU, marque..."
                      aria-label="Filtrer le tableau des produits"
                      className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:bg-white focus:border-[#0c4a6e]"
                    />
                  </div>

                  <select
                    value={tableCategory}
                    onChange={(e) => setTableCategory(e.target.value)}
                    aria-label="Filtrer par catégorie"
                    className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-[#0c4a6e]"
                  >
                    <option value="ALL">Toutes les catégories</option>
                    {categoryNames.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>

                  <select
                    value={tableSection}
                    onChange={(e) =>
                      setTableSection(e.target.value as ProductSection | 'all')
                    }
                    aria-label="Filtrer par section"
                    className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-[#0c4a6e]"
                  >
                    <option value="all">Toutes les sections</option>
                    {SECTIONS.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>

                  <select
                    value={tableBrand}
                    onChange={(e) => setTableBrand(e.target.value)}
                    aria-label="Filtrer par marque"
                    className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-[#0c4a6e]"
                  >
                    <option value="ALL">Toutes les marques</option>
                    {brandNames.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="py-3 px-4">Image</th>
                      <th className="py-3 px-4">Nom &amp; SKU</th>
                      <th className="py-3 px-4">Marque</th>
                      <th className="py-3 px-4">Section &amp; Stock</th>
                      <th className="py-3 px-4 text-right">Prix (TND)</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-xs">
                    {filteredTableProducts.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-10 text-center text-slate-500">
                          Aucun produit trouvé pour ces critères de filtre.
                        </td>
                      </tr>
                    ) : (
                      filteredTableProducts.map((product) => (
                        <tr
                          key={product.id}
                          className={`hover:bg-slate-50/80 transition-colors ${
                            editingId === product.id ? 'bg-sky-50/60' : ''
                          }`}
                        >
                          <td className="py-2.5 px-4">
                            <div className="w-11 h-11 rounded border border-slate-200 bg-white flex items-center justify-center p-1">
                              <img
                                src={product.image}
                                alt={product.name}
                                className="w-full h-full object-contain"
                              />
                            </div>
                          </td>

                          <td className="py-2.5 px-4">
                            <div
                              className="font-bold text-slate-900 max-w-xs truncate"
                              title={product.name}
                            >
                              {product.name}
                            </div>
                            <div className="text-[11px] text-slate-500 font-mono">
                              SKU: {product.sku} · {product.category}
                            </div>
                          </td>

                          <td className="py-2.5 px-4">
                            <span className="font-bold text-slate-700">{product.brand}</span>
                          </td>

                          <td className="py-2.5 px-4">
                            <div className="text-slate-700 font-medium">
                              {sectionLabel(product.section)}
                            </div>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <button
                                type="button"
                                onClick={() => {
                                  const nextStock = !product.inStock;
                                  onSaveProduct(
                                    {
                                      ...product,
                                      inStock: nextStock,
                                      secondaryBadge: nextStock
                                        ? undefined
                                        : 'RUPTURE DE STOCK',
                                    },
                                    true
                                  );
                                  onShowToast(
                                    'Stock mis à jour',
                                    `${product.name} : ${nextStock ? 'En stock' : 'Rupture'}`,
                                    'info'
                                  );
                                }}
                                title="Cliquer pour basculer la disponibilité en stock"
                                className={`inline-block text-[10px] font-bold px-1.5 py-0.5 rounded cursor-pointer transition-colors ${
                                  product.inStock
                                    ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                                    : 'bg-red-100 text-red-800 hover:bg-red-200'
                                }`}
                              >
                                {product.inStock ? 'En stock' : 'Rupture'}
                              </button>
                              {product.discountBadge && (
                                <span className="inline-block text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                                  {product.discountBadge}
                                </span>
                              )}
                            </div>
                          </td>

                          <td className="py-2.5 px-4 text-right tabular-nums">
                            <div className="font-extrabold text-[#dc2626]">
                              {formatTND(product.price)}
                            </div>
                            {product.oldPrice > product.price && (
                              <div className="text-[11px] text-slate-400 line-through">
                                {formatTND(product.oldPrice)}
                              </div>
                            )}
                          </td>

                          <td className="py-2.5 px-4 text-right">
                            <div className="inline-flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleStartEdit(product)}
                                title="Modifier ce produit"
                                aria-label={`Modifier ${product.name}`}
                                className="px-2.5 py-1 rounded border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
                              >
                                <Pencil className="w-3 h-3" />
                                <span>Modifier</span>
                              </button>

                              <button
                                type="button"
                                data-testid={`delete-product-${product.sku}`}
                                onClick={() =>
                                  setDeleteTarget({
                                    entityLabel: 'Produit du catalogue',
                                    itemName: product.name,
                                    description: `SKU : ${product.sku} · ${product.brand} · ${formatTND(product.price)}`,
                                    onConfirm: () => {
                                      if (editingId === product.id) {
                                        resetForm();
                                      }
                                      onDeleteProduct(product.id);
                                    },
                                  })
                                }
                                title="Supprimer ce produit"
                                aria-label={`Supprimer ${product.name}`}
                                className="px-2.5 py-1 rounded border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                                <span>Supprimer</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        ) : activeTab === 'taxonomy' && allowedTabs.includes('taxonomy') ? (
          <TaxonomyCrudPanel
            canManageBrands={isAdmin}
            products={products}
            categories={categories}
            brands={brands}
            onSaveCategory={onSaveCategory}
            onDeleteCategory={onDeleteCategory}
            onSaveBrand={onSaveBrand}
            onDeleteBrand={onDeleteBrand}
            onRequestDelete={setDeleteTarget}
            onShowToast={onShowToast}
          />
        ) : activeTab === 'shipments' && allowedTabs.includes('shipments') ? (
          <ShipmentsCrudPanel
            shipments={shipments}
            orders={orders}
            onSaveShipment={onSaveShipment}
            onUpdateShipmentStatus={onUpdateShipmentStatus}
            onDeleteShipment={onDeleteShipment}
            onRequestDelete={setDeleteTarget}
            onShowToast={onShowToast}
          />
        ) : activeTab === 'users' && allowedTabs.includes('users') ? (
          <UsersCrudPanel
            adminSession={adminSession}
            staffAccounts={staffAccounts}
            clientAccounts={clientAccounts}
            orders={orders}
            onSaveStaffAccount={onSaveStaffAccount}
            onUpdateStaffRole={onUpdateStaffRole}
            onDeleteStaffAccount={onDeleteStaffAccount}
            onDeleteClientAccount={onDeleteClientAccount}
            onRequestDelete={setDeleteTarget}
            onShowToast={onShowToast}
          />
        ) : (
          /* =================================================================
             TAB 2: COMMANDES CLIENTS (INCOMING ORDERS MANAGEMENT)
             ================================================================= */
          <>
            {/* Order KPI Cards */}
            <section
              aria-label="Indicateurs des commandes clients"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
            >
              <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-slate-500 block">
                    Total Commandes
                  </span>
                  <span
                    data-testid="kpi-total-orders"
                    className="text-2xl font-black text-slate-900 tabular-nums mt-1 block"
                  >
                    {orders.length}
                  </span>
                  <span className="text-[11px] text-slate-400 mt-0.5 block">
                    Reçues depuis la boutique
                  </span>
                </div>
                <div className="w-11 h-11 rounded-lg bg-sky-50 text-[#0c4a6e] flex items-center justify-center">
                  <ShoppingBag className="w-5 h-5" />
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-slate-500 block">
                    En Attente de Confirmation
                  </span>
                  <span
                    data-testid="kpi-pending-orders"
                    className="text-2xl font-black text-amber-600 tabular-nums mt-1 block"
                  >
                    {pendingOrdersCount}
                  </span>
                  <span className="text-[11px] text-slate-400 mt-0.5 block">
                    À appeler pour livraison
                  </span>
                </div>
                <div className="w-11 h-11 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                  <Clock className="w-5 h-5" />
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-slate-500 block">
                    Confirmées / Livrées
                  </span>
                  <span className="text-2xl font-black text-emerald-700 tabular-nums mt-1 block">
                    {confirmedOrDeliveredOrdersCount}
                  </span>
                  <span className="text-[11px] text-slate-400 mt-0.5 block">
                    Commandes validées
                  </span>
                </div>
                <div className="w-11 h-11 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-slate-500 block">
                    Chiffre d'Affaires Commandes
                  </span>
                  <span
                    data-testid="kpi-orders-revenue"
                    className="text-xl font-black text-[#dc2626] tabular-nums mt-1 block"
                  >
                    {formatTND(totalOrdersRevenue)}
                  </span>
                  <span className="text-[11px] text-slate-400 mt-0.5 block">
                    Paiement à la livraison TTC
                  </span>
                </div>
                <div className="w-11 h-11 rounded-lg bg-red-50 text-[#dc2626] flex items-center justify-center">
                  <TrendingUp className="w-5 h-5" />
                </div>
              </div>
            </section>

            {/* Orders Filter & List */}
            <section
              aria-label="Liste des commandes clients"
              className="bg-white border border-slate-200 rounded-xl overflow-hidden"
            >
              <div className="p-5 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-extrabold text-slate-900">
                    Suivi des Commandes Clients ({filteredOrders.length} sur {orders.length})
                  </h2>
                  <p className="text-xs text-slate-500">
                    Toutes les commandes passées via le panier client apparaissent ici en temps
                    réel.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="relative min-w-[220px]">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      value={orderSearch}
                      onChange={(e) => setOrderSearch(e.target.value)}
                      placeholder="Nom, téléphone, gouvernorat, réf..."
                      aria-label="Rechercher une commande"
                      className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:bg-white focus:border-[#0c4a6e]"
                    />
                  </div>

                  <select
                    value={orderStatusFilter}
                    onChange={(e) =>
                      setOrderStatusFilter(e.target.value as OrderStatus | 'ALL')
                    }
                    aria-label="Filtrer par statut de commande"
                    className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-[#0c4a6e]"
                  >
                    <option value="ALL">Tous les statuts</option>
                    <option value="en_attente">En attente</option>
                    <option value="confirmee">Confirmée</option>
                    <option value="expediee">Expédiée</option>
                    <option value="livree">Livrée</option>
                    <option value="annulee">Annulée</option>
                  </select>
                </div>
              </div>

              {filteredOrders.length === 0 ? (
                <div className="py-12 text-center text-slate-500 text-xs">
                  Aucune commande trouvée pour ces critères.
                </div>
              ) : (
                <div className="divide-y divide-slate-200">
                  {filteredOrders.map((order) => {
                    const statusMeta = ORDER_STATUS_CONFIG[order.status];
                    const formattedDate = new Date(order.createdAt).toLocaleString('fr-TN', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    });

                    return (
                      <div
                        key={order.id}
                        data-testid={`order-card-${order.orderNumber}`}
                        className="p-5 hover:bg-slate-50/60 transition-colors flex flex-col lg:flex-row lg:items-start justify-between gap-5"
                      >
                        {/* Left: Customer & Order Info */}
                        <div className="space-y-2 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-black px-2.5 py-0.5 rounded bg-slate-900 text-white">
                              {order.orderNumber}
                            </span>
                            <span
                              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${statusMeta.badgeClass}`}
                            >
                              {statusMeta.label}
                            </span>
                            <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                              Paiement : {order.paymentMethod || 'COD'}
                            </span>
                            <span className="text-xs text-slate-400">
                              Reçue le {formattedDate}
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs">
                            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                              <span className="text-[10px] font-bold uppercase text-slate-400 block">
                                Client
                              </span>
                              <div className="font-extrabold text-slate-900 mt-0.5">
                                {order.customerName}
                              </div>
                              <a
                                href={`tel:${order.customerPhone}`}
                                className="inline-flex items-center gap-1 text-[#0c4a6e] font-bold hover:underline mt-1"
                              >
                                <Phone className="w-3 h-3" />
                                <span>{order.customerPhone}</span>
                              </a>
                            </div>

                            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                              <span className="text-[10px] font-bold uppercase text-slate-400 block">
                                Adresse de Livraison ({order.customerGovernorate})
                              </span>
                              <div className="font-semibold text-slate-800 mt-0.5 flex items-start gap-1">
                                <MapPin className="w-3.5 h-3.5 text-[#ea580c] shrink-0 mt-0.5" />
                                <span>
                                  {order.customerAddress},{' '}
                                  <strong>{order.customerGovernorate}</strong>
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Ordered Items List */}
                          <div className="pt-1">
                            <span className="text-[11px] font-bold text-slate-500 block mb-1.5">
                              Articles commandés ({order.totalCount}) :
                            </span>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {order.items.map((item, idx) => (
                                <div
                                  key={`${order.id}-${item.productId}-${idx}`}
                                  className="flex items-center gap-2.5 p-2 rounded-lg border border-slate-200 bg-white text-xs"
                                >
                                  <img
                                    src={item.image}
                                    alt={item.name}
                                    className="w-9 h-9 rounded object-contain border border-slate-100 p-0.5 shrink-0"
                                  />
                                  <div className="min-w-0 flex-1">
                                    <div className="font-bold text-slate-900 truncate">
                                      {item.name}
                                    </div>
                                    <div className="text-[11px] text-slate-500 font-mono">
                                      {item.sku} · Qté : <strong>×{item.quantity}</strong> ·{' '}
                                      <span className="text-[#dc2626] font-bold">
                                        {formatTND(item.lineTotal)}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Right: Total & Status Management Controls */}
                        <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-200 shrink-0">
                          <div className="text-left lg:text-right">
                            <span className="text-[11px] font-semibold text-slate-500 block">
                              Total TTC (À la livraison)
                            </span>
                            <span className="text-lg font-black text-[#dc2626] tabular-nums">
                              {formatTND(order.subtotal)}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            {(isExpediteur || isAdmin) && (
                              <button
                                type="button"
                                onClick={() => {
                                  const created = createShipmentRecord(
                                    {
                                      orderNumber: order.orderNumber,
                                      orderId: order.id,
                                      customerName: order.customerName,
                                      customerPhone: order.customerPhone,
                                      governorate: order.customerGovernorate,
                                      address: order.customerAddress,
                                      carrier: 'Livraison Express AVERO',
                                      codAmount: order.subtotal,
                                      status: 'en_preparation',
                                    },
                                    shipments.length
                                  );
                                  onSaveShipment(created, false);
                                  onShowToast(
                                    'Expédition générée',
                                    `Bordereau ${created.trackingCode} créé pour ${order.orderNumber}.`,
                                    'success'
                                  );
                                  setActiveTab('shipments');
                                }}
                                title="Créer un bordereau d'expédition pour cette commande"
                                className="px-2.5 py-1.5 rounded-lg border border-sky-200 bg-sky-50 hover:bg-sky-100 text-[#0c4a6e] text-xs font-bold inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                              >
                                <Truck className="w-3.5 h-3.5" />
                                <span>Expédier</span>
                              </button>
                            )}

                            <select
                              aria-label={`Changer le statut de la commande ${order.orderNumber}`}
                              value={order.status}
                              onChange={(e) => {
                                const newStatus = e.target.value as OrderStatus;
                                onUpdateOrderStatus(order.id, newStatus);
                                showToast(
                                  `Statut de la commande ${order.orderNumber} mis à jour : ${ORDER_STATUS_CONFIG[newStatus].label}`
                                );
                              }}
                              className="px-3 py-1.5 text-xs font-bold bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0c4a6e] cursor-pointer"
                            >
                              <option value="en_attente">En attente</option>
                              <option value="confirmee">Confirmée</option>
                              <option value="expediee">Expédiée</option>
                              <option value="livree">Livrée</option>
                              <option value="annulee">Annulée</option>
                            </select>

                            <button
                              type="button"
                              data-testid={`delete-order-${order.orderNumber}`}
                              onClick={() =>
                                setDeleteTarget({
                                  entityLabel: 'Commande client',
                                  itemName: `${order.orderNumber} — ${order.customerName}`,
                                  description: `${order.customerGovernorate} · ${order.totalCount} article(s) · ${formatTND(order.subtotal)}`,
                                  onConfirm: () => onDeleteOrder(order.id),
                                })
                              }
                              title="Supprimer cette commande"
                              aria-label={`Supprimer la commande ${order.orderNumber}`}
                              className="px-2.5 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Supprimer</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}
      </div>

      {/* Unified Delete Confirmation Modal for ALL Actors (Admin, Magazin, Expéditeur) */}
      <DeleteConfirmModal
        target={deleteTarget}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
