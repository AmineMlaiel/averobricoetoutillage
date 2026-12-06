import React, { useState, useEffect } from 'react';
import {
  Package,
  Plus,
  Pencil,
  Trash2,
  Search,
  RotateCcw,
  Eye,
  LogOut,
  ShoppingBag,
  Phone,
  MapPin,
  FolderKanban,
  Truck,
  Users,
  Check,
  X,
  Menu,
} from 'lucide-react';
import {
  type Product,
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
} from '../utils/catalogLogic';
import { AVERO_LOGO_URL } from '../utils/productArtwork';
import {
  DeleteConfirmModal,
  type DeleteConfirmTarget,
} from './DeleteConfirmModal';
import {
  TaxonomyCrudPanel,
  ShipmentsCrudPanel,
  UsersCrudPanel,
} from './DashboardCrudPanels';
import { ProductEditorModal } from './ProductEditorModal';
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

const ORDER_STATUS_CONFIG: Record<
  OrderStatus,
  { label: string; textClass: string }
> = {
  en_attente: { label: 'En attente', textClass: 'text-amber-700' },
  confirmee: { label: 'Confirmée', textClass: 'text-[#0c4a6e]' },
  expediee: { label: 'Expédiée', textClass: 'text-indigo-700' },
  livree: { label: 'Livrée', textClass: 'text-emerald-700' },
  annulee: { label: 'Annulée', textClass: 'text-red-600' },
};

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
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<DeleteConfirmTarget | null>(null);

  // Clean Modal for Adding / Full Editing a Product
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Instant 1-Click Inline Price Editing inside the Product Table!
  const [inlinePriceId, setInlinePriceId] = useState<string | null>(null);
  const [inlinePriceValue, setInlinePriceValue] = useState('');

  // Simple Product Filters (1 search box + category buttons)
  const [tableSearch, setTableSearch] = useState('');
  const [tableCategory, setTableCategory] = useState<string>('ALL');

  // Simple Order Filters
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<OrderStatus | 'ALL'>('ALL');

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

  const kpi = computeKpiStats(products);
  const inStockCount = products.filter((p) => p.inStock).length;

  const filteredProducts = filterProducts(products, {
    searchQuery: tableSearch,
    category: tableCategory === 'ALL' ? null : tableCategory,
  });

  const pendingOrdersCount = orders.filter((o) => o.status === 'en_attente').length;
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

  const handleOpenAddProduct = () => {
    setEditingProduct(null);
    setProductModalOpen(true);
  };

  const handleOpenEditProduct = (product: Product) => {
    setInlinePriceId(null);
    setEditingProduct(product);
    setProductModalOpen(true);
  };

  const handleSaveFromModal = (product: Product, isEdit: boolean) => {
    onSaveProduct(product, isEdit);
    onShowToast(
      isEdit ? 'Produit modifié' : 'Produit ajouté',
      `${product.name} — ${formatTND(product.price)}`,
      'success'
    );
  };

  const handleStartInlinePrice = (product: Product) => {
    setInlinePriceId(product.id);
    setInlinePriceValue(String(product.price));
  };

  const handleSaveInlinePrice = (product: Product) => {
    const parsed = Number(inlinePriceValue.replace(',', '.'));
    if (!Number.isFinite(parsed) || parsed <= 0) {
      onShowToast('Prix invalide', 'Entrez un montant supérieur à 0 TND.', 'error');
      return;
    }
    const safeOldPrice = product.oldPrice >= parsed ? product.oldPrice : parsed;
    onSaveProduct(
      {
        ...product,
        price: parsed,
        oldPrice: safeOldPrice,
      },
      true
    );
    setInlinePriceId(null);
    onShowToast(
      'Prix mis à jour',
      `${product.name} : ${formatTND(parsed)}`,
      'success'
    );
  };

  const allNavItems: {
    id: DashboardTab;
    label: string;
    icon: React.FC<{ className?: string }>;
    count?: number;
    alertCount?: number;
    testId: string;
  }[] = [
    {
      id: 'products',
      label: 'Produits',
      icon: Package,
      count: products.length,
      testId: 'tab-admin-products',
    },
    {
      id: 'orders',
      label: 'Commandes',
      icon: ShoppingBag,
      count: orders.length,
      alertCount: pendingOrdersCount,
      testId: 'tab-admin-orders',
    },
    {
      id: 'shipments',
      label: 'Expéditions',
      icon: Truck,
      count: shipments.length,
      testId: 'tab-admin-shipments',
    },
    {
      id: 'taxonomy',
      label: isAdmin ? 'Catégories & Marques' : 'Catégories',
      icon: FolderKanban,
      count: categories.length,
      testId: 'tab-admin-taxonomy',
    },
    {
      id: 'users',
      label: 'Équipe & Clients',
      icon: Users,
      count: staffAccounts.length + clientAccounts.length,
      testId: 'tab-admin-users',
    },
  ];
  const navItems = allNavItems.filter((item) => allowedTabs.includes(item.id));

  const pageTitle: Record<DashboardTab, string> = {
    products: 'Produits',
    orders: 'Commandes',
    shipments: 'Expéditions',
    taxonomy: isAdmin ? 'Catégories & Marques' : 'Catégories',
    users: 'Équipe & Clients',
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-white">
      {/* Brand Header */}
      <div className="h-16 px-5 border-b border-slate-200 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src={AVERO_LOGO_URL}
            alt="AVERO"
            className="w-8 h-8 rounded-lg object-contain shrink-0"
          />
          <div className="min-w-0">
            <span className="text-sm font-extrabold text-slate-900 tracking-wide block leading-tight">
              AVERO
            </span>
            <span
              data-testid="active-role-badge"
              className="text-xs text-slate-500 block truncate"
            >
              {adminSession.roleLabel}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          aria-label="Fermer le menu"
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Navigation */}
      <nav aria-label="Navigation du tableau de bord" className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              data-testid={item.testId}
              onClick={() => {
                setActiveTab(item.id);
                setMobileNavOpen(false);
              }}
              className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#0c4a6e] text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>

              {item.alertCount && item.alertCount > 0 ? (
                <span
                  data-testid="pending-orders-badge"
                  className={`px-2 py-0.5 rounded-md text-xs font-bold tabular-nums shrink-0 ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-red-100 text-red-700'
                  }`}
                >
                  {item.alertCount}
                </span>
              ) : typeof item.count === 'number' ? (
                <span
                  className={`text-xs font-medium tabular-nums shrink-0 ${
                    isActive ? 'text-sky-100' : 'text-slate-400'
                  }`}
                >
                  {item.count}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      {/* Quiet Footer Utilities */}
      <div className="p-3 border-t border-slate-200 space-y-1 shrink-0">
        <div className="px-3 py-1.5 text-xs text-slate-500 truncate">
          {adminSession.displayName}
        </div>

        <button
          type="button"
          onClick={onSwitchToStorefront}
          className="w-full px-3.5 py-2 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-100 flex items-center gap-2.5 transition-colors cursor-pointer"
        >
          <Eye className="w-4 h-4 text-slate-500 shrink-0" />
          <span>Voir la Boutique</span>
        </button>

        {isAdmin && (
          <button
            type="button"
            onClick={onResetDemoData}
            className="w-full px-3.5 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 flex items-center gap-2.5 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-slate-400 shrink-0" />
            <span>Réinitialiser</span>
          </button>
        )}

        <button
          type="button"
          data-testid="admin-logout-btn"
          onClick={onLogout}
          className="w-full px-3.5 py-2 rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50 flex items-center gap-2.5 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Déconnexion</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:block w-64 border-r border-slate-200 bg-white shrink-0 sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[82vw] h-full shadow-2xl">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Clean, 1-Row Top Bar */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Ouvrir le menu"
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 truncate">
              {pageTitle[activeTab]}
            </h1>
          </div>

          {activeTab === 'products' && allowedTabs.includes('products') && (
            <button
              type="button"
              data-testid="toggle-add-product-btn"
              onClick={handleOpenAddProduct}
              className="px-4 py-2 rounded-xl bg-[#0c4a6e] hover:bg-[#08334e] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Nouveau produit</span>
            </button>
          )}
        </header>

        {/* Main Content Viewport */}
        <main className="flex-1 w-full max-w-[1160px] mx-auto px-4 sm:px-8 py-6 space-y-6">
          {activeTab === 'products' && allowedTabs.includes('products') ? (
            <>
              {/* 1. Clean 3-Stat Bar (Single Flat Card, Zero Clutter) */}
              <div className="bg-white border border-slate-200 rounded-2xl grid grid-cols-3 divide-x divide-slate-200">
                <div className="px-5 py-4">
                  <span className="text-xs font-medium text-slate-500 block">
                    Total produits
                  </span>
                  <span
                    data-testid="kpi-total-products"
                    className="text-2xl font-bold text-slate-900 tabular-nums mt-0.5 block"
                  >
                    {kpi.totalProducts}
                  </span>
                </div>
                <div className="px-5 py-4">
                  <span className="text-xs font-medium text-slate-500 block">
                    En stock
                  </span>
                  <span className="text-2xl font-bold text-emerald-700 tabular-nums mt-0.5 block">
                    {inStockCount}
                  </span>
                </div>
                <div className="px-5 py-4">
                  <span className="text-xs font-medium text-slate-500 block">
                    En promo
                  </span>
                  <span
                    data-testid="kpi-promo-products"
                    className="text-2xl font-bold text-[#0c4a6e] tabular-nums mt-0.5 block"
                  >
                    {kpi.promoProducts}
                  </span>
                </div>
              </div>

              {/* 2. Simple Search + Clean Category Filter Tabs */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={tableSearch}
                    onChange={(e) => setTableSearch(e.target.value)}
                    placeholder="Chercher un produit par nom, marque ou code..."
                    aria-label="Rechercher un produit"
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0c4a6e]/15 focus:border-[#0c4a6e]"
                  />
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
                  <button
                    type="button"
                    onClick={() => setTableCategory('ALL')}
                    className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      tableCategory === 'ALL'
                        ? 'bg-slate-900 text-white'
                        : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Tous ({products.length})
                  </button>
                  {categoryNames.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setTableCategory(cat)}
                      className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        tableCategory === cat
                          ? 'bg-slate-900 text-white'
                          : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* 3. Ultra-Clean Product List (Click any Price to edit instantly!) */}
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span>
                    Affichage de <strong className="text-slate-900">{filteredProducts.length}</strong> produit(s)
                  </span>
                  <span className="hidden sm:inline">
                    Astuce : cliquez directement sur un prix pour le modifier rapidement
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500">
                        <th className="py-3 px-5">Produit</th>
                        <th className="py-3 px-4">Prix (TND)</th>
                        <th className="py-3 px-4">Stock</th>
                        <th className="py-3 px-5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredProducts.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="py-14 text-center">
                            <p className="text-sm font-semibold text-slate-700">
                              Aucun produit trouvé
                            </p>
                            <p className="text-xs text-slate-500 mt-1">
                              Essayez une autre recherche ou ajoutez un nouveau produit.
                            </p>
                            <button
                              type="button"
                              onClick={() => {
                                setTableSearch('');
                                setTableCategory('ALL');
                              }}
                              className="mt-3 px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
                            >
                              Afficher tous les produits
                            </button>
                          </td>
                        </tr>
                      ) : (
                        filteredProducts.map((product) => {
                          const isEditingPrice = inlinePriceId === product.id;

                          return (
                            <tr
                              key={product.id}
                              className="hover:bg-slate-50/70 transition-colors"
                            >
                              {/* Product Thumbnail + Name + Quiet Subtitle */}
                              <td className="py-3.5 px-5">
                                <div className="flex items-center gap-3.5">
                                  <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center p-1 shrink-0">
                                    <img
                                      src={product.image}
                                      alt={product.name}
                                      className="w-full h-full object-contain"
                                    />
                                  </div>
                                  <div className="min-w-0">
                                    <div
                                      className="text-sm font-semibold text-slate-900 truncate max-w-[260px] sm:max-w-[340px]"
                                      title={product.name}
                                    >
                                      {product.name}
                                    </div>
                                    <div className="text-xs text-slate-500 mt-0.5 truncate">
                                      {product.brand} · {product.sku}
                                    </div>
                                  </div>
                                </div>
                              </td>

                              {/* 1-Click Inline Editable Price */}
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                {isEditingPrice ? (
                                  <div className="flex items-center gap-1.5">
                                    <input
                                      type="number"
                                      step="0.001"
                                      min="0"
                                      autoFocus
                                      data-testid={`quick-price-input-${product.sku}`}
                                      aria-label={`Nouveau prix pour ${product.name}`}
                                      value={inlinePriceValue}
                                      onChange={(e) =>
                                        setInlinePriceValue(e.target.value)
                                      }
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                          e.preventDefault();
                                          handleSaveInlinePrice(product);
                                        } else if (e.key === 'Escape') {
                                          setInlinePriceId(null);
                                        }
                                      }}
                                      className="w-28 px-2.5 py-1.5 text-sm font-mono font-bold bg-white border-2 border-[#0c4a6e] rounded-lg focus:outline-none"
                                    />
                                    <button
                                      type="button"
                                      data-testid={`quick-price-save-${product.sku}`}
                                      onClick={() => handleSaveInlinePrice(product)}
                                      aria-label="Valider le prix"
                                      className="p-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors cursor-pointer"
                                    >
                                      <Check className="w-4 h-4" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setInlinePriceId(null)}
                                      aria-label="Annuler"
                                      className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors cursor-pointer"
                                    >
                                      <X className="w-4 h-4" />
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    data-testid={`quick-price-btn-${product.sku}`}
                                    onClick={() => handleStartInlinePrice(product)}
                                    title="Cliquer pour changer le prix"
                                    className="group inline-flex items-center gap-2 px-2.5 py-1.5 -ml-2.5 rounded-lg hover:bg-sky-50 transition-colors cursor-pointer text-left"
                                  >
                                    <div>
                                      <span className="text-sm font-bold text-slate-900 font-mono tabular-nums block">
                                        {formatTND(product.price)}
                                      </span>
                                      {product.oldPrice > product.price && (
                                        <span className="text-xs text-slate-400 line-through font-mono tabular-nums block">
                                          {formatTND(product.oldPrice)}
                                        </span>
                                      )}
                                    </div>
                                    <Pencil className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#0c4a6e] transition-colors shrink-0" />
                                  </button>
                                )}
                              </td>

                              {/* Simple 1-Click Stock Toggle */}
                              <td className="py-3.5 px-4 whitespace-nowrap">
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
                                      `${product.name} : ${
                                        nextStock ? 'En stock' : 'Rupture'
                                      }`,
                                      'info'
                                    );
                                  }}
                                  className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer group"
                                  title="Cliquer pour changer la disponibilité"
                                >
                                  <span
                                    className={`w-8 h-4.5 rounded-full transition-colors relative shrink-0 ${
                                      product.inStock
                                        ? 'bg-emerald-600'
                                        : 'bg-slate-300'
                                    }`}
                                  >
                                    <span
                                      className={`absolute top-0.5 w-3.5 h-3.5 rounded-full bg-white transition-transform ${
                                        product.inStock ? 'left-4' : 'left-0.5'
                                      }`}
                                    />
                                  </span>
                                  <span
                                    className={
                                      product.inStock
                                        ? 'text-emerald-700'
                                        : 'text-slate-500'
                                    }
                                  >
                                    {product.inStock ? 'En stock' : 'Rupture'}
                                  </span>
                                </button>
                              </td>

                              {/* Clear Edit + Delete Buttons */}
                              <td className="py-3.5 px-5 text-right whitespace-nowrap">
                                <div className="inline-flex items-center justify-end gap-2">
                                  <button
                                    type="button"
                                    data-testid={`edit-product-${product.sku}`}
                                    onClick={() => handleOpenEditProduct(product)}
                                    className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                                  >
                                    <Pencil className="w-3.5 h-3.5" />
                                    <span>Modifier</span>
                                  </button>

                                  <button
                                    type="button"
                                    data-testid={`delete-product-${product.sku}`}
                                    onClick={() =>
                                      setDeleteTarget({
                                        entityLabel: 'Produit du catalogue',
                                        itemName: product.name,
                                        description: `${product.brand} · ${product.sku} · ${formatTND(product.price)}`,
                                        onConfirm: () => onDeleteProduct(product.id),
                                      })
                                    }
                                    className="px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    <span>Supprimer</span>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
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
            /* ===============================================================
               CLEAN ORDERS VIEW
               =============================================================== */
            <>
              {/* Compact 3-Stat Bar */}
              <div className="bg-white border border-slate-200 rounded-2xl grid grid-cols-3 divide-x divide-slate-200">
                <div className="px-5 py-4">
                  <span className="text-xs font-medium text-slate-500 block">
                    Total commandes
                  </span>
                  <span
                    data-testid="kpi-total-orders"
                    className="text-2xl font-bold text-slate-900 tabular-nums mt-0.5 block"
                  >
                    {orders.length}
                  </span>
                </div>
                <div className="px-5 py-4">
                  <span className="text-xs font-medium text-slate-500 block">
                    En attente
                  </span>
                  <span
                    data-testid="kpi-pending-orders"
                    className="text-2xl font-bold text-amber-600 tabular-nums mt-0.5 block"
                  >
                    {pendingOrdersCount}
                  </span>
                </div>
                <div className="px-5 py-4">
                  <span className="text-xs font-medium text-slate-500 block">
                    Total TTC
                  </span>
                  <span
                    data-testid="kpi-orders-revenue"
                    className="text-xl sm:text-2xl font-bold text-slate-900 font-mono tabular-nums mt-0.5 block"
                  >
                    {formatTND(totalOrdersRevenue)}
                  </span>
                </div>
              </div>

              {/* Search + Status Filter Tabs */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="Chercher client, téléphone, ville ou n° commande..."
                    aria-label="Rechercher une commande"
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0c4a6e]/15 focus:border-[#0c4a6e]"
                  />
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
                  {(
                    [
                      { value: 'ALL', label: 'Toutes' },
                      { value: 'en_attente', label: 'En attente' },
                      { value: 'confirmee', label: 'Confirmée' },
                      { value: 'expediee', label: 'Expédiée' },
                      { value: 'livree', label: 'Livrée' },
                    ] as const
                  ).map((st) => (
                    <button
                      key={st.value}
                      type="button"
                      onClick={() => setOrderStatusFilter(st.value)}
                      className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        orderStatusFilter === st.value
                          ? 'bg-slate-900 text-white'
                          : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Clean Orders List */}
              <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-200 overflow-hidden">
                {filteredOrders.length === 0 ? (
                  <div className="py-14 text-center text-sm text-slate-500">
                    Aucune commande pour ce filtre.
                  </div>
                ) : (
                  filteredOrders.map((order) => {
                    const statusMeta = ORDER_STATUS_CONFIG[order.status];
                    const formattedDate = new Date(
                      order.createdAt
                    ).toLocaleDateString('fr-TN', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric',
                    });

                    return (
                      <div
                        key={order.id}
                        data-testid={`order-card-${order.orderNumber}`}
                        className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50/50 transition-colors"
                      >
                        <div className="space-y-1.5 min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                            <span className="font-mono font-bold text-slate-900 text-sm">
                              {order.orderNumber}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className={`font-semibold ${statusMeta.textClass}`}>
                              {statusMeta.label}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{formattedDate}</span>
                            <span aria-hidden="true">·</span>
                            <span>{order.paymentMethod || 'COD'}</span>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                            <span className="font-semibold text-slate-900">
                              {order.customerName}
                            </span>
                            <a
                              href={`tel:${order.customerPhone}`}
                              className="inline-flex items-center gap-1 text-[#0c4a6e] font-medium hover:underline"
                            >
                              <Phone className="w-3.5 h-3.5" />
                              <span>{order.customerPhone}</span>
                            </a>
                            <span className="inline-flex items-center gap-1 text-slate-600 text-xs">
                              <MapPin className="w-3.5 h-3.5 text-slate-400" />
                              <span>
                                {order.customerAddress}, {order.customerGovernorate}
                              </span>
                            </span>
                          </div>

                          <div className="text-xs text-slate-600 pt-1">
                            {order.items.map((item, idx) => (
                              <span key={`${order.id}-${idx}`}>
                                {idx > 0 ? ' · ' : ''}
                                <strong>{item.quantity}×</strong> {item.name}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Right Controls */}
                        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                          <span className="text-base font-bold text-slate-900 font-mono tabular-nums mr-1">
                            {formatTND(order.subtotal)}
                          </span>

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
                                  'Expédition créée',
                                  `Colis ${created.trackingCode} prêt pour ${order.orderNumber}.`,
                                  'success'
                                );
                                setActiveTab('shipments');
                              }}
                              className="px-3 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-[#0c4a6e] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                            >
                              <Truck className="w-3.5 h-3.5" />
                              <span>Expédier</span>
                            </button>
                          )}

                          <select
                            aria-label={`Statut commande ${order.orderNumber}`}
                            value={order.status}
                            onChange={(e) => {
                              const newStatus = e.target.value as OrderStatus;
                              onUpdateOrderStatus(order.id, newStatus);
                              onShowToast(
                                'Statut mis à jour',
                                `${order.orderNumber} : ${ORDER_STATUS_CONFIG[newStatus].label}`,
                                'success'
                              );
                            }}
                            className="px-3 py-1.5 text-xs font-semibold bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#0c4a6e] cursor-pointer"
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
                            className="px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Supprimer</span>
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </>
          )}
        </main>
      </div>

      {/* Focused Add / Edit Product Modal */}
      <ProductEditorModal
        isOpen={productModalOpen}
        product={editingProduct}
        brandNames={brandNames}
        categoryNames={categoryNames}
        onClose={() => {
          setProductModalOpen(false);
          setEditingProduct(null);
        }}
        onSave={handleSaveFromModal}
      />

      {/* Unified Delete Confirmation Modal */}
      <DeleteConfirmModal
        target={deleteTarget}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
