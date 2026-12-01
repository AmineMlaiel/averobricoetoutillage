import React, { useState } from 'react';
import { Heart, ShoppingCart, Star, Wrench, Check } from 'lucide-react';
import { type Product, formatTND, calculateDiscountPercent } from '../utils/catalogLogic';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product) => void;
  onQuickView?: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isWishlisted,
  onToggleWishlist,
  onAddToCart,
  onQuickView,
}) => {
  const [imgError, setImgError] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const discountPct = calculateDiscountPercent(product.price, product.oldPrice);
  const greenBadgeText =
    product.discountBadge || (discountPct > 0 ? `-${discountPct}%` : 'En stock');

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToCart(product);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1100);
  };

  return (
    <article
      onClick={() => onQuickView?.(product)}
      className="group relative bg-white border border-slate-200/90 rounded-lg p-3 flex flex-col justify-between transition-all duration-200 hover:shadow-lg hover:border-slate-300 cursor-pointer"
    >
      {/* Top Row: Left Green Pill Badge & Right Wishlist Heart */}
      <div className="relative z-10 flex items-start justify-between gap-1 mb-1">
        <div className="flex flex-col items-start gap-1">
          {(product.isNew || product.section === 'nouveautes') && (
            <span className="inline-block bg-[#ef4444] text-white text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full leading-tight">
              NOUVEAU
            </span>
          )}
          <span className="inline-block bg-[#4d8b31] text-white text-[10px] font-bold px-2 py-0.5 rounded-full leading-tight">
            {greenBadgeText}
          </span>
          {product.secondaryBadge && (
            <span className="inline-block bg-slate-500 text-white text-[9px] font-bold uppercase px-1.5 py-0.5 rounded leading-tight">
              {product.secondaryBadge}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product.id);
          }}
          aria-label={`Ajouter ${product.name} aux favoris`}
          className={`p-1.5 rounded-full transition-colors ${
            isWishlisted
              ? 'text-red-600 bg-red-50'
              : 'text-slate-400 hover:text-red-500 hover:bg-slate-100'
          }`}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Center Product Image Area with Subtle AVERO Watermark & Bottom-Right SKU Pill */}
      <div className="relative w-full aspect-square bg-white flex items-center justify-center overflow-hidden my-1">
        {!imgError && product.image ? (
          <img
            src={product.image}
            alt={product.name}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-4/5 h-4/5 object-contain transition-transform duration-200 group-hover:scale-105 select-none"
          />
        ) : (
          <div className="w-4/5 h-4/5 rounded-lg bg-slate-50 border border-slate-200 flex flex-col items-center justify-center p-3 text-center">
            <Wrench className="w-10 h-10 text-[#0c4a6e] mb-1.5 opacity-80" />
            <span className="text-[11px] font-bold text-slate-700 line-clamp-2">
              {product.name}
            </span>
          </div>
        )}

        {/* Subtle Center Watermark AVERO Brico & Outillage */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center opacity-[0.13] select-none"
        >
          <div className="w-7 h-7 rounded-full border-2 border-slate-500 flex items-center justify-center mb-0.5">
            <Wrench className="w-3.5 h-3.5 text-slate-600" />
          </div>
          <span className="text-[13px] font-black tracking-[0.2em] text-slate-600 uppercase leading-none">
            AVERO
          </span>
          <span className="text-[8px] font-bold tracking-wider text-slate-600 uppercase mt-0.5">
            Brico &amp; Outillage
          </span>
        </div>

        {/* Bottom-Right Bold SKU/Ref Code Pill */}
        <div className="absolute bottom-1 right-1 bg-white/95 border border-slate-200/80 shadow-2xs px-1.5 py-0.5 rounded text-[10px] font-extrabold text-slate-900 tracking-tight uppercase font-mono">
          {product.badgeText || product.sku}
        </div>
      </div>

      {/* Product Details Below */}
      <div className="pt-2 flex flex-col items-center text-center flex-1 justify-end">
        <p className="text-[11px] text-slate-400 font-medium mb-0.5">
          Marque : <span className="text-slate-500 font-semibold">{product.brand}</span>
        </p>

        <h3
          title={product.name}
          className="text-[12.5px] font-semibold text-slate-800 leading-snug line-clamp-2 min-h-[34px] mb-1.5 group-hover:text-[#0c4a6e] transition-colors"
        >
          {product.name}
        </h3>

        {/* 5-Star Yellow Rating */}
        <div className="flex items-center justify-center gap-0.5 mb-1.5" aria-label={`Note ${product.rating} sur 5`}>
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              className={`w-3 h-3 ${
                star <= (product.rating || 5)
                  ? 'text-amber-400 fill-amber-400'
                  : 'text-slate-300 fill-slate-200'
              }`}
            />
          ))}
        </div>

        {/* Price Row: Crossed-out old price in grey + Bold red price in TND */}
        <div className="flex flex-wrap items-baseline justify-center gap-x-1.5 gap-y-0.5 mb-2.5 tabular-nums">
          {product.oldPrice > product.price && (
            <span className="text-[11px] text-slate-400 line-through font-medium">
              {formatTND(product.oldPrice)}
            </span>
          )}
          <span className="text-[13px] font-extrabold text-[#dc2626]">
            {formatTND(product.price)}
          </span>
        </div>

        {/* Hover / Action Button: Ajouter au panier */}
        <button
          type="button"
          onClick={handleAdd}
          aria-label={`Ajouter ${product.name} au panier`}
          className={`w-full py-1.5 px-3 rounded text-xs font-bold flex items-center justify-center gap-1.5 transition-all duration-150 ${
            justAdded
              ? 'bg-emerald-600 text-white opacity-100'
              : 'bg-[#0c4a6e] text-white hover:bg-[#08334e] opacity-95 group-hover:opacity-100 shadow-xs'
          }`}
        >
          {justAdded ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Ajouté !</span>
            </>
          ) : (
            <>
              <ShoppingCart className="w-3.5 h-3.5" />
              <span>Ajouter au panier</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
};
