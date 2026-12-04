import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  ShoppingCart,
  Heart,
  Menu,
  Wrench,
  Settings,
  X,
  ChevronDown,
  Phone,
  MapPin,
  Truck,
  ShieldCheck,
  RotateCcw,
  Star,
  MessageCircle,
  User,
  Package,
  LogOut,
  SearchX,
  ChevronRight,
  Tag,
  Lock,
} from 'lucide-react';
import {
  type Product,
  type ProductCategory,
  type ClientSession,
  filterProducts,
  formatTND,
  AVERO_WHATSAPP_DISPLAY,
  AVERO_WHATSAPP_TEL,
  AVERO_WHATSAPP_BASE_URL,
  AVERO_WHATSAPP_FLOATING_URL,
} from '../utils/catalogLogic';
import { type ClientModalMode } from './ClientAuthModal';
import { ProductCard } from './ProductCard';
import { AVERO_LOGO_URL } from '../utils/productArtwork';

interface StorefrontViewProps {
  products: Product[];
  cartCount: number;
  wishlistIds: string[];
  clientSession: ClientSession | null;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product) => void;
  onBuyNow: (product: Product) => void;
  onOpenCart: () => void;
  onOpenClientModal: (mode: ClientModalMode) => void;
  onClientLogout: () => void;
  onSecretAdminTrigger: () => void;
}

const BRAND_LINKS = ['INGCO', 'EMTOP', 'WADFOW', 'TOTAL', 'JORTAN'] as const;
const CATEGORIES: ProductCategory[] = [
  'Plomberie & Sanitaire',
  'Outillage',
  'Bricolage',
  'Jardinage',
  'Solaire',
];

