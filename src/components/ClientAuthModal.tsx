import React, { useState, useEffect } from 'react';
import {
  X,
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Package,
  LogOut,
  UserPlus,
  LogIn,
  ShieldCheck,
  Clock,
  MapPin,
} from 'lucide-react';
import {
  type AdminAccount,
  type AdminSession,
  type ClientAccount,
  type ClientSession,
  type CustomerOrder,
  type OrderStatus,
  authenticateAdminAccount,
  authenticateClientAccount,
  validateClientRegistration,
  createClientAccountAndSession,
  filterClientOrders,
  formatTND,
} from '../utils/catalogLogic';
import { AVERO_LOGO_URL } from '../utils/productArtwork';

export type ClientModalMode = 'login' | 'register' | 'account' | 'orders';

interface ClientAuthModalProps {
  isOpen: boolean;
  initialMode: ClientModalMode;
  onClose: () => void;
  clientSession: ClientSession | null;
  clientAccounts: ClientAccount[];
  staffAccounts?: AdminAccount[];
  orders: CustomerOrder[];
  onLoginSuccess: (session: ClientSession) => void;
  onStaffLoginSuccess?: (session: AdminSession) => void;
  onOpenAdminLogin?: () => void;
  onRegisterSuccess: (account: ClientAccount, session: ClientSession) => void;
  onLogout: () => void;
}

const ORDER_STATUS_BADGES: Record<
  OrderStatus,
  { label: string; bg: string; text: string }
> = {
  en_attente: {
    label: 'En attente',
    bg: 'bg-amber-100',
    text: 'text-amber-800',
  },
  confirmee: {
    label: 'Confirmée',
    bg: 'bg-sky-100',
    text: 'text-[#0c4a6e]',
  },
  expediee: {
    label: 'Expédiée',
    bg: 'bg-indigo-100',
    text: 'text-indigo-800',
  },
  livree: {
    label: 'Livrée',
    bg: 'bg-emerald-100',
    text: 'text-emerald-800',
  },
  annulee: {
    label: 'Annulée',
    bg: 'bg-red-100',
    text: 'text-red-700',
  },
};

