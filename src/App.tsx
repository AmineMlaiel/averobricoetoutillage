import React, { useState, useEffect, useCallback } from 'react';
import { INITIAL_PRODUCTS, INITIAL_ORDERS } from './data/initialProducts';
import {
  type Product,
  type CartItem,
  type AdminSession,
  type ClientAccount,
  type ClientSession,
  type CustomerOrder,
  type OrderFormInput,
  type OrderStatus,
  DEFAULT_CLIENT_ACCOUNTS,
  calculateCartTotals,
  isSecretAdminHash,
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
  ADMIN_SESSION: 'avero_admin_session_v1',
  CLIENT_ACCOUNTS: 'avero_client_accounts_v1',
  CLIENT_SESSION: 'avero_client_session_v1',
};

export default function App() {
  const [activeView, setActiveView] = useState<'storefront' | 'admin'>(() => {
    if (typeof window !== 'undefined' && isSecretAdminHash(window.location.hash)) {
      return 'admin';
    }
    return 'storefront';
  });

  const [adminSession, setAdminSession] = useState<AdminSession | null>(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEYS.ADMIN_SESSION);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.id && parsed.role) {
          return parsed;
        }
      }
    } catch {
      // ignore
    }
    return null;
  });

  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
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
        if (Array.isArray(parsed) && parsed.length > 0) {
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
    setActiveView('storefront');
    if (typeof window !== 'undefined' && isSecretAdminHash(window.location.hash)) {
      window.history.replaceState(
        null,
        '',
        window.location.pathname + window.location.search
      );
    }
  }, []);

  const handleAdminLogout = useCallback(() => {
    setAdminSession(null);
    try {
      sessionStorage.removeItem(STORAGE_KEYS.ADMIN_SESSION);
    } catch {
      // ignore
    }
    returnToStorefront();
  }, [returnToStorefront]);

  // Listen to secret URL hash (#admin or #avero-admin)
  useEffect(() => {
    const handleHashChange = () => {
      if (isSecretAdminHash(window.location.hash)) {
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

  // Admin CRUD handlers
  const handleSaveProduct = (product: Product, isEdit: boolean) => {
    if (isEdit) {
      setProducts((prev) =>
        prev.map((item) => (item.id === product.id ? product : item))
      );
    } else {
      setProducts((prev) => [product, ...prev]);
    }
  };

  const handleDeleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((item) => item.id !== productId));
  };

  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((ord) => (ord.id === orderId ? { ...ord, status } : ord))
    );
  };

  const handleDeleteOrder = (orderId: string) => {
    setOrders((prev) => prev.filter((ord) => ord.id !== orderId));
  };

  const handleResetDemoData = () => {
    setProducts(INITIAL_PRODUCTS);
    setOrders(INITIAL_ORDERS);
    setCart([]);
    setWishlistIds([]);
    try {
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(INITIAL_PRODUCTS));
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(INITIAL_ORDERS));
      localStorage.removeItem(STORAGE_KEYS.CART);
      localStorage.removeItem(STORAGE_KEYS.WISHLIST);
    } catch {
      // ignore
    }
  };

  const handleLoginSuccess = (session: AdminSession) => {
    setAdminSession(session);
    try {
      sessionStorage.setItem(STORAGE_KEYS.ADMIN_SESSION, JSON.stringify(session));
    } catch {
      // ignore
    }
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
          onLoginSuccess={handleLoginSuccess}
          onReturnToStorefront={returnToStorefront}
        />
      ) : (
        <AdminDashboardView
          products={products}
          orders={orders}
          adminSession={adminSession}
          onSaveProduct={handleSaveProduct}
          onDeleteProduct={handleDeleteProduct}
          onUpdateOrderStatus={handleUpdateOrderStatus}
          onDeleteOrder={handleDeleteOrder}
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
        orders={orders}
        onLoginSuccess={handleClientLoginSuccess}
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
