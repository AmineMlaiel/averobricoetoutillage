import React, { useState } from 'react';
import { Heart, ShoppingCart, Star, Wrench, Check } from 'lucide-react';
import { type Product, formatTND, calculateDiscountPercent } from '../utils/catalogLogic';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product) => void;
  onBuyNow: (product: Product) => void;
  onQuickView?: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isWishlisted,
  onToggleWishlist,
  onAddToCart,
  onBuyNow,
  onQuickView,
}) => {
  const [imgError, setImgError] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const discountPct = calculateDiscountPercent(product.price, product.oldPrice);
  const hasDiscount = discountPct > 0 || product.oldPrice > product.price;
  const discountLabel =
    product.discountBadge && product.discountBadge !== 'En stock'
      ? product.discountBadge
      : discountPct > 0
        ? `-${discountPct}%`
        : null;

  const isOutOfStock =
    !product.inStock ||
    product.secondaryBadge?.toUpperCase().includes('RUPTURE');

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToCart(product);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article
      onClick={() => onQuickView?.(product)}
      className="group relative bg-white border border-slate-200/85 rounded-xl p-2.5 sm:p-3 flex flex-col justify-between transition-all duration-200 ease-out hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/8 hover:border-slate-300 cursor-pointer"
    >
      {/* Image Stage: Consistent 1:1 Aspect Ratio with Clear Corner Badges & Wishlist */}
      <div className="relative w-full aspect-square rounded-lg bg-slate-50/75 border border-slate-100 flex items-center justify-center overflow-hidden mb-3">
        {/* Top-Left Badges */}
        <div className="absolute top-2 left-2 z-10 flex flex-col items-start gap-1">
          {discountLabel && (
            <span className="inline-flex items-center bg-[#dc2626] text-white text-[10px] font-extrabold tracking-wide px-2 py-0.5 rounded-md shadow-2xs leading-tight tabular-nums">
              {discountLabel}
            </span>
          )}
          {(product.isNew || product.section === 'nouveautes') && (
            <span className="inline-flex items-center bg-[#0c4a6e] text-white text-[9.5px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md shadow-2xs leading-tight">
              NOUVEAU
            </span>
          )}
          {isOutOfStock && (
            <span className="inline-flex items-center bg-slate-700/90 text-white text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded-md leading-tight">
              Rupture
            </span>
          )}
        </div>

        {/* Top-Right Wishlist Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product.id);
          }}
          aria-label={
            isWishlisted
              ? `Retirer ${product.name} des favoris`
              : `Ajouter ${product.name} aux favoris`
          }
          className={`absolute top-2 right-2 z-10 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-150 cursor-pointer ${
            isWishlisted
              ? 'bg-red-50 text-red-600 ring-1 ring-red-200'
              : 'bg-white/90 text-slate-400 hover:text-red-500 hover:bg-white shadow-2xs ring-1 ring-slate-200/70'
          }`}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>

        {/* Product Photo */}
        {!imgError && product.image ? (
          <img
            src={product.image}
            alt={product.name}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full aspect-square object-contain p-3 transition-transform duration-200 ease-out group-hover:scale-105 select-none"
          />
        ) : (
          <div className="w-full h-full aspect-square p-4 flex flex-col items-center justify-center text-center bg-slate-50">
            <Wrench className="w-9 h-9 text-[#0c4a6e] mb-2 opacity-75" />
            <span className="text-[11px] font-semibold text-slate-600 line-clamp-2">
              {product.name}
            </span>
          </div>
        )}

        {/* Bottom-Right Subtle SKU Reference */}
        <div className="absolute bottom-2 right-2 bg-white/95 border border-slate-200/80 px-1.5 py-0.5 rounded text-[9.5px] font-bold text-slate-600 tracking-tight uppercase font-mono">
          {product.badgeText || product.sku}
        </div>
      </div>

      {/* Product Typography & Hierarchy */}
      <div className="flex flex-col flex-1 justify-between text-left">
        <div>
          {/* Brand Kicker + Rating Row */}
          <div className="flex items-center justify-between gap-2 mb-1">
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 truncate">
              {product.brand}
            </p>
            <div
              className="flex items-center gap-0.5 shrink-0"
              aria-label={`Note ${product.rating} sur 5`}
            >
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-2.5 h-2.5 ${
                    star <= (product.rating || 5)
                      ? 'text-amber-400 fill-amber-400'
                      : 'text-slate-200 fill-slate-200'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Product Title */}
          <h3
            title={product.name}
            className="text-[12.5px] sm:text-[13px] font-semibold text-slate-900 leading-snug line-clamp-2 min-h-[35px] mb-2.5 group-hover:text-[#0c4a6e] transition-colors"
          >
            {product.name}
          </h3>
        </div>

        {/* Bottom Anchor: TND Price Hierarchy + Action Button */}
        <div>
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 mb-2.5 tabular-nums">
            <span className="text-[14.5px] sm:text-[15px] font-extrabold text-[#dc2626] tracking-tight">
              {formatTND(product.price)}
            </span>
            {hasDiscount && (
              <span className="text-[11px] text-slate-400 line-through font-medium">
                {formatTND(product.oldPrice)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 sm:gap-1.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onBuyNow(product);
              }}
              aria-label={`Acheter maintenant ${product.name}`}
              className="flex-1 min-w-0 h-8 sm:h-9 px-1.5 sm:px-2.5 rounded-lg bg-[#ea580c] hover:bg-[#c2410c] text-white text-[10px] sm:text-[11px] font-extrabold tracking-tight sm:tracking-normal whitespace-nowrap transition-all duration-150 shadow-2xs active:scale-[0.98] cursor-pointer flex items-center justify-center"
            >
              Acheter maintenant
            </button>

            <button
              type="button"
              onClick={handleAdd}
              title="Ajouter au panier"
              aria-label={`Ajouter ${product.name} au panier`}
              className={`shrink-0 w-7.5 h-8 sm:w-9 sm:h-9 rounded-lg border flex items-center justify-center transition-all duration-150 cursor-pointer ${
                justAdded
                  ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                  : 'bg-sky-50 border-[#0c4a6e]/20 text-[#0c4a6e] hover:bg-[#0c4a6e] hover:text-white hover:border-[#0c4a6e] active:scale-[0.96]'
              }`}
            >
              {justAdded ? (
                <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              ) : (
                <ShoppingCart className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              )}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
