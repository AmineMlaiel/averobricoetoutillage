import React, { useState, useEffect, useCallback } from 'react';
import { INITIAL_PRODUCTS, INITIAL_ORDERS } from './data/initialProducts';
import {
  type Product,
  type CartItem,
  type AdminAccount,
  type AdminRole,
  type AdminSession,
  type ClientAccount,
  type ClientSession,
  type CustomerOrder,
  type OrderFormInput,
  type OrderStatus,
  type CatalogCategoryItem,
  type CatalogBrandItem,
  type ShipmentRecord,
  type ShipmentStatus,
  DEFAULT_ADMIN_ACCOUNTS,
  DEFAULT_CLIENT_ACCOUNTS,
  DEFAULT_CATEGORIES,
  DEFAULT_BRANDS,
  DEFAULT_SHIPMENTS,
  getRoleLabelForRole,
  calculateCartTotals,
  isSecretAdminHash,
  isAdminLoginRoute,
  canRolePerformAdminAction,
  createCustomerOrder,
  createDirectCodOrder,
} from './utils/catalogLogic';
import { StorefrontView } from './components/StorefrontView';
import { AdminDashboardView } from './components/AdminDashboardView';
import { AdminLoginView } from './components/AdminLoginView';
import { CartDrawer } from './components/CartDrawer';
import { ClientAuthModal, type ClientModalMode } from './components/ClientAuthModal';
import { QuickOrderModal } from './components/QuickOrderModal';
import {
  ToastContainer,
  type ToastItem,
  type ToastVariant,
} from './components/ToastContainer';

const STORAGE_KEYS = {
  PRODUCTS: 'avero_products_v1',
  CART: 'avero_cart_v1',
  WISHLIST: 'avero_wishlist_v1',
  ORDERS: 'avero_orders_v1',
  CATEGORIES: 'avero_categories_v1',
  BRANDS: 'avero_brands_v1',
  SHIPMENTS: 'avero_shipments_v1',
  STAFF_ACCOUNTS: 'avero_staff_accounts_v1',
  ADMIN_SESSION: 'avero_admin_session_v1',
  CLIENT_ACCOUNTS: 'avero_client_accounts_v1',
  CLIENT_SESSION: 'avero_client_session_v1',
};

