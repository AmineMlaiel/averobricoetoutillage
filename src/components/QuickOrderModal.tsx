import React, { useState, useEffect } from 'react';
import {
  X,
  Truck,
  ShieldCheck,
  Plus,
  Minus,
  User,
  Phone,
  MapPin,
  CheckCircle2,
  Package,
  Wrench,
  Banknote,
} from 'lucide-react';
import {
  type Product,
  type ClientSession,
  type CustomerOrder,
  type OrderFormInput,
  TUNISIAN_GOVERNORATES,
  formatTND,
  validateOrderInput,
} from '../utils/catalogLogic';

interface QuickOrderModalProps {
  product: Product | null;
  clientSession: ClientSession | null;
  onClose: () => void;
  onConfirmCodOrder: (
    orderInput: OrderFormInput,
    product: Product,
    quantity: number
  ) => CustomerOrder;
}

export const QuickOrderModal: React.FC<QuickOrderModalProps> = ({
  product,
  clientSession,
  onClose,
  onConfirmCodOrder,
}) => {
  const [quantity, setQuantity] = useState(1);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerGovernorate, setCustomerGovernorate] = useState('Tunis');
  const [customerAddress, setCustomerAddress] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmedOrder, setConfirmedOrder] = useState<CustomerOrder | null>(null);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    if (product) {
      setQuantity(1);
      setCustomerName(clientSession?.fullName ?? '');
      setCustomerPhone(clientSession?.phone ?? '');
      setCustomerGovernorate('Tunis');
      setCustomerAddress('');
      setErrors({});
      setConfirmedOrder(null);
      setImgError(false);
    }
  }, [product, clientSession]);

  if (!product) return null;

  const totalTND = product.price * quantity;

  const handleDecrease = () => setQuantity((prev) => Math.max(1, prev - 1));
  const handleIncrease = () => setQuantity((prev) => Math.min(99, prev + 1));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateOrderInput({
      customerName,
      customerPhone,
      customerGovernorate,
      customerAddress,
    });

    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    const createdOrder = onConfirmCodOrder(
      {
        customerName,
        customerPhone,
        customerGovernorate,
        customerAddress,
      },
      product,
      quantity
    );
    setConfirmedOrder(createdOrder);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={`Commande rapide COD pour ${product.name}`}
      data-testid="cod-quick-order-modal"
    >
      <div className="fixed inset-0" onClick={onClose} />

      <div className="relative z-10 w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="bg-[#0c4a6e] text-white px-5 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
              <Banknote className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold leading-tight">
                {confirmedOrder
                  ? 'Commande Confirmée'
                  : 'Commande Rapide — Paiement à la livraison'}
              </h2>
              <p className="text-[11px] text-sky-200 font-medium mt-0.5">
                {confirmedOrder
                  ? 'Votre demande a été transmise à notre équipe AVERO'
                  : 'Remplissez vos coordonnées pour recevoir votre colis rapidement'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la fenêtre de commande"
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto space-y-4">
          {confirmedOrder ? (
            /* =================================================================
               ORDER CONFIRMATION SCREEN INSIDE POPUP
               ================================================================= */
            <div
              data-testid="cod-order-confirmation"
              className="text-center space-y-4 py-2"
            >
              <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  Merci {confirmedOrder.customerName} !
                </h3>
                <p className="text-xs text-slate-600 mt-1 max-w-sm mx-auto leading-relaxed">
                  Votre commande COD a bien été enregistrée. Notre service client vous appellera
                  au <strong className="text-slate-900">{confirmedOrder.customerPhone}</strong>{' '}
                  pour confirmer la livraison.
                </p>
              </div>

              {/* Order Reference Box */}
              <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200 flex flex-col items-center">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Référence de commande
                </span>
                <span
                  data-testid="cod-order-reference"
                  className="text-lg font-black font-mono text-[#0c4a6e] tracking-wide mt-0.5"
                >
                  {confirmedOrder.orderNumber}
                </span>
                <div className="flex items-center gap-2 mt-1.5 text-[11px] font-bold">
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    Paiement : COD
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                    Statut : En attente
                  </span>
                </div>
              </div>

              {/* Summary Details */}
              <div className="text-left p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5 text-xs">
                <div className="flex items-center gap-3 pb-2.5 border-b border-slate-200">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-12 h-12 rounded-lg bg-white border border-slate-200 object-contain p-1 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-slate-900 line-clamp-2">{product.name}</p>
                    <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                      Réf: {product.sku} · Qté : ×{confirmedOrder.totalCount}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-semibold">Livraison :</span>
                  <span className="font-bold text-slate-800 text-right">
                    {confirmedOrder.customerAddress}, {confirmedOrder.customerGovernorate}
                  </span>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                  <span className="font-bold text-slate-700">Total à payer à la livraison</span>
                  <span className="text-base font-black text-[#dc2626] tabular-nums">
                    {formatTND(confirmedOrder.subtotal)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                data-testid="cod-continue-shopping-btn"
                onClick={onClose}
                className="w-full py-2.5 px-4 rounded-lg bg-[#0c4a6e] hover:bg-[#08334e] text-white text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer"
              >
                Continuer mes achats
              </button>
            </div>
          ) : (
            /* =================================================================
               QUICK ORDER FORM + PRODUCT SUMMARY + GREEN COD BADGE
               ================================================================= */
            <>
              {/* 1. Product Summary with Quantity +/- and Live Total Price */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex items-center gap-3.5">
                  <div className="w-16 h-16 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0 overflow-hidden">
                    {!imgError && product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        referrerPolicy="no-referrer"
                        onError={() => setImgError(true)}
                        className="w-full h-full aspect-square object-contain p-1.5"
                      />
                    ) : (
                      <Wrench className="w-6 h-6 text-[#0c4a6e] opacity-75" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
                      <span>{product.brand}</span>
                      <span>·</span>
                      <span className="font-mono text-slate-500">{product.sku}</span>
                    </div>
                    <h3 className="text-xs sm:text-sm font-bold text-slate-900 line-clamp-2 leading-snug mt-0.5">
                      {product.name}
                    </h3>
                    <p className="text-xs font-extrabold text-[#dc2626] mt-1 tabular-nums">
                      Prix unitaire : {formatTND(product.price)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2.5 border-t border-slate-200/90 gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-700">Quantité :</span>
                    <div className="inline-flex items-center bg-white border border-slate-300 rounded-lg overflow-hidden">
                      <button
                        type="button"
                        data-testid="cod-qty-minus"
                        onClick={handleDecrease}
                        disabled={quantity <= 1}
                        aria-label="Diminuer la quantité"
                        className="w-8 h-8 flex items-center justify-center text-slate-700 hover:bg-slate-100 disabled:opacity-40 transition-colors cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span
                        data-testid="cod-qty-value"
                        className="w-9 text-center text-xs font-extrabold text-slate-900 tabular-nums"
                      >
                        {quantity}
                      </span>
                      <button
                        type="button"
                        data-testid="cod-qty-plus"
                        onClick={handleIncrease}
                        aria-label="Augmenter la quantité"
                        className="w-8 h-8 flex items-center justify-center text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[10.5px] font-semibold text-slate-500 block">
                      Total TTC
                    </span>
                    <span
                      data-testid="cod-live-total"
                      className="text-base font-black text-[#dc2626] tabular-nums"
                    >
                      {formatTND(totalTND)}
                    </span>
                  </div>
                </div>
              </div>

              {/* 2. Clear Green COD Badge */}
              <div
                data-testid="cod-green-badge"
                className="px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center gap-2.5 text-xs font-bold"
              >
                <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                  <Truck className="w-4 h-4" />
                </div>
                <span>Paiement à la livraison (COD) — Livraison partout en Tunisie</span>
              </div>

              {/* 3. Customer Checkout Form */}
              <form
                onSubmit={handleSubmit}
                className="space-y-3"
                data-testid="cod-checkout-form"
                noValidate
              >
                <div>
                  <label
                    htmlFor="cod-customer-name"
                    className="block text-xs font-bold text-slate-700 mb-1"
                  >
                    Nom et Prénom *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="cod-customer-name"
                      type="text"
                      required
                      autoComplete="name"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Ex: Mohamed Amine Ben Salah"
                      className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:bg-white focus:border-[#0c4a6e]"
                    />
                  </div>
                  {errors.customerName && (
                    <p className="text-[11px] text-red-600 font-semibold mt-1">
                      {errors.customerName}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="cod-customer-phone"
                      className="block text-xs font-bold text-slate-700 mb-1"
                    >
                      Numéro de téléphone (8 chiffres) *
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        id="cod-customer-phone"
                        type="tel"
                        inputMode="tel"
                        required
                        autoComplete="tel"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="Ex: 22 458 910"
                        className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:bg-white focus:border-[#0c4a6e] tabular-nums"
                      />
                    </div>
                    {errors.customerPhone && (
                      <p className="text-[11px] text-red-600 font-semibold mt-1">
                        {errors.customerPhone}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="cod-customer-gov"
                      className="block text-xs font-bold text-slate-700 mb-1"
                    >
                      Gouvernorat *
                    </label>
                    <select
                      id="cod-customer-gov"
                      required
                      value={customerGovernorate}
                      onChange={(e) => setCustomerGovernorate(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:bg-white focus:border-[#0c4a6e]"
                    >
                      {TUNISIAN_GOVERNORATES.map((gov) => (
                        <option key={gov} value={gov}>
                          {gov}
                        </option>
                      ))}
                    </select>
                    {errors.customerGovernorate && (
                      <p className="text-[11px] text-red-600 font-semibold mt-1">
                        {errors.customerGovernorate}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="cod-customer-address"
                    className="block text-xs font-bold text-slate-700 mb-1"
                  >
                    Adresse complète / Ville *
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      id="cod-customer-address"
                      type="text"
                      required
                      autoComplete="street-address"
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                      placeholder="Ex: 14 Avenue Habib Bourguiba, Ariana"
                      className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:bg-white focus:border-[#0c4a6e]"
                    />
                  </div>
                  {errors.customerAddress && (
                    <p className="text-[11px] text-red-600 font-semibold mt-1">
                      {errors.customerAddress}
                    </p>
                  )}
                </div>

                {/* 4. Primary Submit Button */}
                <button
                  type="submit"
                  data-testid="cod-submit-btn"
                  className="w-full py-3 px-4 rounded-xl bg-[#ea580c] hover:bg-[#c2410c] text-white text-xs sm:text-sm font-extrabold tracking-wide flex items-center justify-center gap-2 transition-colors shadow-md cursor-pointer mt-2"
                >
                  <Package className="w-4 h-4 shrink-0" />
                  <span>Confirmer la commande (COD)</span>
                </button>

                <p className="text-[11px] text-slate-400 flex items-center justify-center gap-1.5 pt-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#0c4a6e]" />
                  <span>Aucun paiement en ligne requis · Vérification avant paiement</span>
                </p>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