export const ClientAuthModal: React.FC<ClientAuthModalProps> = ({
  isOpen,
  initialMode,
  onClose,
  clientSession,
  clientAccounts,
  staffAccounts = [],
  orders,
  onLoginSuccess,
  onStaffLoginSuccess,
  onOpenAdminLogin,
  onRegisterSuccess,
  onLogout,
}) => {
  const [activeTab, setActiveTab] = useState<'connexion' | 'inscription'>(
    initialMode === 'register' ? 'inscription' : 'connexion'
  );
  const [accountTab, setAccountTab] = useState<'account' | 'orders'>(
    initialMode === 'orders' ? 'orders' : 'account'
  );

  // Login form state
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Register form state
  const [regFullName, setRegFullName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [regErrors, setRegErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen) {
      if (initialMode === 'register') {
        setActiveTab('inscription');
      } else if (initialMode === 'login') {
        setActiveTab('connexion');
      } else if (initialMode === 'orders') {
        setAccountTab('orders');
      } else if (initialMode === 'account') {
        setAccountTab('account');
      }
      setLoginError(null);
      setRegErrors({});
    }
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    const session = authenticateClientAccount(
      loginIdentifier,
      loginPassword,
      clientAccounts
    );
    if (session) {
      onLoginSuccess(session);
      setLoginIdentifier('');
      setLoginPassword('');
      onClose();
      return;
    }

    if (onStaffLoginSuccess && staffAccounts.length > 0) {
      const staffSession = authenticateAdminAccount(
        loginIdentifier,
        loginPassword,
        staffAccounts
      );
      if (staffSession) {
        onStaffLoginSuccess(staffSession);
        setLoginIdentifier('');
        setLoginPassword('');
        onClose();
        return;
      }
    }

    setLoginError(
      'Email/Téléphone ou mot de passe incorrect. Veuillez vérifier vos identifiants ou créer un compte.'
    );
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateClientRegistration(
      {
        fullName: regFullName,
        phone: regPhone,
        email: regEmail,
        password: regPassword,
      },
      clientAccounts
    );

    if (!validation.valid) {
      setRegErrors(validation.errors);
      return;
    }

    setRegErrors({});
    const { account, session } = createClientAccountAndSession({
      fullName: regFullName,
      phone: regPhone,
      email: regEmail,
      password: regPassword,
    });

    onRegisterSuccess(account, session);
    setRegFullName('');
    setRegPhone('');
    setRegEmail('');
    setRegPassword('');
    onClose();
  };

  const clientOrders = filterClientOrders(orders, clientSession);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={
        clientSession
          ? 'Espace Client AVERO'
          : 'Connexion ou Création de compte Client AVERO'
      }
    >
      <div className="fixed inset-0" onClick={onClose} />

      <div className="relative z-10 w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="bg-[#0c4a6e] text-white px-6 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <img
              src={AVERO_LOGO_URL}
              alt="AVERO Brico & Outillage"
              className="h-10 w-10 rounded-lg bg-white p-1 object-contain shrink-0"
            />
            <div>
              <h2 className="text-sm sm:text-base font-extrabold tracking-wide leading-tight">
                {clientSession ? 'Mon Espace Client AVERO' : 'Espace Client AVERO'}
              </h2>
              <p className="text-[11px] text-sky-200 font-medium mt-0.5">
                {clientSession
                  ? `Bienvenue, ${clientSession.fullName}`
                  : 'Connectez-vous ou créez votre compte en quelques secondes'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la fenêtre"
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* ===================================================================
            CASE 1: CLIENT IS SIGNED IN -> "Mon compte" / "Mes commandes"
           =================================================================== */}
        {clientSession ? (
          <div className="flex flex-col flex-1 overflow-hidden">
            {/* Sub-navigation Tabs */}
            <div
              role="tablist"
              aria-label="Navigation espace client"
              className="grid grid-cols-2 border-b border-slate-200 bg-slate-50 shrink-0"
            >
              <button
                type="button"
                role="tab"
                aria-selected={accountTab === 'account'}
                onClick={() => setAccountTab('account')}
                className={`py-3 px-4 text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 border-b-2 transition-colors cursor-pointer ${
                  accountTab === 'account'
                    ? 'border-[#0c4a6e] text-[#0c4a6e] bg-white'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <User className="w-3.5 h-3.5" />
                <span>Mon compte</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={accountTab === 'orders'}
                onClick={() => setAccountTab('orders')}
                className={`py-3 px-4 text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 border-b-2 transition-colors cursor-pointer ${
                  accountTab === 'orders'
                    ? 'border-[#0c4a6e] text-[#0c4a6e] bg-white'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Package className="w-3.5 h-3.5" />
                <span>Mes commandes ({clientOrders.length})</span>
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              {accountTab === 'account' ? (
                <>
                  <div className="flex items-center gap-3.5 p-4 rounded-xl bg-sky-50/70 border border-sky-100">
                    <div className="w-12 h-12 rounded-full bg-[#0c4a6e] text-white font-black text-base flex items-center justify-center shrink-0">
                      {clientSession.fullName
                        .split(' ')
                        .map((part) => part[0])
                        .join('')
                        .slice(0, 2)
                        .toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h3 className="text-sm font-extrabold text-slate-900 truncate">
                          {clientSession.fullName}
                        </h3>
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                          <CheckCircle2 className="w-3 h-3" />
                          Vérifié
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        Client AVERO Brico &amp; Outillage
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2.5 text-xs">
                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between">
                      <span className="text-slate-500 font-semibold flex items-center gap-2">
                        <User className="w-3.5 h-3.5 text-[#0c4a6e]" />
                        Nom complet
                      </span>
                      <span className="font-bold text-slate-900">
                        {clientSession.fullName}
                      </span>
                    </div>

                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between">
                      <span className="text-slate-500 font-semibold flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5 text-[#0c4a6e]" />
                        Téléphone
                      </span>
                      <span className="font-bold text-slate-900 font-mono">
                        {clientSession.phone}
                      </span>
                    </div>

                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between">
                      <span className="text-slate-500 font-semibold flex items-center gap-2">
                        <Mail className="w-3.5 h-3.5 text-[#0c4a6e]" />
                        Adresse Email
                      </span>
                      <span className="font-bold text-slate-900">
                        {clientSession.email}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setAccountTab('orders')}
                      className="flex-1 py-2.5 px-4 rounded-lg bg-[#0c4a6e] hover:bg-[#08334e] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <Package className="w-4 h-4" />
                      <span>Voir mes commandes ({clientOrders.length})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onLogout();
                        onClose();
                      }}
                      className="py-2.5 px-4 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Déconnexion</span>
                    </button>
                  </div>
                </>
              ) : (
                <div className="space-y-3">
                  {clientOrders.length === 0 ? (
                    <div className="text-center py-8 px-4 rounded-xl bg-slate-50 border border-dashed border-slate-200">
                      <Package className="w-9 h-9 text-slate-400 mx-auto mb-2" />
                      <p className="text-xs font-bold text-slate-800">
                        Aucune commande enregistrée pour le moment
                      </p>
                      <p className="text-[11px] text-slate-500 mt-1">
                        Ajoutez des articles à votre panier pour passer votre première commande.
                      </p>
                    </div>
                  ) : (
                    clientOrders.map((ord) => {
                      const badge =
                        ORDER_STATUS_BADGES[ord.status] ??
                        ORDER_STATUS_BADGES.en_attente;
                      return (
                        <div
                          key={ord.id}
                          className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5"
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <span className="text-xs font-extrabold font-mono text-[#0c4a6e]">
                                {ord.orderNumber}
                              </span>
                              <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-0.5">
                                <Clock className="w-3 h-3" />
                                <span>
                                  {new Date(ord.createdAt).toLocaleDateString(
                                    'fr-TN'
                                  )}
                                </span>
                                <span>·</span>
                                <MapPin className="w-3 h-3" />
                                <span>{ord.customerGovernorate}</span>
                              </div>
                            </div>
                            <span
                              className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${badge.bg} ${badge.text}`}
                            >
                              {badge.label}
                            </span>
                          </div>

                          <div className="border-t border-slate-200/80 pt-2 space-y-1">
                            {ord.items.map((item, idx) => (
                              <div
                                key={`${ord.id}-${idx}`}
                                className="flex items-center justify-between text-[11px] text-slate-700"
                              >
                                <span className="truncate pr-2">
                                  {item.quantity}× {item.name}
                                </span>
                                <span className="font-mono font-semibold shrink-0">
                                  {formatTND(item.lineTotal)}
                                </span>
                              </div>
                            ))}
                          </div>

                          <div className="border-t border-slate-200 pt-2 flex items-center justify-between text-xs">
                            <span className="font-bold text-slate-600">
                              Total ({ord.totalCount} art.)
                            </span>
                            <span className="font-extrabold font-mono text-[#0c4a6e]">
                              {formatTND(ord.subtotal)}
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          </div>
        ) : (
          /* ===================================================================
              CASE 2: CLIENT IS NOT SIGNED IN -> TWO TABS: "Connexion" & "Créer un compte"
             =================================================================== */
          <div className="flex flex-col flex-1 overflow-hidden">
            {/* Two Tabs: "Connexion" and "Créer un compte" */}
            <div
              role="tablist"
              aria-label="Authentification client"
              className="grid grid-cols-2 border-b border-slate-200 bg-slate-50 shrink-0"
            >
              <button
                type="button"
                role="tab"
                data-testid="tab-client-connexion"
                aria-selected={activeTab === 'connexion'}
                onClick={() => {
                  setActiveTab('connexion');
                  setLoginError(null);
                }}
                className={`py-3.5 px-4 text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 border-b-2 transition-colors cursor-pointer ${
                  activeTab === 'connexion'
                    ? 'border-[#0c4a6e] text-[#0c4a6e] bg-white'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Connexion</span>
              </button>

              <button
                type="button"
                role="tab"
                data-testid="tab-client-register"
                aria-selected={activeTab === 'inscription'}
                onClick={() => {
                  setActiveTab('inscription');
                  setRegErrors({});
                }}
                className={`py-3.5 px-4 text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 border-b-2 transition-colors cursor-pointer ${
                  activeTab === 'inscription'
                    ? 'border-[#0c4a6e] text-[#0c4a6e] bg-white'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Créer un compte</span>
              </button>
            </div>

            <div className="p-6 overflow-y-auto">
              {activeTab === 'connexion' ? (
                <form
                  onSubmit={handleLoginSubmit}
                  className="space-y-4"
                  data-testid="client-login-form"
                >
                  {loginError && (
                    <div
                      role="alert"
                      className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-start gap-2"
                    >
                      <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                      <span>{loginError}</span>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="client-login-identifier"
                      className="block text-xs font-bold text-slate-700 mb-1.5"
                    >
                      Email ou Téléphone *
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        id="client-login-identifier"
                        type="text"
                        autoComplete="username"
                        value={loginIdentifier}
                        onChange={(e) => setLoginIdentifier(e.target.value)}
                        placeholder="Ex: amine@avero.tn ou 22 458 910"
                        className="w-full pl-9 pr-3 py-2.5 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:bg-white focus:border-[#0c4a6e]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="client-login-password"
                      className="block text-xs font-bold text-slate-700 mb-1.5"
                    >
                      Mot de passe *
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        id="client-login-password"
                        type={showLoginPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-9 pr-10 py-2.5 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:bg-white focus:border-[#0c4a6e]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPassword((prev) => !prev)}
                        aria-label={
                          showLoginPassword
                            ? 'Masquer le mot de passe'
                            : 'Afficher le mot de passe'
                        }
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                      >
                        {showLoginPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    data-testid="client-login-submit"
                    className="w-full py-2.5 px-4 rounded-lg bg-[#0c4a6e] hover:bg-[#08334e] text-white text-xs font-extrabold uppercase tracking-wider transition-colors shadow-xs cursor-pointer"
                  >
                    Se connecter
                  </button>

                  <div className="pt-2 border-t border-slate-100 text-center">
                    <p className="text-xs text-slate-500">
                      Nouveau chez AVERO ?{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab('inscription');
                          setLoginError(null);
                        }}
                        className="font-extrabold text-[#0c4a6e] hover:underline cursor-pointer"
                      >
                        Créer un compte
                      </button>
                    </p>
                  </div>
                </form>
              ) : (
                <form
                  onSubmit={handleRegisterSubmit}
                  className="space-y-3.5"
                  data-testid="client-register-form"
                >
                  <div>
                    <label
                      htmlFor="client-reg-fullname"
                      className="block text-xs font-bold text-slate-700 mb-1"
                    >
                      Nom complet *
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        id="client-reg-fullname"
                        type="text"
                        autoComplete="name"
                        value={regFullName}
                        onChange={(e) => setRegFullName(e.target.value)}
                        placeholder="Ex: Mohamed Amine Ben Salah"
                        className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:bg-white focus:border-[#0c4a6e]"
                      />
                    </div>
                    {regErrors.fullName && (
                      <p className="text-[11px] text-red-600 font-semibold mt-1">
                        {regErrors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="client-reg-phone"
                      className="block text-xs font-bold text-slate-700 mb-1"
                    >
                      Téléphone *
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        id="client-reg-phone"
                        type="tel"
                        autoComplete="tel"
                        value={regPhone}
                        onChange={(e) => setRegPhone(e.target.value)}
                        placeholder="Ex: 22 458 910"
                        className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:bg-white focus:border-[#0c4a6e]"
                      />
                    </div>
                    {regErrors.phone && (
                      <p className="text-[11px] text-red-600 font-semibold mt-1">
                        {regErrors.phone}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="client-reg-email"
                      className="block text-xs font-bold text-slate-700 mb-1"
                    >
                      Email *
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        id="client-reg-email"
                        type="email"
                        autoComplete="email"
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        placeholder="Ex: client@exemple.tn"
                        className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:bg-white focus:border-[#0c4a6e]"
                      />
                    </div>
                    {regErrors.email && (
                      <p className="text-[11px] text-red-600 font-semibold mt-1">
                        {regErrors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="client-reg-password"
                      className="block text-xs font-bold text-slate-700 mb-1"
                    >
                      Mot de passe *
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        id="client-reg-password"
                        type={showRegPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="Min. 6 caractères"
                        className="w-full pl-9 pr-10 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:bg-white focus:border-[#0c4a6e]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegPassword((prev) => !prev)}
                        aria-label={
                          showRegPassword
                            ? 'Masquer le mot de passe'
                            : 'Afficher le mot de passe'
                        }
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                      >
                        {showRegPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                    {regErrors.password && (
                      <p className="text-[11px] text-red-600 font-semibold mt-1">
                        {regErrors.password}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    data-testid="client-register-submit"
                    className="w-full py-2.5 px-4 rounded-lg bg-[#ea580c] hover:bg-[#c2410c] text-white text-xs font-extrabold uppercase tracking-wider transition-colors shadow-xs cursor-pointer"
                  >
                    Créer mon compte
                  </button>

                  <div className="pt-2 border-t border-slate-100 text-center">
                    <p className="text-xs text-slate-500">
                      Vous avez déjà un compte ?{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab('connexion');
                          setRegErrors({});
                        }}
                        className="font-extrabold text-[#0c4a6e] hover:underline cursor-pointer"
                      >
                        Se connecter
                      </button>
                    </p>
                  </div>
                </form>
              )}
            </div>

            {/* Footer assurance + direct link to protected Admin Login Page */}
            <div className="bg-slate-50 border-t border-slate-200 px-6 py-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 shrink-0">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#0c4a6e]" />
                <span>Garantie AVERO Tunisie</span>
              </span>
              {onOpenAdminLogin && (
                <button
                  type="button"
                  data-testid="modal-open-admin-login"
                  onClick={() => {
                    onClose();
                    onOpenAdminLogin();
                  }}
                  className="inline-flex items-center gap-1 font-bold text-slate-600 hover:text-[#0c4a6e] transition-colors cursor-pointer"
                >
                  <Lock className="w-3 h-3" />
                  <span>Connexion Administration</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
