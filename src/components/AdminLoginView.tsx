import React, { useState } from 'react';
import {
  Lock,
  User,
  Eye,
  EyeOff,
  ShieldCheck,
  ArrowLeft,
  AlertCircle,
  KeyRound,
  ChevronDown,
} from 'lucide-react';
import {
  type AdminAccount,
  type AdminSession,
  DEFAULT_ADMIN_ACCOUNTS,
  authenticateAdminAccount,
} from '../utils/catalogLogic';
import { AVERO_LOGO_URL } from '../utils/productArtwork';

interface AdminLoginViewProps {
  accounts?: AdminAccount[];
  onLoginSuccess: (session: AdminSession) => void;
  onReturnToStorefront: () => void;
}

export const AdminLoginView: React.FC<AdminLoginViewProps> = ({
  accounts = DEFAULT_ADMIN_ACCOUNTS,
  onLoginSuccess,
  onReturnToStorefront,
}) => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showHandoverAccounts, setShowHandoverAccounts] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const session = authenticateAdminAccount(identifier, password, accounts);
    if (!session) {
      setErrorMsg(
        'Identifiant ou mot de passe incorrect. Veuillez vérifier vos accès Propriétaire ou Employé.'
      );
      return;
    }

    onLoginSuccess(session);
  };

  const handleQuickFill = (acc: AdminAccount) => {
    setIdentifier(acc.email);
    setPassword(acc.password);
    setErrorMsg(null);
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center items-center px-4 py-10 relative overflow-hidden">
      {/* Subtle Industrial Background Accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -left-28 w-96 h-96 rounded-full bg-[#0c4a6e]/30 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -right-28 w-96 h-96 rounded-full bg-orange-500/15 blur-3xl"
      />

      <div className="relative z-10 w-full max-w-md">
        {/* Back to storefront button */}
        <div className="mb-4">
          <button
            type="button"
            onClick={onReturnToStorefront}
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Retourner à la boutique AVERO</span>
          </button>
        </div>

        {/* Main Login Card */}
        <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
          {/* Card Header */}
          <div className="bg-[#0c4a6e] text-white px-6 py-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img
                src={AVERO_LOGO_URL}
                alt="AVERO Brico & Outillage"
                className="h-11 w-11 rounded-lg bg-white p-1 object-contain shrink-0"
              />
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-lg font-black tracking-wider">AVERO</span>
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-orange-500 text-white">
                    PRO
                  </span>
                </div>
                <p className="text-xs text-sky-200 font-medium">
                  Portail d'Administration &amp; Gestion des Commandes
                </p>
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-sky-200" />
            </div>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
              <h1 className="text-base font-extrabold text-slate-900">
                Connexion Sécurisée (Propriétaire &amp; Employés)
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Accès restreint à l'équipe AVERO Brico &amp; Outillage.
              </p>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="admin-login-id"
                className="block text-xs font-bold text-slate-700 mb-1.5"
              >
                Email ou Nom d'utilisateur *
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-login-id"
                  type="text"
                  autoComplete="username"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Ex: admin@avero.tn ou admin"
                  className="w-full pl-9 pr-3 py-2.5 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:bg-white focus:border-[#0c4a6e]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-login-password"
                className="block text-xs font-bold text-slate-700 mb-1.5"
              >
                Mot de passe *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-10 py-2.5 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:bg-white focus:border-[#0c4a6e]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'
                  }
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              data-testid="admin-login-submit"
              className="w-full py-2.5 px-4 rounded-lg bg-[#0c4a6e] hover:bg-[#08334e] text-white text-xs font-extrabold uppercase tracking-wider transition-colors shadow-sm cursor-pointer"
            >
              Se connecter au Dashboard
            </button>
          </form>

          {/* Handover Accounts Helper (Owner + Staff accounts) */}
          <div className="bg-slate-50 border-t border-slate-200 px-6 py-4">
            <button
              type="button"
              onClick={() => setShowHandoverAccounts((prev) => !prev)}
              className="w-full flex items-center justify-between text-left text-xs font-bold text-slate-700 hover:text-[#0c4a6e] cursor-pointer"
            >
              <span className="flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-[#0c4a6e]" />
                <span>Comptes configurés (Admin, Magazin, Expéditeur)</span>
              </span>
              <ChevronDown
                className={`w-4 h-4 text-slate-400 transition-transform ${
                  showHandoverAccounts ? 'rotate-180' : ''
                }`}
              />
            </button>

            {showHandoverAccounts && (
              <div className="mt-3 space-y-2">
                {accounts.map((acc) => (
                  <div
                    key={acc.id}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-white border border-slate-200 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-slate-900 truncate">
                          {acc.displayName}
                        </span>
                        <span
                          className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded shrink-0 ${
                            acc.role === 'owner'
                              ? 'bg-amber-100 text-amber-800'
                              : acc.role === 'expediteur'
                                ? 'bg-indigo-100 text-indigo-800'
                                : 'bg-sky-100 text-[#0c4a6e]'
                          }`}
                        >
                          {acc.roleLabel}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono truncate">
                        {acc.email} · MDP : <strong>{acc.password}</strong>
                      </div>
                    </div>

                    <button
                      type="button"
                      data-testid={`quick-fill-${acc.username}`}
                      onClick={() => handleQuickFill(acc)}
                      className="px-2.5 py-1 rounded bg-slate-100 hover:bg-[#0c4a6e] hover:text-white text-slate-700 text-[11px] font-bold shrink-0 transition-colors cursor-pointer"
                    >
                      Utiliser
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
