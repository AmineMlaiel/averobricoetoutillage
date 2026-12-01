import React, { useState } from 'react';
import {
  X,
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  ArrowRight,
  Wrench,
  User,
  Phone,
  MapPin,
  MessageCircle,
} from 'lucide-react';
import {
  type Product,
  type CartItem,
  type OrderFormInput,
  type CustomerOrder,
  TUNISIAN_GOVERNORATES,
  formatTND,
  calculateCartTotals,
  validateOrderInput,
  buildWhatsAppOrderUrl,
} from '../utils/catalogLogic';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  products: Product[];
  onUpdateQuantity: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  onPlaceOrder: (orderInput: OrderFormInput) => CustomerOrder;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cart,
  products,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onPlaceOrder,
}) => {
  const [confirmedOrder, setConfirmedOrder] = useState<CustomerOrder | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerGovernorate, setCustomerGovernorate] = useState('Tunis');
  const [customerAddress, setCustomerAddress] = useState('');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  if (!isOpen) return null;

  const { detailedItems, totalCount, subtotal, totalSavings } = calculateCartTotals(
    cart,
    products
  );

  const whatsappOrderUrl = buildWhatsAppOrderUrl(cart, products, {
    customerName,
    customerPhone,
    customerGovernorate,
    customerAddress,
  });

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateOrderInput({
      customerName,
      customerPhone,
      customerGovernorate,
      customerAddress,
    });

    if (!validation.valid) {
      setFormErrors(validation.errors);
      return;
    }

    setFormErrors({});
    const newOrder = onPlaceOrder({
      customerName,
      customerPhone,
      customerGovernorate,
      customerAddress,
    });
    setConfirmedOrder(newOrder);
    setCustomerName('');
    setCustomerPhone('');
    setCustomerAddress('');
  };

  const handleResetAndClose = () => {
    setConfirmedOrder(null);
    setFormErrors({});
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-xs transition-opacity"
      role="dialog"
      aria-modal="true"
      aria-label="Panier d'achat AVERO"
    >
      <div className="fixed inset-0" onClick={handleResetAndClose} />

      <div className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between overflow-hidden">
        {/* Drawer Header */}
        <div className="px-5 py-4 bg-[#0c4a6e] text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5" />
            <div>
              <h2 className="text-base font-bold leading-none">Mon Panier AVERO</h2>
              <p className="text-xs text-sky-200 mt-1">
                Brico &amp; Outillage · {totalCount} article{totalCount > 1 ? 's' : ''}{' '}
                sélectionné{totalCount > 1 ? 's' : ''}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleResetAndClose}
            aria-label="Fermer le panier"
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {confirmedOrder ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-6 px-3">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mb-4">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-extrabold font-mono mb-2">
                Réf : {confirmedOrder.orderNumber}
              </span>
              <h3 className="text-lg font-extrabold text-slate-900 mb-2">
                Commande enregistrée avec succès !
              </h3>
              <p className="text-xs text-slate-600 mb-4 leading-relaxed">
                Merci <strong>{confirmedOrder.customerName}</strong> pour votre commande chez{' '}
                <strong>AVERO Brico &amp; Outillage</strong>. Notre service commercial vous
                contactera au <strong>{confirmedOrder.customerPhone}</strong> pour la livraison à{' '}
                <strong>
                  {confirmedOrder.customerAddress}, {confirmedOrder.customerGovernorate}
                </strong>
                .
              </p>
              <div className="w-full p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-left mb-5 space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-500">Articles commandés :</span>
                  <span className="font-bold text-slate-900">
                    {confirmedOrder.totalCount} article{confirmedOrder.totalCount > 1 ? 's' : ''}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Montant Total TTC :</span>
                  <span className="font-extrabold text-[#dc2626] tabular-nums">
                    {formatTND(confirmedOrder.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Mode de règlement :</span>
                  <span className="font-semibold text-emerald-700">Paiement à la livraison</span>
                </div>
              </div>
              <button
                type="button"
                onClick={handleResetAndClose}
                className="px-5 py-2.5 bg-[#0c4a6e] hover:bg-[#08334e] text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
              >
                Continuer mes achats
              </button>
            </div>
          ) : detailedItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <p className="text-base font-bold text-slate-800 mb-1">Votre panier est vide</p>
              <p className="text-xs text-slate-500 max-w-xs mb-5">
                Parcourez notre sélection de plomberie, sanitaire et outillage professionnel
                AVERO, EMTOP, TOTAL, WADFOW et JORTAN pour ajouter des articles.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-[#0c4a6e] text-white text-xs font-bold rounded-lg hover:bg-[#08334e] transition-colors cursor-pointer"
              >
                Découvrir les produits
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {detailedItems.map(({ product, quantity, lineTotal }) => (
                <div
                  key={product.id}
                  className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 bg-slate-50/60"
                >
                  <div className="w-14 h-14 rounded bg-white border border-slate-200 flex items-center justify-center p-1 shrink-0">
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <Wrench className="w-5 h-5 text-slate-400" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[10px] font-bold uppercase text-[#0c4a6e]">
                        {product.brand} · {product.sku}
                      </span>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(product.id)}
                        aria-label={`Supprimer ${product.name} du panier`}
                        className="text-slate-400 hover:text-red-600 p-1 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <h4 className="text-xs font-semibold text-slate-900 truncate mb-1.5">
                      {product.name}
                    </h4>

                    <div className="flex items-center justify-between">
                      <div className="inline-flex items-center border border-slate-300 rounded bg-white">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(product.id, -1)}
                          aria-label={`Diminuer la quantité de ${product.name}`}
                          className="p-1 text-slate-600 hover:bg-slate-100 cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2.5 text-xs font-bold tabular-nums text-slate-900">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(product.id, 1)}
                          aria-label={`Augmenter la quantité de ${product.name}`}
                          className="p-1 text-slate-600 hover:bg-slate-100 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="text-xs font-extrabold text-[#dc2626] tabular-nums">
                        {formatTND(lineTotal)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Drawer Footer: Quick Order Checkout Form (Nom, Téléphone, Gouvernorat, Adresse) */}
        {!confirmedOrder && detailedItems.length > 0 && (
          <form
            onSubmit={handleCheckout}
            className="p-4 sm:p-5 bg-slate-50 border-t border-slate-200 space-y-2.5 shrink-0"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#0c4a6e]">
                Commande Rapide (Paiement à la livraison)
              </span>
              {totalSavings > 0 && (
                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded tabular-nums">
                  Économie : -{formatTND(totalSavings)}
                </span>
              )}
            </div>

            {/* Nom & Prénom */}
            <div>
              <label
                htmlFor="cart-customer-name"
                className="block text-[11px] font-bold text-slate-700 mb-0.5"
              >
                Nom &amp; Prénom *
              </label>
              <div className="relative">
                <User className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  id="cart-customer-name"
                  type="text"
                  placeholder="Ex: Mohamed Ben Ali"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded focus:outline-none focus:border-[#0c4a6e]"
                />
              </div>
              {formErrors.customerName && (
                <p className="text-[10px] text-red-600 mt-0.5">{formErrors.customerName}</p>
              )}
            </div>

            {/* Téléphone & Gouvernorat */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label
                  htmlFor="cart-phone"
                  className="block text-[11px] font-bold text-slate-700 mb-0.5"
                >
                  Téléphone *
                </label>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="cart-phone"
                    type="tel"
                    placeholder="Ex: 22 123 456"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded focus:outline-none focus:border-[#0c4a6e]"
                  />
                </div>
                {formErrors.customerPhone && (
                  <p className="text-[10px] text-red-600 mt-0.5">{formErrors.customerPhone}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="cart-city"
                  className="block text-[11px] font-bold text-slate-700 mb-0.5"
                >
                  Gouvernorat *
                </label>
                <select
                  id="cart-city"
                  value={customerGovernorate}
                  onChange={(e) => setCustomerGovernorate(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded focus:outline-none focus:border-[#0c4a6e]"
                >
                  {TUNISIAN_GOVERNORATES.map((gov) => (
                    <option key={gov} value={gov}>
                      {gov}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Adresse complète */}
            <div>
              <label
                htmlFor="cart-address"
                className="block text-[11px] font-bold text-slate-700 mb-0.5"
              >
                Adresse de livraison *
              </label>
              <div className="relative">
                <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  id="cart-address"
                  type="text"
                  placeholder="Rue, Quartier, Ville, Code postal..."
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded focus:outline-none focus:border-[#0c4a6e]"
                />
              </div>
              {formErrors.customerAddress && (
                <p className="text-[10px] text-red-600 mt-0.5">{formErrors.customerAddress}</p>
              )}
            </div>

            {/* Total Row */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-200">
              <div>
                <span className="text-[11px] font-semibold text-slate-500 block">
                  Total TTC à payer à la livraison
                </span>
                <span className="text-lg font-black text-[#dc2626] tabular-nums">
                  {formatTND(subtotal)}
                </span>
              </div>
              <button
                type="button"
                onClick={onClearCart}
                className="text-[11px] text-slate-500 hover:text-red-600 underline cursor-pointer"
              >
                Vider le panier
              </button>
            </div>

            <div className="space-y-2 pt-1">
              <button
                type="submit"
                data-testid="cart-submit-order"
                className="w-full py-2.5 px-4 bg-[#0c4a6e] hover:bg-[#08334e] text-white text-xs font-extrabold uppercase tracking-wider rounded-lg flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer"
              >
                <span>Confirmer la commande</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href={whatsappOrderUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="cart-whatsapp-order-btn"
                className="w-full py-2.5 px-4 bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs font-extrabold uppercase tracking-wider rounded-lg flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 fill-white/20" />
                <span>Commander via WhatsApp</span>
              </a>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
