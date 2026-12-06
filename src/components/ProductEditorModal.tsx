import React, { useState, useEffect, useRef } from 'react';
import { X, Upload, Image as ImageIcon, ChevronDown } from 'lucide-react';
import {
  type Product,
  type BrandName,
  type ProductSection,
  type ProductCategory,
  validateProductInput,
  calculateDiscountPercent,
} from '../utils/catalogLogic';
import { ADMIN_IMAGE_PRESETS } from '../utils/productArtwork';

interface ProductEditorModalProps {
  isOpen: boolean;
  product: Product | null; // null = create new product
  brandNames: string[];
  categoryNames: string[];
  onClose: () => void;
  onSave: (product: Product, isEdit: boolean) => void;
}

const SECTIONS: { value: ProductSection; label: string }[] = [
  { value: 'selection', label: 'Notre sélection' },
  { value: 'offre_semaine', label: 'Offre De La Semaine' },
  { value: 'nouveautes', label: 'Nouveautés' },
];

const PROMO_BADGE_OPTIONS = [
  { value: 'AUTO', label: 'Automatique (% remise)' },
  { value: 'En stock', label: 'En stock' },
  { value: 'Promo', label: 'Promo' },
  { value: '-15%', label: '-15%' },
  { value: '-20%', label: '-20%' },
  { value: '-25%', label: '-25%' },
  { value: '-30%', label: '-30%' },
  { value: 'Nouveau', label: 'Nouveau' },
];

function fileToOptimizedDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Impossible de lire le fichier image.'));
    reader.onload = () => {
      const rawDataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!rawDataUrl) {
        reject(new Error('Fichier image vide.'));
        return;
      }

      const img = new Image();
      img.onload = () => {
        try {
          const maxDim = 640;
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(rawDataUrl);
            return;
          }
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.86));
        } catch {
          resolve(rawDataUrl);
        }
      };
      img.onerror = () => resolve(rawDataUrl);
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export const ProductEditorModal: React.FC<ProductEditorModalProps> = ({
  isOpen,
  product,
  brandNames,
  categoryNames,
  onClose,
  onSave,
}) => {
  const isEdit = Boolean(product);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [oldPrice, setOldPrice] = useState('');
  const [sku, setSku] = useState('');
  const [brand, setBrand] = useState<BrandName>(brandNames[0] || 'AVERO PRO');
  const [category, setCategory] = useState<ProductCategory>(
    categoryNames[0] || 'Plomberie & Sanitaire'
  );
  const [inStock, setInStock] = useState(true);
  const [section, setSection] = useState<ProductSection>('selection');
  const [discountBadge, setDiscountBadge] = useState('AUTO');
  const [image, setImage] = useState(ADMIN_IMAGE_PRESETS[0].image);
  const [uploadedName, setUploadedName] = useState<string | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (product) {
      setName(product.name);
      setPrice(String(product.price));
      setOldPrice(product.oldPrice > product.price ? String(product.oldPrice) : '');
      setSku(product.sku);
      setBrand(product.brand);
      setCategory(product.category);
      setInStock(product.inStock);
      setSection(product.section);
      setDiscountBadge(product.discountBadge || 'AUTO');
      setImage(product.image);
      setUploadedName(null);
      setShowAdvanced(false);
      setErrors({});
    } else {
      setName('');
      setPrice('');
      setOldPrice('');
      setSku('');
      setBrand(brandNames[0] || 'AVERO PRO');
      setCategory(categoryNames[0] || 'Plomberie & Sanitaire');
      setInStock(true);
      setSection('selection');
      setDiscountBadge('AUTO');
      setImage(ADMIN_IMAGE_PRESETS[0].image);
      setUploadedName(null);
      setShowAdvanced(false);
      setErrors({});
    }
    // Only initialize form fields when opening the modal or switching the edited product
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, product?.id]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await fileToOptimizedDataUrl(file);
      setImage(dataUrl);
      setUploadedName(file.name);
      setErrors((prev) => {
        const next = { ...prev };
        delete next.image;
        return next;
      });
    } catch {
      setErrors((prev) => ({
        ...prev,
        image: "Impossible de charger cette image. Essayez un autre fichier.",
      }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSku =
      sku.trim() || `AVR-${String(Date.now()).slice(-4)}`;

    const validation = validateProductInput({
      name,
      sku: cleanSku,
      price,
      oldPrice: oldPrice || price,
      image,
    });

    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    const numericPrice = Number(price);
    const numericOldPrice = oldPrice ? Number(oldPrice) : numericPrice;
    const safeOldPrice =
      numericOldPrice >= numericPrice ? numericOldPrice : numericPrice;

    let resolvedBadge = discountBadge;
    if (discountBadge === 'AUTO') {
      const pct = calculateDiscountPercent(numericPrice, safeOldPrice);
      resolvedBadge = pct > 0 ? `-${pct}%` : 'En stock';
    }

    const payload: Product = {
      id: product?.id || `prod-${Date.now()}`,
      name: name.trim(),
      brand,
      sku: cleanSku.toUpperCase(),
      badgeText: cleanSku.toUpperCase(),
      price: numericPrice,
      oldPrice: safeOldPrice,
      section,
      category,
      image: image.trim(),
      rating: product?.rating ?? 5,
      inStock,
      isNew: section === 'nouveautes' || resolvedBadge === 'Nouveau',
      discountBadge: resolvedBadge,
      secondaryBadge: inStock ? undefined : 'RUPTURE DE STOCK',
    };

    onSave(payload, isEdit);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-editor-modal-title"
      data-testid="product-editor-form-section"
    >
      <div className="fixed inset-0" onClick={onClose} />

      <div className="relative z-10 w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Simple Clean Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between shrink-0">
          <h2
            id="product-editor-modal-title"
            className="text-base font-bold text-slate-900"
          >
            {isEdit ? 'Modifier le produit' : 'Nouveau produit'}
          </h2>
          <button
            type="button"
            data-testid="close-product-form-btn"
            onClick={onClose}
            aria-label="Fermer"
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Clean, Scannable Form */}
        <form
          onSubmit={handleSubmit}
          className="p-6 space-y-5 overflow-y-auto"
        >
          {/* 1. Photo Row */}
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center p-1.5 shrink-0 overflow-hidden">
              {image ? (
                <img
                  src={image}
                  alt="Aperçu produit"
                  data-testid="admin-image-preview"
                  className="w-full h-full object-contain"
                />
              ) : (
                <ImageIcon className="w-7 h-7 text-slate-300" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-900">
                Photo du produit
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                {uploadedName || 'Format JPG ou PNG depuis votre appareil'}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <label
                  htmlFor="modal-prod-file"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Changer la photo</span>
                </label>
                <input
                  ref={fileInputRef}
                  id="modal-prod-file"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>
              {errors.image && (
                <p className="text-xs text-red-600 mt-1">{errors.image}</p>
              )}
            </div>
          </div>

          {/* 2. Product Name */}
          <div>
            <label
              htmlFor="admin-prod-name"
              className="block text-sm font-semibold text-slate-800 mb-1.5"
            >
              Nom du produit
            </label>
            <input
              id="admin-prod-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Mitigeur Évier Cuisine Chromé"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0c4a6e]/20 focus:border-[#0c4a6e]"
            />
            {errors.name && (
              <p className="text-xs text-red-600 mt-1">{errors.name}</p>
            )}
          </div>

          {/* 3. Price & Old Price (Large & Clear!) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="admin-prod-price"
                className="block text-sm font-semibold text-slate-800 mb-1.5"
              >
                Prix de vente (TND)
              </label>
              <input
                id="admin-prod-price"
                type="number"
                step="0.001"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="Ex: 74.900"
                className="w-full px-3.5 py-2.5 text-sm font-mono font-semibold bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0c4a6e]/20 focus:border-[#0c4a6e]"
              />
              {errors.price && (
                <p className="text-xs text-red-600 mt-1">{errors.price}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="admin-prod-oldprice"
                className="block text-sm font-semibold text-slate-800 mb-1.5"
              >
                Ancien prix (optionnel)
              </label>
              <input
                id="admin-prod-oldprice"
                type="number"
                step="0.001"
                min="0"
                value={oldPrice}
                onChange={(e) => setOldPrice(e.target.value)}
                placeholder="Si en promo"
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0c4a6e]/20 focus:border-[#0c4a6e]"
              />
            </div>
          </div>

          {/* 4. Category & Brand */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="admin-prod-category"
                className="block text-sm font-semibold text-slate-800 mb-1.5"
              >
                Catégorie
              </label>
              <select
                id="admin-prod-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as ProductCategory)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0c4a6e]/20 focus:border-[#0c4a6e]"
              >
                {categoryNames.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="admin-prod-brand"
                className="block text-sm font-semibold text-slate-800 mb-1.5"
              >
                Marque
              </label>
              <select
                id="admin-prod-brand"
                value={brand}
                onChange={(e) => setBrand(e.target.value as BrandName)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0c4a6e]/20 focus:border-[#0c4a6e]"
              >
                {brandNames.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 5. SKU & Simple Stock Switch */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <div>
              <label
                htmlFor="admin-prod-sku"
                className="block text-sm font-semibold text-slate-800 mb-1.5"
              >
                Référence (SKU)
              </label>
              <input
                id="admin-prod-sku"
                type="text"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="Ex: PLB-1042"
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0c4a6e]/20 focus:border-[#0c4a6e]"
              />
              {errors.sku && (
                <p className="text-xs text-red-600 mt-1">{errors.sku}</p>
              )}
            </div>

            <div>
              <span className="block text-sm font-semibold text-slate-800 mb-1.5">
                Disponibilité
              </span>
              <button
                type="button"
                onClick={() => setInStock((prev) => !prev)}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                  inStock
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-red-50 border-red-200 text-red-700'
                }`}
              >
                <span>{inStock ? 'En stock' : 'Rupture de stock'}</span>
                <span
                  className={`w-9 h-5 rounded-full transition-colors relative ${
                    inStock ? 'bg-emerald-600' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
                      inStock ? 'left-4.5' : 'left-0.5'
                    }`}
                  />
                </span>
              </button>
            </div>
          </div>

          {/* 6. Optional Advanced Settings (Hidden by default to keep UI super simple) */}
          <div className="pt-1 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setShowAdvanced((prev) => !prev)}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>Plus d&apos;options (section, badge, lien photo)</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  showAdvanced ? 'rotate-180' : ''
                }`}
              />
            </button>

            {showAdvanced && (
              <div className="mt-4 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="admin-prod-section"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Section sur la boutique
                    </label>
                    <select
                      id="admin-prod-section"
                      value={section}
                      onChange={(e) =>
                        setSection(e.target.value as ProductSection)
                      }
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0c4a6e]"
                    >
                      {SECTIONS.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-prod-badge"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Étiquette promo
                    </label>
                    <select
                      id="admin-prod-badge"
                      value={discountBadge}
                      onChange={(e) => setDiscountBadge(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0c4a6e]"
                    >
                      {PROMO_BADGE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="admin-prod-image"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Lien URL de la photo
                  </label>
                  <input
                    id="admin-prod-image"
                    type="text"
                    value={image}
                    onChange={(e) => {
                      setImage(e.target.value);
                      setUploadedName(null);
                    }}
                    placeholder="https://..."
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0c4a6e]"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Action Footer */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold transition-colors cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              data-testid="admin-save-product-btn"
              className="px-5 py-2.5 rounded-xl bg-[#0c4a6e] hover:bg-[#08334e] text-white text-sm font-bold transition-colors cursor-pointer"
            >
              {isEdit ? 'Enregistrer' : 'Ajouter le produit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