export const StorefrontView: React.FC<StorefrontViewProps> = ({
  products,
  cartCount,
  wishlistIds,
  clientSession,
  onToggleWishlist,
  onAddToCart,
  onBuyNow,
  onOpenCart,
  onOpenClientModal,
  onClientLogout,
  onSecretAdminTrigger,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBrand, setSelectedBrand] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [onlyPromo, setOnlyPromo] = useState(false);
  const [onlyWishlist, setOnlyWishlist] = useState(false);
  const [categoryMenuOpen, setCategoryMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [clientDropdownOpen, setClientDropdownOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const logoClickTimestampsRef = useRef<number[]>([]);
  const clientDropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!clientDropdownOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        clientDropdownRef.current &&
        !clientDropdownRef.current.contains(e.target as Node)
      ) {
        setClientDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [clientDropdownOpen]);

  const hasActiveFilter =
    searchQuery.trim().length > 0 ||
    selectedBrand !== null ||
    selectedCategory !== null ||
    onlyPromo ||
    onlyWishlist;

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedBrand(null);
    setSelectedCategory(null);
    setOnlyPromo(false);
    setOnlyWishlist(false);
    setCategoryMenuOpen(false);
    setMobileMenuOpen(false);
  };

  const handleLogoClick = () => {
    clearAllFilters();
    const now = Date.now();
    const recent = logoClickTimestampsRef.current.filter((t) => now - t < 3000);
    recent.push(now);
    logoClickTimestampsRef.current = recent;
    if (recent.length >= 5) {
      logoClickTimestampsRef.current = [];
      onSecretAdminTrigger();
    }
  };

  const handleSelectBrand = (brand: string) => {
    setOnlyWishlist(false);
    setOnlyPromo(false);
    setSelectedCategory(null);
    setSelectedBrand((prev) => (prev === brand ? null : brand));
    setMobileMenuOpen(false);
  };

  const handleSelectCategory = (category: string | null) => {
    setOnlyWishlist(false);
    setOnlyPromo(false);
    setSelectedBrand(null);
    setSelectedCategory(category);
    setCategoryMenuOpen(false);
    setMobileMenuOpen(false);
  };

  const filteredProducts = filterProducts(products, {
    searchQuery,
    brand: selectedBrand,
    category: selectedCategory,
    onlyPromo,
    onlyWishlist,
    wishlistIds,
  });

  const selectionProducts = products.filter((p) => p.section === 'selection');
  const offreSemaineProducts = products.filter((p) => p.section === 'offre_semaine');
  const nouveautesProducts = products.filter((p) => p.section === 'nouveautes');

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      {/* =====================================================================
          1. STICKY MAIN HEADER (Mobile Hamburger + Logo, Search Bar, Client & Cart)
         ===================================================================== */}
      <header
        data-testid="main-sticky-header"
        className="sticky top-0 z-40 backdrop-blur-md bg-white/95 shadow-sm border-b border-slate-200/80 py-2.5 md:py-3.5 px-4 sm:px-6 lg:px-8 transition-shadow"
      >
        <div className="max-w-[1180px] mx-auto flex flex-wrap md:flex-nowrap items-center justify-between gap-2.5 md:gap-4">
          {/* Left: Mobile Hamburger Menu Button + Brand Logo */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              data-testid="mobile-menu-btn"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Ouvrir le menu des catégories"
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 transition-colors cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              type="button"
              data-testid="avero-logo-btn"
              onClick={handleLogoClick}
              className="flex items-center gap-2 sm:gap-2.5 group focus:outline-none shrink-0 cursor-pointer select-none"
              aria-label="AVERO Brico & Outillage Accueil"
            >
              <img
                src={AVERO_LOGO_URL}
                alt="AVERO Brico & Outillage"
                className="h-9 sm:h-11 w-auto object-contain rounded"
              />
              <div className="flex flex-col items-start text-left">
                <span className="text-lg sm:text-xl font-black tracking-[0.14em] text-[#0c4a6e] leading-none">
                  AVERO
                </span>
                <span className="text-[10px] sm:text-[11px] font-bold tracking-wide text-[#ea580c] leading-tight mt-0.5">
                  Brico &amp; Outillage
                </span>
              </div>
            </button>
          </div>

          {/* Center: Wide bordered search bar ("Je fais des courses pour...") + RECHERCHE button */}
          <form
            onSubmit={(e) => e.preventDefault()}
            className="order-last md:order-none w-full md:flex-1 md:max-w-[540px] flex items-stretch"
            role="search"
          >
            <div className="relative flex-1">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher un outil, marque, référence..."
                aria-label="Rechercher un produit"
                className="w-full h-9 md:h-10 pl-3.5 pr-9 text-xs sm:text-sm text-slate-800 bg-slate-50/80 focus:bg-white border border-slate-300 rounded-l-lg focus:outline-none focus:border-[#0c4a6e] transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Effacer la recherche"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <button
              type="submit"
              aria-label="Lancer la recherche"
              className="h-9 md:h-10 px-3.5 sm:px-4 bg-[#0c4a6e] hover:bg-[#08334e] text-white text-[11px] font-bold uppercase tracking-wider rounded-r-lg flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer whitespace-nowrap"
            >
              <span className="hidden sm:inline">RECHERCHE</span>
              <Search className="w-3.5 h-3.5" />
            </button>
          </form>

          {/* Right: Direct WhatsApp Contact Link + Client Sign In / Account Dropdown + Shopping Cart & Wishlist Icons */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <a
              href={AVERO_WHATSAPP_BASE_URL}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="header-whatsapp-link"
              aria-label={`Contacter AVERO sur WhatsApp au ${AVERO_WHATSAPP_DISPLAY}`}
              className="hidden xl:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-bold transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 text-[#16a34a] fill-[#16a34a]/15 shrink-0" />
              <span className="tabular-nums">{AVERO_WHATSAPP_DISPLAY}</span>
            </a>

            {/* Client Sign In Button or Logged-in User Dropdown */}
            {!clientSession ? (
              <button
                type="button"
                data-testid="header-signin-btn"
                onClick={() => onOpenClientModal('login')}
                aria-label="Se connecter"
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-lg bg-[#0c4a6e] hover:bg-[#08334e] text-white text-xs font-bold transition-colors shadow-2xs cursor-pointer whitespace-nowrap"
              >
                <User className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">Se connecter</span>
              </button>
            ) : (
              <div className="relative" ref={clientDropdownRef}>
                <button
                  type="button"
                  data-testid="header-client-menu-btn"
                  aria-expanded={clientDropdownOpen}
                  aria-haspopup="menu"
                  onClick={() => setClientDropdownOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[#0c4a6e] text-xs font-extrabold transition-colors cursor-pointer"
                >
                  <User className="w-4 h-4 text-[#0c4a6e] shrink-0" />
                  <span className="max-w-[90px] sm:max-w-[130px] truncate">
                    {clientSession.fullName}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform shrink-0 ${
                      clientDropdownOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {clientDropdownOpen && (
                  <div
                    role="menu"
                    aria-label="Menu compte client"
                    className="absolute right-0 top-full mt-1.5 w-52 bg-white border border-slate-200 rounded-xl shadow-xl py-1.5 z-50"
                  >
                    <div className="px-3.5 py-2 border-b border-slate-100">
                      <p className="text-xs font-extrabold text-slate-900 truncate">
                        {clientSession.fullName}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {clientSession.email}
                      </p>
                    </div>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setClientDropdownOpen(false);
                        onOpenClientModal('account');
                      }}
                      className="w-full text-left px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 hover:text-[#0c4a6e] flex items-center gap-2.5 transition-colors cursor-pointer"
                    >
                      <User className="w-4 h-4 text-[#0c4a6e]" />
                      <span>Mon compte</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setClientDropdownOpen(false);
                        onOpenClientModal('orders');
                      }}
                      className="w-full text-left px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 hover:text-[#0c4a6e] flex items-center gap-2.5 transition-colors cursor-pointer"
                    >
                      <Package className="w-4 h-4 text-[#0c4a6e]" />
                      <span>Mes commandes</span>
                    </button>

                    <div className="my-1 border-t border-slate-100" />

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setClientDropdownOpen(false);
                        onClientLogout();
                      }}
                      className="w-full text-left px-3.5 py-2 text-xs font-bold text-red-600 hover:bg-red-50 flex items-center gap-2.5 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Déconnexion</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Ouvrir le panier (${cartCount} articles)`}
              className="relative p-2 rounded-lg text-slate-700 hover:text-[#0c4a6e] hover:bg-slate-100/80 transition-colors cursor-pointer"
            >
              <ShoppingCart className="w-5 h-5" />
              <span
                data-testid="cart-badge"
                className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#dc2626] text-white text-[10px] font-extrabold flex items-center justify-center tabular-nums"
              >
                {cartCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setOnlyWishlist((prev) => !prev);
                setSelectedBrand(null);
                setSelectedCategory(null);
                setOnlyPromo(false);
              }}
              aria-label={`Voir les favoris (${wishlistIds.length} produits)`}
              className={`relative p-2 rounded-lg transition-colors cursor-pointer ${
                onlyWishlist
                  ? 'text-red-600 bg-red-50'
                  : 'text-slate-700 hover:text-red-600 hover:bg-slate-100/80'
              }`}
            >
              <Heart className={`w-5 h-5 ${onlyWishlist ? 'fill-current' : ''}`} />
              {wishlistIds.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#0c4a6e] text-white text-[10px] font-extrabold flex items-center justify-center tabular-nums">
                  {wishlistIds.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* =====================================================================
          MOBILE SLIDE-OVER CATEGORIES & NAVIGATION DRAWER
         ===================================================================== */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Menu des catégories AVERO"
        >
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-[84vw] max-w-xs bg-white h-full shadow-2xl flex flex-col overflow-hidden">
            <div className="px-4 py-4 bg-[#0c4a6e] text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <img
                  src={AVERO_LOGO_URL}
                  alt="AVERO"
                  className="h-9 w-9 rounded-lg bg-white p-1 object-contain"
                />
                <div>
                  <p className="text-sm font-black tracking-wider leading-none">AVERO</p>
                  <p className="text-[11px] text-sky-200 font-medium mt-0.5">
                    Catégories &amp; Marques
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Fermer le menu"
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-5">
              {/* Categories List */}
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-2 px-2">
                  Catégories
                </p>
                <div className="space-y-1">
                  <button
                    type="button"
                    onClick={() => handleSelectCategory(null)}
                    className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-bold flex items-center justify-between transition-colors cursor-pointer ${
                      selectedCategory === null && !onlyPromo && !selectedBrand
                        ? 'bg-sky-50 text-[#0c4a6e]'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>Toutes les catégories</span>
                    <span className="text-[11px] text-slate-400 tabular-nums">
                      {products.length}
                    </span>
                  </button>
                  {CATEGORIES.map((cat) => {
                    const count = products.filter((p) => p.category === cat).length;
                    const active = selectedCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => handleSelectCategory(cat)}
                        className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-bold flex items-center justify-between transition-colors cursor-pointer ${
                          active
                            ? 'bg-sky-50 text-[#0c4a6e]'
                            : 'text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                          <span>{cat}</span>
                        </span>
                        <span className="text-[11px] text-slate-400 tabular-nums">
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Promotions Shortcut */}
              <div className="border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedBrand(null);
                    setSelectedCategory(null);
                    setOnlyWishlist(false);
                    setOnlyPromo(true);
                    setMobileMenuOpen(false);
                  }}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-red-50 hover:bg-red-100 text-[#dc2626] text-xs font-extrabold flex items-center justify-between transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Tag className="w-4 h-4" />
                    <span>Voir les produits en promo</span>
                  </span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Brands Grid */}
              <div className="border-t border-slate-100 pt-4">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-2.5 px-2">
                  Marques Officielles
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {BRAND_LINKS.map((brand) => {
                    const isActive = selectedBrand === brand;
                    return (
                      <button
                        key={brand}
                        type="button"
                        onClick={() => handleSelectBrand(brand)}
                        className={`px-3 py-2 rounded-lg text-xs font-extrabold tracking-wide border transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[#0c4a6e] text-white border-[#0c4a6e]'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#0c4a6e] hover:text-[#0c4a6e]'
                        }`}
                      >
                        {brand}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Mobile Drawer Footer: WhatsApp Contact */}
            <div className="p-4 border-t border-slate-200 bg-slate-50 shrink-0">
              <a
                href={AVERO_WHATSAPP_BASE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-3.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span className="tabular-nums">WhatsApp {AVERO_WHATSAPP_DISPLAY}</span>
              </a>
            </div>
          </aside>
        </div>
      )}

      {/* =====================================================================
          2. DESKTOP NAVIGATION BAR (PARCOURIR LES CATÉGORIES + Brand Filter Links)
         ===================================================================== */}
      <nav
        aria-label="Navigation principale"
        className="hidden md:block border-b border-slate-200 bg-white"
      >
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-2">
          {/* Left: Dark Blue Button PARCOURIR LES CATÉGORIES */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setCategoryMenuOpen((prev) => !prev)}
              aria-expanded={categoryMenuOpen}
              className="h-11 px-5 bg-[#0c4a6e] hover:bg-[#08334e] text-white text-[11px] font-bold uppercase tracking-wider flex items-center gap-2.5 transition-colors cursor-pointer"
            >
              <Menu className="w-4 h-4" />
              <span>PARCOURIR LES CATÉGORIES</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${categoryMenuOpen ? 'rotate-180' : ''}`} />
            </button>

            {categoryMenuOpen && (
              <div className="absolute left-0 top-full mt-0.5 w-60 bg-white border border-slate-200 rounded-b-lg shadow-xl py-1.5 z-40">
                <button
                  type="button"
                  onClick={() => handleSelectCategory(null)}
                  className={`w-full text-left px-4 py-2 text-xs font-semibold flex items-center justify-between hover:bg-slate-50 ${
                    selectedCategory === null ? 'text-[#0c4a6e] bg-sky-50/60' : 'text-slate-700'
                  }`}
                >
                  <span>Toutes les catégories</span>
                  <span className="text-[10px] text-slate-400 tabular-nums">{products.length}</span>
                </button>
                {CATEGORIES.map((cat) => {
                  const count = products.filter((p) => p.category === cat).length;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => handleSelectCategory(cat)}
                      className={`w-full text-left px-4 py-2 text-xs font-semibold flex items-center justify-between hover:bg-slate-50 ${
                        selectedCategory === cat ? 'text-[#0c4a6e] bg-sky-50/60 font-bold' : 'text-slate-700'
                      }`}
                    >
                      <span>{cat}</span>
                      <span className="text-[10px] text-slate-400 tabular-nums">{count}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Horizontal Links: ACCUEIL, NOS PRODUITS, EN PROMO, Brands, CONTACT */}
          <div className="flex items-center flex-wrap gap-1 sm:gap-4 py-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-700">
            <button
              type="button"
              onClick={clearAllFilters}
              className={`px-2 py-1.5 rounded transition-colors cursor-pointer ${
                !hasActiveFilter
                  ? 'text-[#0c4a6e] underline underline-offset-4 decoration-2'
                  : 'hover:text-[#0c4a6e]'
              }`}
            >
              ACCUEIL
            </button>

            <button
              type="button"
              onClick={() => {
                clearAllFilters();
                document.getElementById('section-selection')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-2 py-1.5 rounded hover:text-[#0c4a6e] transition-colors cursor-pointer"
            >
              NOS PRODUITS
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedBrand(null);
                setSelectedCategory(null);
                setOnlyWishlist(false);
                setOnlyPromo((prev) => !prev);
              }}
              className={`px-2 py-1.5 rounded transition-colors cursor-pointer ${
                onlyPromo
                  ? 'bg-red-50 text-[#dc2626] underline underline-offset-4 decoration-2'
                  : 'hover:text-[#dc2626]'
              }`}
            >
              EN PROMO
            </button>

            {BRAND_LINKS.map((brand) => {
              const isActive = selectedBrand === brand;
              return (
                <button
                  key={brand}
                  type="button"
                  onClick={() => handleSelectBrand(brand)}
                  className={`px-2 py-1.5 rounded transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#0c4a6e] text-white'
                      : 'hover:text-[#0c4a6e]'
                  }`}
                >
                  {brand}
                </button>
              );
            })}

            <a
              href="#footer-contact"
              className="px-2 py-1.5 rounded hover:text-[#0c4a6e] transition-colors"
            >
              CONTACT
            </a>
          </div>
        </div>
      </nav>

      {/* =====================================================================
          MAIN STOREFRONT CONTENT
         ===================================================================== */}
      <main className="flex-1 max-w-[1180px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-16">
        {/* ===================================================================
            3. HERO BENTO GRID (3 Promotional Brand Banners)
           =================================================================== */}
        <section aria-label="Bannières promotionnelles" className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-8">
          {/* LEFT (2/3 width): Red Promotional Banner for EMTOP */}
          <div className="lg:col-span-2 relative overflow-hidden rounded-xl bg-gradient-to-br from-[#d90416] via-[#b8000c] to-[#8a0009] text-white min-h-[290px] sm:min-h-[340px] p-6 sm:p-8 flex flex-col justify-between shadow-sm">
            {/* Dark navy geometric diagonal wedge & light blue circle like screenshot */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-12 -right-12 w-64 h-64 bg-[#0a192f] rotate-45 opacity-85"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-16 right-8 w-44 h-44 rounded-full bg-sky-200/90"
            />

            {/* Top Left Brand Lockup */}
            <div className="relative z-10 max-w-xs">
              <div className="text-3xl sm:text-4xl font-black tracking-wider italic leading-none text-white drop-shadow-xs">
                EMTOP
              </div>
              <div className="flex items-center gap-2 mt-1">
                <span className="h-[1.5px] w-6 bg-white/80" />
                <span className="text-xs sm:text-sm font-semibold tracking-wide text-red-100">
                  Making Difference
                </span>
                <span className="h-[1.5px] w-6 bg-white/80" />
              </div>
            </div>

            {/* Center/Right High-Detail EMTOP Tool Showcase SVG Graphic */}
            <div className="relative z-10 my-2 flex items-center justify-center sm:justify-end">
              <svg
                viewBox="0 0 520 210"
                className="w-full max-w-[460px] h-auto drop-shadow-xl select-none"
                role="img"
                aria-label="Gamme d'outillage professionnel EMTOP"
              >
                {/* Blue/Red EMTOP Tool Bag Center */}
                <rect x="170" y="34" width="165" height="118" rx="12" fill="#1d4ed8" stroke="#1e3a8a" strokeWidth="3" />
                <rect x="170" y="64" width="165" height="45" fill="#dc2626" />
                <path d="M215 34 Q252 4 290 34" fill="none" stroke="#0f172a" strokeWidth="8" strokeLinecap="round" />
                <text x="252" y="92" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="22" fill="#ffffff">
                  EMTOP
                </text>
                {/* Pressure Washer on Right */}
                <rect x="378" y="32" width="76" height="138" rx="12" fill="#dc2626" stroke="#1e3a8a" strokeWidth="3" />
                <rect x="394" y="14" width="44" height="22" rx="4" fill="#1e293b" />
                <rect x="392" y="62" width="48" height="58" rx="6" fill="#1d4ed8" />
                <circle cx="384" cy="158" r="16" fill="#0f172a" />
                <circle cx="448" cy="158" r="16" fill="#0f172a" />
                {/* Cordless Drill Left */}
                <path d="M58 68 L138 68 L138 102 L110 102 L100 156 L74 156 L82 102 L58 102 Z" fill="#dc2626" stroke="#1e3a8a" strokeWidth="2.5" />
                <rect x="66" y="156" width="46" height="22" rx="5" fill="#1e293b" />
                <polygon points="38,80 58,72 58,98 38,90" fill="#cbd5e1" />
                {/* Circular Saw & Rotary Hammer Foreground */}
                <circle cx="318" cy="158" r="34" fill="#e2e8f0" stroke="#475569" strokeWidth="3" />
                <path d="M286 158 A32 32 0 0 1 350 158 Z" fill="#dc2626" />
                <rect x="135" y="138" width="110" height="32" rx="8" fill="#1d4ed8" />
                <rect x="150" y="146" width="58" height="16" rx="4" fill="#dc2626" />
                {/* Tape Measure & Safety Muff */}
                <circle cx="215" cy="178" r="18" fill="#dc2626" stroke="#1e293b" strokeWidth="3" />
                <circle cx="482" cy="166" r="18" fill="#1d4ed8" stroke="#0f172a" strokeWidth="3" />
              </svg>
            </div>

            {/* Bottom Row: White Pill SHOP NOW Button + Carousel Dots */}
            <div className="relative z-10 flex items-center justify-between gap-4 mt-2">
              <div className="flex flex-col items-start gap-2.5">
                <button
                  type="button"
                  onClick={() => handleSelectBrand('EMTOP')}
                  className="px-6 py-2 bg-white text-slate-950 hover:bg-slate-100 text-xs sm:text-sm font-black uppercase tracking-wider rounded-full shadow-md transition-transform active:scale-95 cursor-pointer"
                >
                  SHOP NOW
                </button>
                {/* Carousel indicator dots matching screenshot */}
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="w-4 h-1.5 rounded-full bg-white" />
                  <span className="w-1.5 h-1.5 rounded-full bg-white/60" />
                  <span className="w-1.5 h-1.5 rounded-full bg-white/60" />
                  <span className="w-1.5 h-1.5 rounded-full bg-white/60" />
                  <span className="w-1.5 h-1.5 rounded-full bg-white/60" />
                  <span className="w-1.5 h-1.5 rounded-full bg-white/60" />
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN (1/3 width): Stacked TOTAL (Teal) and WADFOW (Orange) Banners */}
          <div className="flex flex-col gap-4">
            {/* Right Top: Teal Banner (#007a78) for TOTAL Tools */}
            <div className="flex-1 relative overflow-hidden rounded-xl bg-gradient-to-br from-[#008b88] via-[#007a78] to-[#005a58] text-white p-5 flex flex-col justify-between min-h-[162px] shadow-sm">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-10 -right-10 w-32 h-32 bg-[#0a192f] rotate-45 opacity-85"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-10 right-4 w-24 h-24 rounded-full bg-sky-100/90"
              />

              <div className="relative z-10">
                <span className="text-xl font-black tracking-wider uppercase text-white drop-shadow-xs">
                  TOTAL
                </span>
                <p className="text-[10px] text-teal-100 font-medium">
                  One-Stop Tools Station
                </p>
              </div>

              {/* Teal Tools Cluster Graphic */}
              <div className="relative z-10 my-1 flex justify-end">
                <svg viewBox="0 0 240 85" className="w-48 h-16 drop-shadow-md" aria-hidden="true">
                  <rect x="85" y="18" width="58" height="48" rx="6" fill="#14b8a6" stroke="#0f172a" strokeWidth="2" />
                  <rect x="148" y="12" width="64" height="54" rx="6" fill="#0d9488" stroke="#ffffff" strokeWidth="1.5" />
                  <circle cx="62" cy="48" r="22" fill="#2dd4bf" stroke="#0f172a" strokeWidth="2" />
                  <text x="180" y="44" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="11" fill="#ffffff">
                    TOTAL 20V
                  </text>
                </svg>
              </div>

              <div className="relative z-10 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => handleSelectBrand('TOTAL')}
                  className="px-4 py-1 bg-white text-slate-950 hover:bg-slate-100 text-[10px] font-black uppercase tracking-wider rounded-full shadow-xs transition-transform active:scale-95 cursor-pointer"
                >
                  SHOP NOW
                </button>
              </div>
            </div>

            {/* Right Bottom: Orange Banner (#ff6b00) for WADFOW Tools */}
            <div className="flex-1 relative overflow-hidden rounded-xl bg-gradient-to-br from-[#ff7b00] via-[#ff6b00] to-[#e05300] text-white p-5 flex flex-col justify-between min-h-[162px] shadow-sm">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-10 -right-10 w-32 h-32 bg-[#0a192f] rotate-45 opacity-85"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-10 right-4 w-24 h-24 rounded-full bg-sky-100/90"
              />

              <div className="relative z-10">
                <span className="inline-block px-2.5 py-0.5 bg-[#1d4ed8] border-2 border-white rounded-md text-sm font-black tracking-wider uppercase text-white">
                  WADFOW
                </span>
              </div>

              {/* Blue/Orange Workshop Tool Rack Graphic */}
              <div className="relative z-10 my-1 flex justify-end">
                <svg viewBox="0 0 240 85" className="w-48 h-16 drop-shadow-md" aria-hidden="true">
                  <rect x="52" y="10" width="165" height="62" rx="6" fill="#1d4ed8" stroke="#fde047" strokeWidth="1.5" />
                  <rect x="64" y="20" width="32" height="42" rx="3" fill="#ff6b00" />
                  <rect x="104" y="20" width="48" height="42" rx="3" fill="#2563eb" />
                  <rect x="160" y="20" width="46" height="42" rx="3" fill="#ff6b00" />
                  <text x="135" y="46" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="11" fill="#ffffff">
                    PRO TOOLS
                  </text>
                </svg>
              </div>

              <div className="relative z-10 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => handleSelectBrand('WADFOW')}
                  className="px-4 py-1 bg-white text-slate-950 hover:bg-slate-100 text-[10px] font-black uppercase tracking-wider rounded-full shadow-xs transition-transform active:scale-95 cursor-pointer"
                >
                  SHOP NOW
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ===================================================================
            4. MAIN CENTERED HEADING
           =================================================================== */}
        <h1 className="text-xl sm:text-2xl font-bold text-slate-800 text-center my-8 tracking-tight">
          Avero Brico et Outillage - Plomberie, jardinage et outillage en Tunisie
        </h1>

        {/* ===================================================================
            ACTIVE FILTER BANNER (shown when user searches or clicks a filter)
           =================================================================== */}
        {hasActiveFilter && (
          <section
            aria-label="Résultats filtrés"
            className="mb-10 bg-slate-50 border border-slate-200 rounded-xl p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-3 border-b border-slate-200">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Résultats du filtre actif ({filteredProducts.length} produit{filteredProducts.length > 1 ? 's' : ''})
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {searchQuery && `Recherche : "${searchQuery}" · `}
                  {selectedBrand && `Marque : ${selectedBrand} · `}
                  {selectedCategory && `Catégorie : ${selectedCategory} · `}
                  {onlyPromo && 'En Promotion · '}
                  {onlyWishlist && 'Mes Favoris'}
                </p>
              </div>

              <button
                type="button"
                onClick={clearAllFilters}
                className="px-3.5 py-1.5 bg-[#0c4a6e] text-white text-xs font-bold rounded-lg hover:bg-[#08334e] flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Afficher toutes les sections</span>
              </button>
            </div>

            {filteredProducts.length === 0 ? (
              <div
                data-testid="empty-search-state"
                className="text-center py-12 px-4 bg-white rounded-xl border border-dashed border-slate-300"
              >
                <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto mb-3.5">
                  <SearchX className="w-6 h-6" />
                </div>
                <h3 className="text-base font-extrabold text-slate-900 mb-1">
                  Aucun produit trouvé
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto mb-5 leading-relaxed">
                  {searchQuery
                    ? `Aucun article ne correspond à « ${searchQuery} ». Vérifiez l'orthographe ou explorez nos catégories.`
                    : 'Aucun article ne correspond aux filtres sélectionnés pour le moment.'}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    data-testid="reset-search-btn"
                    onClick={clearAllFilters}
                    className="px-4 py-2.5 bg-[#0c4a6e] hover:bg-[#08334e] text-white text-xs font-bold rounded-lg inline-flex items-center gap-2 transition-colors shadow-xs cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Réinitialiser la recherche</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectCategory('Plomberie & Sanitaire')}
                    className="px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg transition-colors cursor-pointer"
                  >
                    Plomberie &amp; Sanitaire
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectCategory('Outillage')}
                    className="px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg transition-colors cursor-pointer"
                  >
                    Outillage
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    isWishlisted={wishlistIds.includes(product.id)}
                    onToggleWishlist={onToggleWishlist}
                    onAddToCart={onAddToCart}
                    onBuyNow={onBuyNow}
                    onQuickView={setQuickViewProduct}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {/* ===================================================================
            SECTION 1: "Notre sélection" (with "By Avero" on the right)
           =================================================================== */}
        <section id="section-selection" className="mb-12">
          <div className="flex items-baseline justify-between border-b border-slate-200 pb-2.5 mb-5">
            <h2 className="text-base sm:text-lg font-bold text-slate-800">
              Notre sélection
            </h2>
            <span className="text-xs font-bold text-slate-800 border-b-2 border-slate-900 pb-1">
              By Avero
            </span>
          </div>

          <div
            data-testid="grid-selection"
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4"
          >
            {selectionProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlistIds.includes(product.id)}
                onToggleWishlist={onToggleWishlist}
                onAddToCart={onAddToCart}
                onBuyNow={onBuyNow}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>
        </section>

        {/* ===================================================================
            SECTION 2: "Offre De La Semaine" (10 products - 2 rows of 5)
           =================================================================== */}
        <section id="section-offre-semaine" className="mb-12">
          <div className="flex items-baseline justify-between border-b border-slate-200 pb-2.5 mb-5">
            <h2 className="text-base sm:text-lg font-bold text-slate-800">
              Offre De La Semaine
            </h2>
            <button
              type="button"
              onClick={() => setOnlyPromo(true)}
              className="text-xs font-semibold text-[#0c4a6e] hover:underline cursor-pointer"
            >
              Voir toutes les offres
            </button>
          </div>

          <div
            data-testid="grid-offre-semaine"
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4"
          >
            {offreSemaineProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlistIds.includes(product.id)}
                onToggleWishlist={onToggleWishlist}
                onAddToCart={onAddToCart}
                onBuyNow={onBuyNow}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>
        </section>

        {/* ===================================================================
            SECTION 3: 3 PROMOTIONAL CATEGORY CARDS SIDE-BY-SIDE
           =================================================================== */}
        <section
          aria-label="Catégories en vedette"
          className="grid grid-cols-1 md:grid-cols-3 gap-5 my-12"
        >
          {/* Card 1: Orange overlay card "PROMOTION ALLANT JUSQU'À 30%" + DÉCOUVRIR */}
          <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-[#ea580c] via-[#f97316] to-[#c2410c] text-white p-6 min-h-[190px] flex flex-col justify-end shadow-sm">
            {/* Navy quarter-circle top right & white circle bottom right like screenshot */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-12 -right-8 w-44 h-44 rounded-full bg-[#0a2540]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-10 right-12 w-24 h-24 rounded-full bg-white"
            />
            {/* Subtle flatlay tools graphic top-left */}
            <svg
              viewBox="0 0 200 80"
              className="absolute top-3 left-3 w-40 h-16 opacity-35 pointer-events-none"
              aria-hidden="true"
            >
              <path d="M15 20 L65 65 M45 15 L85 55 M95 15 L125 65" stroke="#0f172a" strokeWidth="8" strokeLinecap="round" />
              <circle cx="145" cy="35" r="22" fill="#0f172a" />
            </svg>

            <div className="relative z-10">
              <h3 className="text-lg sm:text-xl font-black uppercase leading-tight tracking-wide text-white max-w-[230px]">
                PROMOTION ALLANT JUSQU'À 30%
              </h3>
              <p className="text-xs text-orange-100 font-semibold mt-0.5 mb-3">
                Tous Les Produits
              </p>
              <button
                type="button"
                onClick={() => {
                  setOnlyPromo(true);
                  window.scrollTo({ top: 380, behavior: 'smooth' });
                }}
                className="px-4 py-1.5 bg-white text-slate-900 hover:bg-slate-100 text-[10px] font-extrabold uppercase tracking-wider rounded-full shadow-xs transition-transform active:scale-95 cursor-pointer"
              >
                DÉCOUVRIR
              </button>
            </div>
          </div>

          {/* Card 2: Yellow card "BRICOLAGE" + DÉCOUVRIR */}
          <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-[#fbbf24] via-[#f59e0b] to-[#d97706] text-slate-900 p-6 min-h-[190px] flex flex-col justify-between shadow-sm">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-12 -right-8 w-44 h-44 rounded-full bg-[#0c4a6e]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-10 right-10 w-24 h-24 rounded-full bg-white"
            />

            <div className="relative z-10">
              <h3 className="text-xl font-black uppercase tracking-wide text-[#0c4a6e]">
                BRICOLAGE
              </h3>
            </div>

            {/* Bottom DIY Tools Row (Roller, Pliers, Brush, Tape, Level) */}
            <svg
              viewBox="0 0 260 70"
              className="relative z-10 w-full h-14 my-1"
              aria-hidden="true"
            >
              <rect x="12" y="10" width="48" height="16" rx="4" fill="#f8fafc" stroke="#cbd5e1" />
              <path d="M60 18 L72 18 L72 42 L50 42 L50 65" fill="none" stroke="#334155" strokeWidth="4" />
              <path d="M98 65 L110 25 L122 65" fill="none" stroke="#1e293b" strokeWidth="6" strokeLinecap="round" />
              <rect x="145" y="22" width="22" height="44" rx="2" fill="#0f172a" />
              <circle cx="195" cy="46" r="16" fill="#0f172a" stroke="#facc15" strokeWidth="3" />
              <rect x="225" y="14" width="18" height="54" rx="2" fill="#facc15" stroke="#0f172a" strokeWidth="2" />
            </svg>

            <div className="relative z-10">
              <button
                type="button"
                onClick={() => {
                  handleSelectCategory('Bricolage');
                  window.scrollTo({ top: 380, behavior: 'smooth' });
                }}
                className="px-4 py-1.5 bg-white text-slate-900 hover:bg-slate-100 text-[10px] font-extrabold uppercase tracking-wider rounded-full shadow-xs transition-transform active:scale-95 cursor-pointer"
              >
                DÉCOUVRIR
              </button>
            </div>
          </div>

          {/* Card 3: Light grey/teal card "JARDINAGE" + DÉCOUVRIR */}
          <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-[#f1f5f9] via-[#e2e8f0] to-[#cbd5e1] text-slate-900 p-6 min-h-[190px] flex flex-col justify-between shadow-sm border border-slate-200">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-12 -right-8 w-44 h-44 rounded-full bg-[#0c4a6e]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-10 right-10 w-24 h-24 rounded-full bg-white"
            />

            {/* Left Trowel & Gardening Gloves Illustration */}
            <svg
              viewBox="0 0 140 90"
              className="relative z-10 w-32 h-20 -mt-1"
              aria-hidden="true"
            >
              <path d="M15 45 Q45 25 72 45 Q45 65 15 45 Z" fill="#f59e0b" />
              <rect x="70" y="41" width="32" height="8" rx="3" fill="#0f172a" />
              <path d="M25 10 Q40 28 55 12" fill="none" stroke="#15803d" strokeWidth="4" />
            </svg>

            <div className="relative z-10 flex items-end justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  handleSelectCategory('Jardinage');
                  window.scrollTo({ top: 380, behavior: 'smooth' });
                }}
                className="px-4 py-1.5 bg-white text-slate-900 hover:bg-slate-100 text-[10px] font-extrabold uppercase tracking-wider rounded-full shadow-xs transition-transform active:scale-95 cursor-pointer"
              >
                DÉCOUVRIR
              </button>

              <h3 className="text-xl font-black uppercase tracking-wide text-[#0c4a6e]">
                JARDINAGE
              </h3>
            </div>
          </div>
        </section>

        {/* ===================================================================
            SECTION 4: "Nouveautés" (1 row of 5 products)
           =================================================================== */}
        <section id="section-nouveautes" className="mb-8">
          <div className="flex items-baseline justify-between border-b border-slate-200 pb-2.5 mb-5">
            <h2 className="text-base sm:text-lg font-bold text-slate-800">
              Nouveautés
            </h2>
            <span className="text-xs text-slate-400 font-semibold">
              Arrivage récent
            </span>
          </div>

          <div
            data-testid="grid-nouveautes"
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4"
          >
            {nouveautesProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlistIds.includes(product.id)}
                onToggleWishlist={onToggleWishlist}
                onAddToCart={onAddToCart}
                onBuyNow={onBuyNow}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>
        </section>
      </main>

      {/* =====================================================================
          PRODUCT QUICK VIEW MODAL
         ===================================================================== */}
      {quickViewProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={`Détails de ${quickViewProduct.name}`}
        >
          <div className="fixed inset-0" onClick={() => setQuickViewProduct(null)} />
          <div className="relative z-10 bg-white rounded-xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-6">
            <button
              type="button"
              onClick={() => setQuickViewProduct(null)}
              aria-label="Fermer la fenêtre produit"
              className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="aspect-square rounded-lg border border-slate-200 bg-white flex items-center justify-center p-4 relative">
              <img
                src={quickViewProduct.image}
                alt={quickViewProduct.name}
                className="w-4/5 h-4/5 object-contain"
              />
              <span className="absolute bottom-2 right-2 bg-slate-100 border border-slate-300 px-2 py-0.5 rounded text-xs font-mono font-bold">
                {quickViewProduct.sku}
              </span>
            </div>

            <div className="flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#0c4a6e]">
                  Marque : {quickViewProduct.brand} · {quickViewProduct.category}
                </span>
                <h3 className="text-lg font-extrabold text-slate-900 mt-1 mb-2">
                  {quickViewProduct.name}
                </h3>

                <div className="flex items-center gap-1 mb-4">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} className="w-4 h-4 text-amber-400 fill-amber-400" />
                  ))}
                  <span className="text-xs text-slate-500 ml-1">(Garantie officielle Tunisie)</span>
                </div>

                <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 mb-4 tabular-nums">
                  {quickViewProduct.oldPrice > quickViewProduct.price && (
                    <div className="text-xs text-slate-400 line-through">
                      Ancien prix : {formatTND(quickViewProduct.oldPrice)}
                    </div>
                  )}
                  <div className="text-2xl font-black text-[#dc2626]">
                    {formatTND(quickViewProduct.price)}
                  </div>
                  <div className="text-[11px] text-emerald-700 font-semibold mt-1">
                    En stock · Livraison rapide 24h/48h en Tunisie
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const target = quickViewProduct;
                    setQuickViewProduct(null);
                    onBuyNow(target);
                  }}
                  className="w-full py-2.5 px-4 bg-[#ea580c] hover:bg-[#c2410c] text-white text-xs font-extrabold uppercase tracking-wider rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs"
                >
                  <span>Acheter maintenant (COD)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onAddToCart(quickViewProduct);
                    setQuickViewProduct(null);
                  }}
                  className="w-full py-2.5 px-4 bg-[#0c4a6e] hover:bg-[#08334e] text-white text-xs font-bold uppercase tracking-wider rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>Ajouter au panier</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          STOREFRONT FOOTER
         ===================================================================== */}
      <footer id="footer-contact" className="bg-slate-900 text-slate-300 border-t border-slate-800">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-slate-800">
            <div>
              <div className="flex items-center gap-2 text-white font-black text-lg tracking-wider mb-1">
                <Wrench className="w-5 h-5 text-orange-400" />
                <span>AVERO</span>
              </div>
              <div className="text-xs font-bold text-orange-400 uppercase tracking-widest mb-3">
                Brico &amp; Outillage
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Votre spécialiste en plomberie, sanitaire, outillage électroportatif, équipement d'atelier, énergie solaire, bricolage et jardinage en Tunisie. Distributeur officiel AVERO, EMTOP, TOTAL, WADFOW, INGCO et JORTAN.
              </p>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
                Catégories Phares
              </h4>
              <ul className="space-y-2 text-xs text-slate-400">
                {CATEGORIES.map((cat) => (
                  <li key={cat}>
                    <button
                      type="button"
                      onClick={() => {
                        handleSelectCategory(cat);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="hover:text-white transition-colors cursor-pointer"
                    >
                      {cat}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
                Engagement Client
              </h4>
              <ul className="space-y-2.5 text-xs text-slate-400">
                <li className="flex items-center gap-2">
                  <Truck className="w-4 h-4 text-sky-400 shrink-0" />
                  <span>Livraison sur les 24 gouvernorats</span>
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-sky-400 shrink-0" />
                  <span>Paiement à la livraison en Dinars (TND)</span>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
                Contact &amp; Showroom
              </h4>
              <ul className="space-y-2.5 text-xs text-slate-400">
                <li className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-sky-400 shrink-0" />
                  <span>Zone Industrielle Charguia, Tunis, Tunisie</span>
                </li>
                <li className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-sky-400 shrink-0" />
                  <a
                    href={`tel:${AVERO_WHATSAPP_TEL}`}
                    data-testid="footer-phone-link"
                    className="hover:text-white font-semibold tabular-nums transition-colors"
                  >
                    {AVERO_WHATSAPP_DISPLAY}
                  </a>
                </li>
                <li className="flex items-center gap-2">
                  <MessageCircle className="w-4 h-4 text-[#25D366] shrink-0" />
                  <a
                    href={AVERO_WHATSAPP_BASE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="footer-whatsapp-link"
                    className="text-emerald-400 hover:text-emerald-300 font-bold tabular-nums transition-colors"
                  >
                    WhatsApp : {AVERO_WHATSAPP_DISPLAY}
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
            <p>© {new Date().getFullYear()} AVERO — Brico &amp; Outillage Tunisie — Tous droits réservés.</p>
            <div className="flex items-center gap-4">
              <p>Prix affichés en Dinar Tunisien (TND) TTC.</p>
              <button
                type="button"
                data-testid="footer-admin-login-btn"
                onClick={onSecretAdminTrigger}
                className="inline-flex items-center gap-1.5 text-slate-400 hover:text-white font-semibold transition-colors cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Espace Administration</span>
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* =====================================================================
          FLOATING WHATSAPP BUTTON (FIXED BOTTOM-RIGHT WITH HOVER TOOLTIP)
         ===================================================================== */}
      <a
        href={AVERO_WHATSAPP_FLOATING_URL}
        target="_blank"
        rel="noopener noreferrer"
        data-testid="floating-whatsapp-btn"
        aria-label="Contactez-nous sur WhatsApp"
        className="group fixed bottom-5 right-5 z-40 flex items-center gap-2.5"
      >
        <span
          role="tooltip"
          className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 translate-x-2 group-hover:translate-x-0 transition-all duration-200 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold shadow-lg whitespace-nowrap border border-slate-700"
        >
          Contactez-nous sur WhatsApp
        </span>
        <span className="w-14 h-14 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-white shadow-xl flex items-center justify-center transition-transform duration-200 group-hover:scale-105 ring-4 ring-[#25D366]/20">
          <svg
            viewBox="0 0 32 32"
            className="w-7 h-7 fill-current"
            aria-hidden="true"
          >
            <path d="M16.004 3.2c-7.068 0-12.8 5.732-12.8 12.8 0 2.256.588 4.46 1.708 6.404L3.1 28.8l6.564-1.72c1.884 1.028 4.008 1.572 6.18 1.572h.008c7.064 0 12.796-5.732 12.796-12.8 0-3.42-1.332-6.636-3.748-9.052C22.48 4.384 19.424 3.2 16.004 3.2zm0 23.32h-.004c-1.912 0-3.788-.516-5.424-1.488l-.388-.232-3.896 1.02 1.04-3.796-.252-.404c-1.068-1.696-1.632-3.66-1.632-5.68 0-5.808 4.724-10.532 10.536-10.532 2.812 0 5.456 1.096 7.444 3.088 1.988 1.992 3.084 4.636 3.084 7.448 0 5.812-4.724 10.576-10.508 10.576zm5.776-7.884c-.316-.16-1.872-.924-2.16-1.028-.288-.104-.5-.16-.712.16-.212.316-.816 1.028-1 1.24-.184.212-.368.236-.684.08-.316-.16-1.336-.492-2.544-1.568-.94-.84-1.576-1.876-1.76-2.192-.184-.316-.02-.488.14-.644.144-.14.316-.368.472-.552.16-.184.212-.316.316-.528.104-.212.052-.396-.028-.552-.08-.16-.712-1.716-.976-2.348-.256-.616-.516-.532-.712-.544-.184-.008-.396-.008-.608-.008s-.552.08-.84.396c-.288.316-1.104 1.08-1.104 2.632s1.132 3.056 1.288 3.268c.16.212 2.228 3.4 5.396 4.768.752.324 1.34.52 1.796.664.756.24 1.444.208 1.988.124.608-.092 1.872-.764 2.136-1.504.264-.736.264-1.368.184-1.504-.08-.132-.288-.212-.604-.368z" />
          </svg>
        </span>
      </a>
    </div>
  );
};