export default function App() {
  const [activeView, setActiveView] = useState<'storefront' | 'admin'>(() => {
    if (
      typeof window !== 'undefined' &&
      isAdminLoginRoute(window.location.pathname, window.location.hash)
    ) {
      return 'admin';
    }
    return 'storefront';
  });

  // Admin session is strictly in-memory (never persisted to sessionStorage/localStorage)
  // so every fresh visit, reload, or return from storefront requires email + password login.
  const [adminSession, setAdminSession] = useState<AdminSession | null>(null);

  useEffect(() => {
    try {
      sessionStorage.removeItem(STORAGE_KEYS.ADMIN_SESSION);
    } catch {
      // ignore
    }
  }, []);

  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch {
      // Fallback to initial products
    }
    return INITIAL_PRODUCTS;
  });

  const [orders, setOrders] = useState<CustomerOrder[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ORDERS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch {
      // Fallback to initial orders
    }
    return INITIAL_ORDERS;
  });

  const [categories, setCategories] = useState<CatalogCategoryItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch {
      // ignore
    }
    return DEFAULT_CATEGORIES;
  });

  const [brands, setBrands] = useState<CatalogBrandItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.BRANDS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch {
      // ignore
    }
    return DEFAULT_BRANDS;
  });

  const [shipments, setShipments] = useState<ShipmentRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SHIPMENTS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch {
      // ignore
    }
    return DEFAULT_SHIPMENTS;
  });

  const [staffAccounts, setStaffAccounts] = useState<AdminAccount[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.STAFF_ACCOUNTS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // ignore
    }
    return DEFAULT_ADMIN_ACCOUNTS;
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CART);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.WISHLIST);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [cartOpen, setCartOpen] = useState(false);

  const [clientAccounts, setClientAccounts] = useState<ClientAccount[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CLIENT_ACCOUNTS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch {
      // Fallback to default client accounts
    }
    return DEFAULT_CLIENT_ACCOUNTS;
  });

  const [clientSession, setClientSession] = useState<ClientSession | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CLIENT_SESSION);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.id && parsed.fullName && parsed.email) {
          return parsed;
        }
      }
    } catch {
      // ignore
    }
    return null;
  });

  const [clientModalOpen, setClientModalOpen] = useState(false);
  const [clientModalMode, setClientModalMode] = useState<ClientModalMode>('login');
  const [quickOrderProduct, setQuickOrderProduct] = useState<Product | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (title: string, description?: string, variant: ToastVariant = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { id, title, description, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 3400);
    },
    []
  );

  const openClientModal = useCallback((mode: ClientModalMode) => {
    setClientModalMode(mode);
    setClientModalOpen(true);
  }, []);

  const handleClientLoginSuccess = useCallback(
    (session: ClientSession) => {
      setClientSession(session);
      try {
        localStorage.setItem(STORAGE_KEYS.CLIENT_SESSION, JSON.stringify(session));
      } catch {
        // ignore
      }
      showToast('Connexion réussie', `Bienvenue, ${session.fullName}`, 'success');
    },
    [showToast]
  );

  const handleClientRegisterSuccess = useCallback(
    (account: ClientAccount, session: ClientSession) => {
      setClientAccounts((prev) => {
        const updated = [account, ...prev];
        try {
          localStorage.setItem(
            STORAGE_KEYS.CLIENT_ACCOUNTS,
            JSON.stringify(updated)
          );
        } catch {
          // ignore
        }
        return updated;
      });
      setClientSession(session);
      try {
        localStorage.setItem(STORAGE_KEYS.CLIENT_SESSION, JSON.stringify(session));
      } catch {
        // ignore
      }
      showToast('Compte créé avec succès', `Bienvenue chez AVERO, ${session.fullName}`, 'success');
    },
    [showToast]
  );

  const handleClientLogout = useCallback(() => {
    setClientSession(null);
    try {
      localStorage.removeItem(STORAGE_KEYS.CLIENT_SESSION);
    } catch {
      // ignore
    }
    showToast('Déconnexion effectuée', 'À bientôt sur AVERO Brico & Outillage.', 'info');
  }, [showToast]);

  const openAdminPortal = useCallback(() => {
    setCartOpen(false);
    setClientModalOpen(false);
    setQuickOrderProduct(null);
    setActiveView('admin');
    if (typeof window !== 'undefined' && !isSecretAdminHash(window.location.hash)) {
      window.history.replaceState(null, '', '#admin');
    }
  }, []);

  const returnToStorefront = useCallback(() => {
    // Lock the admin portal whenever returning to the public storefront so no visitor
    // can re-enter the dashboard without entering an email address and password.
    setAdminSession(null);
    setActiveView('storefront');
    if (
      typeof window !== 'undefined' &&
      isAdminLoginRoute(window.location.pathname, window.location.hash)
    ) {
      window.history.replaceState(null, '', '/' + window.location.search);
    }
  }, []);

  const handleAdminLogout = useCallback(() => {
    setAdminSession(null);
    setActiveView('admin');
    showToast('Déconnexion effectuée', 'Veuillez vous reconnecter pour accéder au tableau de bord.', 'info');
  }, [showToast]);

  // Listen to protected URL hash (#admin, #login, #avero-admin)
  useEffect(() => {
    const handleHashChange = () => {
      if (isAdminLoginRoute(window.location.pathname, window.location.hash)) {
        openAdminPortal();
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [openAdminPortal]);

  // Listen to secret keyboard shortcut: Ctrl + Shift + A
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        openAdminPortal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [openAdminPortal]);

  // Sync products to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
    } catch {
      // ignore storage errors
    }
  }, [products]);

  // Sync orders to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
    } catch {
      // ignore
    }
  }, [orders]);

  // Sync cart to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  // Sync wishlist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.WISHLIST, JSON.stringify(wishlistIds));
    } catch {
      // ignore
    }
  }, [wishlistIds]);

  // Sync client accounts to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.CLIENT_ACCOUNTS,
        JSON.stringify(clientAccounts)
      );
    } catch {
      // ignore
    }
  }, [clientAccounts]);

  // Sync categories, brands, shipments, and staff accounts to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
    } catch {
      // ignore
    }
  }, [categories]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.BRANDS, JSON.stringify(brands));
    } catch {
      // ignore
    }
  }, [brands]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SHIPMENTS, JSON.stringify(shipments));
    } catch {
      // ignore
    }
  }, [shipments]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.STAFF_ACCOUNTS, JSON.stringify(staffAccounts));
    } catch {
      // ignore
    }
  }, [staffAccounts]);

  const { totalCount: cartCount } = calculateCartTotals(cart, products);

  // Cart handlers
  const handleAddToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        return prev.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { productId: product.id, quantity: 1 }];
    });
    showToast('Produit ajouté au panier', product.name, 'success');
  };

  const handleUpdateCartQuantity = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
    showToast('Article retiré du panier', undefined, 'info');
  };

  const handleClearCart = () => {
    setCart([]);
    showToast('Panier vidé', undefined, 'info');
  };

  // Order placement handler from CartDrawer Quick Checkout Form
  const handlePlaceOrder = (orderInput: OrderFormInput): CustomerOrder => {
    const newOrder = createCustomerOrder(orderInput, cart, products, orders.length);
    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    showToast(
      'Commande confirmée',
      `Référence ${newOrder.orderNumber} enregistrée avec succès.`,
      'success'
    );
    return newOrder;
  };

  // Direct COD order placement handler from Buy Now (QuickOrderModal)
  const handleConfirmCodOrder = (
    orderInput: OrderFormInput,
    product: Product,
    quantity: number
  ): CustomerOrder => {
    const newOrder = createDirectCodOrder(orderInput, product, quantity, orders.length);
    setOrders((prev) => [newOrder, ...prev]);
    showToast(
      'Commande confirmée',
      `Commande COD ${newOrder.orderNumber} (${product.name}) enregistrée.`,
      'success'
    );
    return newOrder;
  };

  // Wishlist handler
  const handleToggleWishlist = (productId: string) => {
    const product = products.find((p) => p.id === productId);
    const alreadyWishlisted = wishlistIds.includes(productId);
    setWishlistIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
    showToast(
      alreadyWishlisted ? 'Retiré des favoris' : 'Ajouté aux favoris',
      product?.name,
      alreadyWishlisted ? 'info' : 'success'
    );
  };

  // Dashboard CRUD handlers (strictly guarded by authenticated AdminSession & Role)
  const handleSaveProduct = (product: Product, isEdit: boolean) => {
    if (!canRolePerformAdminAction(adminSession, 'any_staff')) return;
    if (isEdit) {
      setProducts((prev) =>
        prev.map((item) => (item.id === product.id ? product : item))
      );
    } else {
      setProducts((prev) => [product, ...prev]);
    }
  };

  const handleDeleteProduct = (productId: string) => {
    if (!canRolePerformAdminAction(adminSession, 'any_staff')) return;
    const target = products.find((p) => p.id === productId);
    setProducts((prev) => prev.filter((item) => item.id !== productId));
    setCart((prev) => prev.filter((item) => item.productId !== productId));
    setWishlistIds((prev) => prev.filter((id) => id !== productId));
    showToast(
      'Élément supprimé avec succès',
      target ? `Produit "${target.name}" retiré du catalogue.` : undefined,
      'success'
    );
  };

  const handleSaveCategory = (category: CatalogCategoryItem, isEdit: boolean) => {
    if (!canRolePerformAdminAction(adminSession, 'any_staff')) return;
    if (isEdit) {
      const existing = categories.find((c) => c.id === category.id);
      setCategories((prev) =>
        prev.map((item) => (item.id === category.id ? category : item))
      );
      if (existing && existing.name !== category.name) {
        setProducts((prev) =>
          prev.map((prod) =>
            prod.category === existing.name ? { ...prod, category: category.name } : prod
          )
        );
      }
    } else {
      setCategories((prev) => [category, ...prev]);
    }
  };

  const handleDeleteCategory = (categoryId: string) => {
    if (!canRolePerformAdminAction(adminSession, 'any_staff')) return;
    const target = categories.find((c) => c.id === categoryId);
    setCategories((prev) => prev.filter((item) => item.id !== categoryId));
    showToast(
      'Élément supprimé avec succès',
      target ? `Catégorie "${target.name}" supprimée.` : undefined,
      'success'
    );
  };

  const handleSaveBrand = (brand: CatalogBrandItem, isEdit: boolean) => {
    if (!canRolePerformAdminAction(adminSession, 'owner')) return;
    if (isEdit) {
      const existing = brands.find((b) => b.id === brand.id);
      setBrands((prev) => prev.map((item) => (item.id === brand.id ? brand : item)));
      if (existing && existing.name !== brand.name) {
        setProducts((prev) =>
          prev.map((prod) =>
            prod.brand === existing.name ? { ...prod, brand: brand.name } : prod
          )
        );
      }
    } else {
      setBrands((prev) => [brand, ...prev]);
    }
  };

  const handleDeleteBrand = (brandId: string) => {
    if (!canRolePerformAdminAction(adminSession, 'owner')) return;
    const target = brands.find((b) => b.id === brandId);
    setBrands((prev) => prev.filter((item) => item.id !== brandId));
    showToast(
      'Élément supprimé avec succès',
      target ? `Marque "${target.name}" supprimée.` : undefined,
      'success'
    );
  };

  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    if (!canRolePerformAdminAction(adminSession, 'any_staff')) return;
    setOrders((prev) =>
      prev.map((ord) => (ord.id === orderId ? { ...ord, status } : ord))
    );
  };

  const handleDeleteOrder = (orderId: string) => {
    if (!canRolePerformAdminAction(adminSession, 'any_staff')) return;
    const target = orders.find((o) => o.id === orderId);
    setOrders((prev) => prev.filter((ord) => ord.id !== orderId));
    showToast(
      'Élément supprimé avec succès',
      target ? `Commande ${target.orderNumber} supprimée.` : undefined,
      'success'
    );
  };

  const handleSaveShipment = (shipment: ShipmentRecord, isEdit: boolean) => {
    if (!canRolePerformAdminAction(adminSession, 'any_staff')) return;
    if (isEdit) {
      setShipments((prev) =>
        prev.map((item) => (item.id === shipment.id ? shipment : item))
      );
    } else {
      setShipments((prev) => [shipment, ...prev]);
    }
  };

  const handleUpdateShipmentStatus = (shipmentId: string, status: ShipmentStatus) => {
    if (!canRolePerformAdminAction(adminSession, 'any_staff')) return;
    const target = shipments.find((s) => s.id === shipmentId);
    setShipments((prev) =>
      prev.map((item) => (item.id === shipmentId ? { ...item, status } : item))
    );
    if (target?.orderId) {
      const mappedOrderStatus: OrderStatus | null =
        status === 'en_transit'
          ? 'expediee'
          : status === 'livree'
            ? 'livree'
            : status === 'retournee'
              ? 'annulee'
              : null;
      if (mappedOrderStatus) {
        setOrders((prev) =>
          prev.map((ord) =>
            ord.id === target.orderId ? { ...ord, status: mappedOrderStatus } : ord
          )
        );
      }
    }
  };

  const handleDeleteShipment = (shipmentId: string) => {
    if (!canRolePerformAdminAction(adminSession, 'any_staff')) return;
    const target = shipments.find((s) => s.id === shipmentId);
    setShipments((prev) => prev.filter((item) => item.id !== shipmentId));
    showToast(
      'Élément supprimé avec succès',
      target ? `Expédition ${target.trackingCode} supprimée.` : undefined,
      'success'
    );
  };

  const handleSaveStaffAccount = (account: AdminAccount, isEdit: boolean) => {
    if (!canRolePerformAdminAction(adminSession, 'owner')) return;
    if (isEdit) {
      setStaffAccounts((prev) =>
        prev.map((item) => (item.id === account.id ? account : item))
      );
    } else {
      setStaffAccounts((prev) => [account, ...prev]);
    }
  };

  const handleUpdateStaffRole = (accountId: string, role: AdminRole) => {
    if (!canRolePerformAdminAction(adminSession, 'owner')) return;
    setStaffAccounts((prev) =>
      prev.map((item) =>
        item.id === accountId
          ? { ...item, role, roleLabel: getRoleLabelForRole(role) }
          : item
      )
    );
  };

  const handleDeleteStaffAccount = (accountId: string) => {
    if (!canRolePerformAdminAction(adminSession, 'owner')) return;
    const target = staffAccounts.find((a) => a.id === accountId);
    setStaffAccounts((prev) => prev.filter((item) => item.id !== accountId));
    showToast(
      'Élément supprimé avec succès',
      target ? `Compte "${target.displayName}" supprimé.` : undefined,
      'success'
    );
  };

  const handleDeleteClientAccount = (clientId: string) => {
    if (!canRolePerformAdminAction(adminSession, 'owner')) return;
    const target = clientAccounts.find((c) => c.id === clientId);
    setClientAccounts((prev) => prev.filter((item) => item.id !== clientId));
    if (clientSession?.id === clientId) {
      setClientSession(null);
      try {
        localStorage.removeItem(STORAGE_KEYS.CLIENT_SESSION);
      } catch {
        // ignore
      }
    }
    showToast(
      'Élément supprimé avec succès',
      target ? `Compte client "${target.fullName}" supprimé.` : undefined,
      'success'
    );
  };

  const handleResetDemoData = () => {
    if (!canRolePerformAdminAction(adminSession, 'owner')) return;
    setProducts(INITIAL_PRODUCTS);
    setOrders(INITIAL_ORDERS);
    setCategories(DEFAULT_CATEGORIES);
    setBrands(DEFAULT_BRANDS);
    setShipments(DEFAULT_SHIPMENTS);
    setStaffAccounts(DEFAULT_ADMIN_ACCOUNTS);
    setClientAccounts(DEFAULT_CLIENT_ACCOUNTS);
    setCart([]);
    setWishlistIds([]);
    try {
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(INITIAL_PRODUCTS));
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(INITIAL_ORDERS));
      localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(DEFAULT_CATEGORIES));
      localStorage.setItem(STORAGE_KEYS.BRANDS, JSON.stringify(DEFAULT_BRANDS));
      localStorage.setItem(STORAGE_KEYS.SHIPMENTS, JSON.stringify(DEFAULT_SHIPMENTS));
      localStorage.setItem(
        STORAGE_KEYS.STAFF_ACCOUNTS,
        JSON.stringify(DEFAULT_ADMIN_ACCOUNTS)
      );
      localStorage.setItem(
        STORAGE_KEYS.CLIENT_ACCOUNTS,
        JSON.stringify(DEFAULT_CLIENT_ACCOUNTS)
      );
      localStorage.removeItem(STORAGE_KEYS.CART);
      localStorage.removeItem(STORAGE_KEYS.WISHLIST);
    } catch {
      // ignore
    }
    showToast('Données initiales restaurées', 'Catalogue et comptes réinitialisés.', 'info');
  };

  const handleLoginSuccess = (session: AdminSession) => {
    setAdminSession(session);
    setActiveView('admin');
    if (typeof window !== 'undefined' && !isSecretAdminHash(window.location.hash)) {
      window.history.replaceState(null, '', '#admin');
    }
    showToast(
      `Connexion réussie (${session.roleLabel})`,
      `Bienvenue, ${session.displayName}`,
      'success'
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      {/* =====================================================================
          ACTIVE VIEW: STOREFRONT OR PROTECTED ADMIN PORTAL (NO DEMO BAR)
         ===================================================================== */}
      {activeView === 'storefront' ? (
        <StorefrontView
          products={products}
          cartCount={cartCount}
          wishlistIds={wishlistIds}
          clientSession={clientSession}
          onToggleWishlist={handleToggleWishlist}
          onAddToCart={handleAddToCart}
          onBuyNow={setQuickOrderProduct}
          onOpenCart={() => setCartOpen(true)}
          onOpenClientModal={openClientModal}
          onClientLogout={handleClientLogout}
          onSecretAdminTrigger={openAdminPortal}
        />
      ) : !adminSession ? (
        <AdminLoginView
          accounts={staffAccounts}
          onLoginSuccess={handleLoginSuccess}
          onReturnToStorefront={returnToStorefront}
        />
      ) : (
        <AdminDashboardView
          products={products}
          orders={orders}
          categories={categories}
          brands={brands}
          shipments={shipments}
          staffAccounts={staffAccounts}
          clientAccounts={clientAccounts}
          adminSession={adminSession}
          onSaveProduct={handleSaveProduct}
          onDeleteProduct={handleDeleteProduct}
          onSaveCategory={handleSaveCategory}
          onDeleteCategory={handleDeleteCategory}
          onSaveBrand={handleSaveBrand}
          onDeleteBrand={handleDeleteBrand}
          onUpdateOrderStatus={handleUpdateOrderStatus}
          onDeleteOrder={handleDeleteOrder}
          onSaveShipment={handleSaveShipment}
          onUpdateShipmentStatus={handleUpdateShipmentStatus}
          onDeleteShipment={handleDeleteShipment}
          onSaveStaffAccount={handleSaveStaffAccount}
          onUpdateStaffRole={handleUpdateStaffRole}
          onDeleteStaffAccount={handleDeleteStaffAccount}
          onDeleteClientAccount={handleDeleteClientAccount}
          onShowToast={showToast}
          onResetDemoData={handleResetDemoData}
          onSwitchToStorefront={returnToStorefront}
          onLogout={handleAdminLogout}
        />
      )}

      {/* =====================================================================
          CLIENT AUTHENTICATION & ACCOUNT MODAL (CONNEXION / INSCRIPTION / COMPTE)
         ===================================================================== */}
      <ClientAuthModal
        isOpen={clientModalOpen}
        initialMode={clientModalMode}
        onClose={() => setClientModalOpen(false)}
        clientSession={clientSession}
        clientAccounts={clientAccounts}
        staffAccounts={staffAccounts}
        orders={orders}
        onLoginSuccess={handleClientLoginSuccess}
        onStaffLoginSuccess={handleLoginSuccess}
        onOpenAdminLogin={openAdminPortal}
        onRegisterSuccess={handleClientRegisterSuccess}
        onLogout={handleClientLogout}
      />

      {/* =====================================================================
          SLIDE-OVER CART DRAWER WITH QUICK ORDER CHECKOUT FORM
         ===================================================================== */}
      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        products={products}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={handleClearCart}
        onPlaceOrder={handlePlaceOrder}
      />
      {/* =====================================================================
          BUY NOW (COD) QUICK ORDER POPUP MODAL
         ===================================================================== */}
      <QuickOrderModal
        product={quickOrderProduct}
        clientSession={clientSession}
        onClose={() => setQuickOrderProduct(null)}
        onConfirmCodOrder={handleConfirmCodOrder}
      />

      {/* =====================================================================
          SMOOTH TOAST NOTIFICATIONS
         ===================================================================== */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
