import React, { useState } from 'react';
import {
  FolderKanban,
  Award,
  Plus,
  Pencil,
  Trash2,
  Truck,
  Search,
  Users,
  UserCheck,
  Shield,
  PackageCheck,
  Phone,
  MapPin,
  Mail,
  Check,
  X,
} from 'lucide-react';
import {
  type Product,
  type CustomerOrder,
  type AdminAccount,
  type AdminRole,
  type AdminSession,
  type ClientAccount,
  type CatalogCategoryItem,
  type CatalogBrandItem,
  type ShipmentRecord,
  type ShipmentStatus,
  TUNISIAN_GOVERNORATES,
  createCategoryItem,
  createBrandItem,
  createShipmentRecord,
  createStaffAccount,
  formatTND,
} from '../utils/catalogLogic';
import { type DeleteConfirmTarget } from './DeleteConfirmModal';
import { type ToastVariant } from './ToastContainer';

const SHIPMENT_STATUS_CONFIG: Record<
  ShipmentStatus,
  { label: string; badgeClass: string }
> = {
  en_preparation: {
    label: 'En préparation',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  en_transit: {
    label: 'En transit',
    badgeClass: 'bg-sky-50 text-[#0c4a6e] border-sky-200',
  },
  livree: {
    label: 'Livrée',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  retournee: {
    label: 'Retournée',
    badgeClass: 'bg-red-50 text-red-700 border-red-200',
  },
};

/* ============================================================================
   1. CATEGORIES & BRANDS PANEL (Admin: Both | Magazin: Categories)
   ============================================================================ */

interface TaxonomyCrudPanelProps {
  canManageBrands: boolean;
  products: Product[];
  categories: CatalogCategoryItem[];
  brands: CatalogBrandItem[];
  onSaveCategory: (category: CatalogCategoryItem, isEdit: boolean) => void;
  onDeleteCategory: (categoryId: string) => void;
  onSaveBrand: (brand: CatalogBrandItem, isEdit: boolean) => void;
  onDeleteBrand: (brandId: string) => void;
  onRequestDelete: (target: DeleteConfirmTarget) => void;
  onShowToast: (title: string, description?: string, variant?: ToastVariant) => void;
}

export const TaxonomyCrudPanel: React.FC<TaxonomyCrudPanelProps> = ({
  canManageBrands,
  products,
  categories,
  brands,
  onSaveCategory,
  onDeleteCategory,
  onSaveBrand,
  onDeleteBrand,
  onRequestDelete,
  onShowToast,
}) => {
  // Category form state
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');

  // Brand form state
  const [editingBrandId, setEditingBrandId] = useState<string | null>(null);
  const [brandName, setBrandName] = useState('');
  const [brandOrigin, setBrandOrigin] = useState('');

  const handleCategorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = catName.trim();
    if (cleanName.length < 2) {
      onShowToast('Nom de catégorie requis', 'Veuillez saisir au moins 2 caractères.', 'error');
      return;
    }

    if (editingCatId) {
      const existing = categories.find((c) => c.id === editingCatId);
      if (existing) {
        onSaveCategory(
          {
            ...existing,
            name: cleanName,
            description: catDesc.trim() || existing.description,
          },
          true
        );
        onShowToast('Catégorie mise à jour', cleanName, 'success');
      }
      setEditingCatId(null);
    } else {
      const created = createCategoryItem(cleanName, catDesc);
      onSaveCategory(created, false);
      onShowToast('Catégorie ajoutée', created.name, 'success');
    }

    setCatName('');
    setCatDesc('');
  };

  const handleBrandSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = brandName.trim();
    if (cleanName.length < 2) {
      onShowToast('Nom de marque requis', 'Veuillez saisir au moins 2 caractères.', 'error');
      return;
    }

    if (editingBrandId) {
      const existing = brands.find((b) => b.id === editingBrandId);
      if (existing) {
        onSaveBrand(
          {
            ...existing,
            name: cleanName.toUpperCase(),
            origin: brandOrigin.trim() || existing.origin,
          },
          true
        );
        onShowToast('Marque mise à jour', cleanName.toUpperCase(), 'success');
      }
      setEditingBrandId(null);
    } else {
      const created = createBrandItem(cleanName, brandOrigin);
      onSaveBrand(created, false);
      onShowToast('Marque ajoutée', created.name, 'success');
    }

    setBrandName('');
    setBrandOrigin('');
  };

  return (
    <div
      className={`grid grid-cols-1 ${canManageBrands ? 'lg:grid-cols-2' : ''} gap-6 items-start`}
    >
      {/* CATEGORIES TABLE & FORM */}
      <section
        aria-label="Gestion des catégories"
        className="bg-white border border-slate-200 rounded-xl overflow-hidden"
      >
        <div className="p-5 border-b border-slate-200 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <FolderKanban className="w-4 h-4 text-[#0c4a6e]" />
              <span>Catégories ({categories.length})</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Créer, renommer ou supprimer les familles de produits du magasin.
            </p>
          </div>
          {editingCatId && (
            <button
              type="button"
              onClick={() => {
                setEditingCatId(null);
                setCatName('');
                setCatDesc('');
              }}
              className="px-2.5 py-1 rounded-lg border border-slate-300 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Annuler
            </button>
          )}
        </div>

        <form
          onSubmit={handleCategorySubmit}
          className="p-4 bg-slate-50 border-b border-slate-200 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end"
        >
          <div className="sm:col-span-4">
            <label
              htmlFor="crud-cat-name"
              className="block text-[11px] font-bold text-slate-700 mb-1"
            >
              Nom de la catégorie *
            </label>
            <input
              id="crud-cat-name"
              type="text"
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              placeholder="Ex: Électricité"
              className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0c4a6e]"
            />
          </div>

          <div className="sm:col-span-5">
            <label
              htmlFor="crud-cat-desc"
              className="block text-[11px] font-bold text-slate-700 mb-1"
            >
              Description
            </label>
            <input
              id="crud-cat-desc"
              type="text"
              value={catDesc}
              onChange={(e) => setCatDesc(e.target.value)}
              placeholder="Câbles, disjoncteurs, éclairage..."
              className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0c4a6e]"
            />
          </div>

          <div className="sm:col-span-3">
            <button
              type="submit"
              data-testid="save-category-btn"
              className="w-full py-1.5 px-3 rounded-lg bg-[#0c4a6e] hover:bg-[#08334e] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              {editingCatId ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
              <span>{editingCatId ? 'Enregistrer' : 'Ajouter'}</span>
            </button>
          </div>
        </form>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-2.5 px-4">Catégorie</th>
                <th className="py-2.5 px-3 text-right">Articles</th>
                <th className="py-2.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {categories.length === 0 ? (
                <tr>
                  <td colSpan={3} className="py-8 text-center text-slate-500">
                    Aucune catégorie enregistrée.
                  </td>
                </tr>
              ) : (
                categories.map((cat) => {
                  const linkedCount = products.filter(
                    (p) => p.category.toLowerCase() === cat.name.toLowerCase()
                  ).length;
                  return (
                    <tr
                      key={cat.id}
                      data-testid={`category-row-${cat.id}`}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="py-2.5 px-4">
                        <div className="font-bold text-slate-900">{cat.name}</div>
                        <div className="text-[11px] text-slate-500 line-clamp-1">
                          {cat.description}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-700 tabular-nums">
                        {linkedCount}
                      </td>
                      <td className="py-2.5 px-4 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCatId(cat.id);
                              setCatName(cat.name);
                              setCatDesc(cat.description);
                            }}
                            title="Modifier la catégorie"
                            aria-label={`Modifier catégorie ${cat.name}`}
                            className="px-2 py-1 rounded border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3 h-3" />
                            <span>Modifier</span>
                          </button>

                          <button
                            type="button"
                            data-testid={`delete-category-${cat.id}`}
                            onClick={() =>
                              onRequestDelete({
                                entityLabel: 'Catégorie du catalogue',
                                itemName: cat.name,
                                description: `${linkedCount} produit(s) associé(s) actuellement`,
                                onConfirm: () => {
                                  if (editingCatId === cat.id) {
                                    setEditingCatId(null);
                                    setCatName('');
                                    setCatDesc('');
                                  }
                                  onDeleteCategory(cat.id);
                                },
                              })
                            }
                            title="Supprimer la catégorie"
                            aria-label={`Supprimer catégorie ${cat.name}`}
                            className="px-2 py-1 rounded border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Supprimer</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* BRANDS TABLE & FORM (Admin Only) */}
      {canManageBrands && (
        <section
          aria-label="Gestion des marques"
          className="bg-white border border-slate-200 rounded-xl overflow-hidden"
        >
          <div className="p-5 border-b border-slate-200 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Award className="w-4 h-4 text-[#0c4a6e]" />
                <span>Marques ({brands.length})</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Gérer les marques partenaires disponibles dans le catalogue.
              </p>
            </div>
            {editingBrandId && (
              <button
                type="button"
                onClick={() => {
                  setEditingBrandId(null);
                  setBrandName('');
                  setBrandOrigin('');
                }}
                className="px-2.5 py-1 rounded-lg border border-slate-300 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                Annuler
              </button>
            )}
          </div>

          <form
            onSubmit={handleBrandSubmit}
            className="p-4 bg-slate-50 border-b border-slate-200 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end"
          >
            <div className="sm:col-span-4">
              <label
                htmlFor="crud-brand-name"
                className="block text-[11px] font-bold text-slate-700 mb-1"
              >
                Nom de la marque *
              </label>
              <input
                id="crud-brand-name"
                type="text"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                placeholder="Ex: BOSCH PRO"
                className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0c4a6e]"
              />
            </div>

            <div className="sm:col-span-5">
              <label
                htmlFor="crud-brand-origin"
                className="block text-[11px] font-bold text-slate-700 mb-1"
              >
                Spécialité / Origine
              </label>
              <input
                id="crud-brand-origin"
                type="text"
                value={brandOrigin}
                onChange={(e) => setBrandOrigin(e.target.value)}
                placeholder="Ex: Outillage Électroportatif"
                className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0c4a6e]"
              />
            </div>

            <div className="sm:col-span-3">
              <button
                type="submit"
                data-testid="save-brand-btn"
                className="w-full py-1.5 px-3 rounded-lg bg-[#0c4a6e] hover:bg-[#08334e] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                {editingBrandId ? (
                  <Check className="w-3.5 h-3.5" />
                ) : (
                  <Plus className="w-3.5 h-3.5" />
                )}
                <span>{editingBrandId ? 'Enregistrer' : 'Ajouter'}</span>
              </button>
            </div>
          </form>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 px-4">Marque</th>
                  <th className="py-2.5 px-3 text-right">Articles</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                {brands.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="py-8 text-center text-slate-500">
                      Aucune marque enregistrée.
                    </td>
                  </tr>
                ) : (
                  brands.map((brd) => {
                    const linkedCount = products.filter(
                      (p) => p.brand.toLowerCase() === brd.name.toLowerCase()
                    ).length;
                    return (
                      <tr
                        key={brd.id}
                        data-testid={`brand-row-${brd.id}`}
                        className="hover:bg-slate-50/80 transition-colors"
                      >
                        <td className="py-2.5 px-4">
                          <div className="font-bold text-slate-900">{brd.name}</div>
                          <div className="text-[11px] text-slate-500">{brd.origin}</div>
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-700 tabular-nums">
                          {linkedCount}
                        </td>
                        <td className="py-2.5 px-4 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingBrandId(brd.id);
                                setBrandName(brd.name);
                                setBrandOrigin(brd.origin);
                              }}
                              title="Modifier la marque"
                              aria-label={`Modifier marque ${brd.name}`}
                              className="px-2 py-1 rounded border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
                            >
                              <Pencil className="w-3 h-3" />
                              <span>Modifier</span>
                            </button>

                            <button
                              type="button"
                              data-testid={`delete-brand-${brd.id}`}
                              onClick={() =>
                                onRequestDelete({
                                  entityLabel: 'Marque partenaire',
                                  itemName: brd.name,
                                  description: `${linkedCount} produit(s) lié(s) actuellement`,
                                  onConfirm: () => {
                                    if (editingBrandId === brd.id) {
                                      setEditingBrandId(null);
                                      setBrandName('');
                                      setBrandOrigin('');
                                    }
                                    onDeleteBrand(brd.id);
                                  },
                                })
                              }
                              title="Supprimer la marque"
                              aria-label={`Supprimer marque ${brd.name}`}
                              className="px-2 py-1 rounded border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Supprimer</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};

/* ============================================================================
   2. SHIPMENTS & DELIVERIES PANEL (Expéditeur + Admin)
   ============================================================================ */

interface ShipmentsCrudPanelProps {
  shipments: ShipmentRecord[];
  orders: CustomerOrder[];
  onSaveShipment: (shipment: ShipmentRecord, isEdit: boolean) => void;
  onUpdateShipmentStatus: (shipmentId: string, status: ShipmentStatus) => void;
  onDeleteShipment: (shipmentId: string) => void;
  onRequestDelete: (target: DeleteConfirmTarget) => void;
  onShowToast: (title: string, description?: string, variant?: ToastVariant) => void;
}

export const ShipmentsCrudPanel: React.FC<ShipmentsCrudPanelProps> = ({
  shipments,
  orders,
  onSaveShipment,
  onUpdateShipmentStatus,
  onDeleteShipment,
  onRequestDelete,
  onShowToast,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ShipmentStatus | 'ALL'>('ALL');
  const [editingId, setEditingId] = useState<string | null>(null);

  const [selectedOrderId, setSelectedOrderId] = useState<string>('');
  const [orderNumber, setOrderNumber] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [governorate, setGovernorate] = useState('Tunis');
  const [address, setAddress] = useState('');
  const [carrier, setCarrier] = useState('Aramex Tunisie');
  const [codAmount, setCodAmount] = useState('');

  const inPrepCount = shipments.filter((s) => s.status === 'en_preparation').length;
  const inTransitCount = shipments.filter((s) => s.status === 'en_transit').length;
  const deliveredCount = shipments.filter((s) => s.status === 'livree').length;

  const filteredShipments = shipments.filter((shp) => {
    if (statusFilter !== 'ALL' && shp.status !== statusFilter) return false;
    const q = search.trim().toLowerCase();
    if (q.length > 0) {
      const hay =
        `${shp.trackingCode} ${shp.orderNumber} ${shp.customerName} ${shp.customerPhone} ${shp.governorate} ${shp.carrier}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const resetForm = () => {
    setEditingId(null);
    setSelectedOrderId('');
    setOrderNumber('');
    setCustomerName('');
    setCustomerPhone('');
    setGovernorate('Tunis');
    setAddress('');
    setCarrier('Aramex Tunisie');
    setCodAmount('');
  };

  const handleSelectOrder = (ordId: string) => {
    setSelectedOrderId(ordId);
    const found = orders.find((o) => o.id === ordId);
    if (found) {
      setOrderNumber(found.orderNumber);
      setCustomerName(found.customerName);
      setCustomerPhone(found.customerPhone);
      setGovernorate(found.customerGovernorate);
      setAddress(found.customerAddress);
      setCodAmount(String(found.subtotal));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !address.trim()) {
      onShowToast(
        'Informations manquantes',
        'Veuillez renseigner le client et l’adresse de livraison.',
        'error'
      );
      return;
    }

    if (editingId) {
      const existing = shipments.find((s) => s.id === editingId);
      if (existing) {
        onSaveShipment(
          {
            ...existing,
            orderNumber: orderNumber.trim() || existing.orderNumber,
            customerName: customerName.trim(),
            customerPhone: customerPhone.trim(),
            governorate,
            address: address.trim(),
            carrier: carrier.trim() || existing.carrier,
            codAmount: Number(codAmount) || 0,
          },
          true
        );
        onShowToast('Expédition mise à jour', existing.trackingCode, 'success');
      }
      resetForm();
      return;
    }

    const created = createShipmentRecord(
      {
        orderNumber: orderNumber.trim(),
        orderId: selectedOrderId || undefined,
        customerName,
        customerPhone,
        governorate,
        address,
        carrier,
        codAmount: Number(codAmount) || 0,
      },
      shipments.length
    );
    onSaveShipment(created, false);
    onShowToast('Expédition créée', `Bordereau ${created.trackingCode} enregistré.`, 'success');
    resetForm();
  };

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 block">
              Total Expéditions
            </span>
            <span
              data-testid="kpi-total-shipments"
              className="text-2xl font-black text-slate-900 tabular-nums mt-1 block"
            >
              {shipments.length}
            </span>
          </div>
          <div className="w-10 h-10 rounded-lg bg-sky-50 text-[#0c4a6e] flex items-center justify-center">
            <Truck className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 block">
              En Préparation
            </span>
            <span className="text-2xl font-black text-amber-600 tabular-nums mt-1 block">
              {inPrepCount}
            </span>
          </div>
          <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
            <PackageCheck className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 block">
              En Transit
            </span>
            <span className="text-2xl font-black text-[#0c4a6e] tabular-nums mt-1 block">
              {inTransitCount}
            </span>
          </div>
          <div className="w-10 h-10 rounded-lg bg-sky-50 text-[#0c4a6e] flex items-center justify-center">
            <Truck className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 block">
              Colis Livrés
            </span>
            <span className="text-2xl font-black text-emerald-700 tabular-nums mt-1 block">
              {deliveredCount}
            </span>
          </div>
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Check className="w-5 h-5" />
          </div>
        </div>
      </section>

      {/* Create / Edit Shipment Form */}
      <section className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-slate-200">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#0c4a6e]" />
              <span>
                {editingId
                  ? "Modifier le bordereau d'expédition"
                  : 'Créer une nouvelle expédition / livraison'}
              </span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Associez une commande client ou saisissez un envoi manuel avec suivi COD.
            </p>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="px-3 py-1 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Annuler
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {!editingId && (
            <div>
              <label
                htmlFor="shp-order-select"
                className="block text-[11px] font-bold text-slate-700 mb-1"
              >
                Pré-remplir depuis une commande
              </label>
              <select
                id="shp-order-select"
                value={selectedOrderId}
                onChange={(e) => handleSelectOrder(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:bg-white focus:border-[#0c4a6e]"
              >
                <option value="">-- Saisie manuelle --</option>
                {orders.map((ord) => (
                  <option key={ord.id} value={ord.id}>
                    {ord.orderNumber} · {ord.customerName} ({ord.customerGovernorate})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label htmlFor="shp-order-ref" className="block text-[11px] font-bold text-slate-700 mb-1">
              Réf. Commande
            </label>
            <input
              id="shp-order-ref"
              type="text"
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="Ex: CMD-2026-1043"
              className="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0c4a6e]"
            />
          </div>

          <div>
            <label htmlFor="shp-customer-name" className="block text-[11px] font-bold text-slate-700 mb-1">
              Destinataire *
            </label>
            <input
              id="shp-customer-name"
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Nom complet"
              className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0c4a6e]"
            />
          </div>

          <div>
            <label htmlFor="shp-customer-phone" className="block text-[11px] font-bold text-slate-700 mb-1">
              Téléphone
            </label>
            <input
              id="shp-customer-phone"
              type="text"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="Ex: 22 458 910"
              className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0c4a6e]"
            />
          </div>

          <div>
            <label htmlFor="shp-gov" className="block text-[11px] font-bold text-slate-700 mb-1">
              Gouvernorat *
            </label>
            <select
              id="shp-gov"
              value={governorate}
              onChange={(e) => setGovernorate(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0c4a6e]"
            >
              {TUNISIAN_GOVERNORATES.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="shp-address" className="block text-[11px] font-bold text-slate-700 mb-1">
              Adresse complète *
            </label>
            <input
              id="shp-address"
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Rue, ville..."
              className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0c4a6e]"
            />
          </div>

          <div>
            <label htmlFor="shp-carrier" className="block text-[11px] font-bold text-slate-700 mb-1">
              Transporteur / Livreur
            </label>
            <input
              id="shp-carrier"
              type="text"
              value={carrier}
              onChange={(e) => setCarrier(e.target.value)}
              placeholder="Ex: Aramex Tunisie"
              className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0c4a6e]"
            />
          </div>

          <div className="flex items-end gap-2">
            <div className="flex-1">
              <label htmlFor="shp-cod" className="block text-[11px] font-bold text-slate-700 mb-1">
                Montant COD (TND)
              </label>
              <input
                id="shp-cod"
                type="number"
                step="0.001"
                min="0"
                value={codAmount}
                onChange={(e) => setCodAmount(e.target.value)}
                placeholder="0.000"
                className="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0c4a6e]"
              />
            </div>

            <button
              type="submit"
              data-testid="save-shipment-btn"
              className="py-2 px-4 rounded-lg bg-[#0c4a6e] hover:bg-[#08334e] text-white text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{editingId ? 'Mettre à jour' : 'Expédier'}</span>
            </button>
          </div>
        </form>
      </section>

      {/* Shipments Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              Expéditions &amp; Livraisons ({filteredShipments.length} sur {shipments.length})
            </h2>
            <p className="text-xs text-slate-500">
              Suivi des colis, mise à jour du statut de livraison et suppression des bordereaux annulés.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative min-w-[220px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Bordereau, client, gouvernorat..."
                aria-label="Rechercher une expédition"
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:bg-white focus:border-[#0c4a6e]"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as ShipmentStatus | 'ALL')}
              aria-label="Filtrer par statut d'expédition"
              className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-[#0c4a6e]"
            >
              <option value="ALL">Tous les statuts</option>
              <option value="en_preparation">En préparation</option>
              <option value="en_transit">En transit</option>
              <option value="livree">Livrée</option>
              <option value="retournee">Retournée</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Suivi &amp; Commande</th>
                <th className="py-3 px-4">Destinataire</th>
                <th className="py-3 px-4">Destination &amp; Transporteur</th>
                <th className="py-3 px-4 text-right">Montant COD</th>
                <th className="py-3 px-4">Statut</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {filteredShipments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500">
                    Aucune expédition trouvée.
                  </td>
                </tr>
              ) : (
                filteredShipments.map((shp) => {
                  const statusMeta = SHIPMENT_STATUS_CONFIG[shp.status];
                  return (
                    <tr
                      key={shp.id}
                      data-testid={`shipment-row-${shp.trackingCode}`}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <div className="font-mono font-black text-slate-900">
                          {shp.trackingCode}
                        </div>
                        <div className="text-[11px] font-mono text-slate-500">
                          Réf: {shp.orderNumber}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900">{shp.customerName}</div>
                        <div className="text-[11px] text-[#0c4a6e] font-semibold inline-flex items-center gap-1">
                          <Phone className="w-3 h-3" />
                          <span>{shp.customerPhone || '—'}</span>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-800 inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-[#ea580c] shrink-0" />
                          <span>
                            {shp.governorate} · {shp.address}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">{shp.carrier}</div>
                      </td>

                      <td className="py-3 px-4 text-right font-mono font-extrabold text-[#dc2626] tabular-nums whitespace-nowrap">
                        {formatTND(shp.codAmount)}
                      </td>

                      <td className="py-3 px-4">
                        <select
                          aria-label={`Changer le statut de l'expédition ${shp.trackingCode}`}
                          value={shp.status}
                          onChange={(e) => {
                            const next = e.target.value as ShipmentStatus;
                            onUpdateShipmentStatus(shp.id, next);
                            onShowToast(
                              'Statut d’expédition mis à jour',
                              `${shp.trackingCode} : ${SHIPMENT_STATUS_CONFIG[next].label}`,
                              'success'
                            );
                          }}
                          className={`px-2.5 py-1 text-[11px] font-bold rounded-lg border cursor-pointer focus:outline-none ${statusMeta.badgeClass}`}
                        >
                          <option value="en_preparation">En préparation</option>
                          <option value="en_transit">En transit</option>
                          <option value="livree">Livrée</option>
                          <option value="retournee">Retournée</option>
                        </select>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(shp.id);
                              setOrderNumber(shp.orderNumber);
                              setCustomerName(shp.customerName);
                              setCustomerPhone(shp.customerPhone);
                              setGovernorate(shp.governorate);
                              setAddress(shp.address);
                              setCarrier(shp.carrier);
                              setCodAmount(String(shp.codAmount));
                            }}
                            title="Modifier l'expédition"
                            aria-label={`Modifier expédition ${shp.trackingCode}`}
                            className="px-2 py-1 rounded border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3 h-3" />
                            <span>Modifier</span>
                          </button>

                          <button
                            type="button"
                            data-testid={`delete-shipment-${shp.trackingCode}`}
                            onClick={() =>
                              onRequestDelete({
                                entityLabel: 'Expédition / Livraison',
                                itemName: `${shp.trackingCode} (${shp.customerName})`,
                                description: `Commande ${shp.orderNumber} · ${shp.governorate} · ${formatTND(shp.codAmount)}`,
                                onConfirm: () => {
                                  if (editingId === shp.id) resetForm();
                                  onDeleteShipment(shp.id);
                                },
                              })
                            }
                            title="Supprimer l'expédition"
                            aria-label={`Supprimer expédition ${shp.trackingCode}`}
                            className="px-2 py-1 rounded border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Supprimer</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

/* ============================================================================
   3. USERS & STAFF ACCOUNTS PANEL (Admin Only: Staff + Clients)
   ============================================================================ */

interface UsersCrudPanelProps {
  adminSession: AdminSession;
  staffAccounts: AdminAccount[];
  clientAccounts: ClientAccount[];
  orders: CustomerOrder[];
  onSaveStaffAccount: (account: AdminAccount, isEdit: boolean) => void;
  onUpdateStaffRole: (accountId: string, role: AdminRole) => void;
  onDeleteStaffAccount: (accountId: string) => void;
  onDeleteClientAccount: (clientId: string) => void;
  onRequestDelete: (target: DeleteConfirmTarget) => void;
  onShowToast: (title: string, description?: string, variant?: ToastVariant) => void;
}

export const UsersCrudPanel: React.FC<UsersCrudPanelProps> = ({
  adminSession,
  staffAccounts,
  clientAccounts,
  orders,
  onSaveStaffAccount,
  onUpdateStaffRole,
  onDeleteStaffAccount,
  onDeleteClientAccount,
  onRequestDelete,
  onShowToast,
}) => {
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<AdminRole>('magazin');
  const [clientSearch, setClientSearch] = useState('');

  const handleCreateStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim() || !username.trim() || !email.trim() || password.trim().length < 4) {
      onShowToast(
        'Champs requis incomplets',
        'Nom, identifiant, email et mot de passe (min. 4 car.) sont obligatoires.',
        'error'
      );
      return;
    }

    const exists = staffAccounts.some(
      (a) =>
        a.email.toLowerCase() === email.trim().toLowerCase() ||
        a.username.toLowerCase() === username.trim().toLowerCase()
    );
    if (exists) {
      onShowToast('Compte existant', 'Cet email ou identifiant est déjà utilisé.', 'error');
      return;
    }

    const created = createStaffAccount({ displayName, username, email, password, role });
    onSaveStaffAccount(created, false);
    onShowToast('Compte équipe créé', `${created.displayName} (${created.roleLabel})`, 'success');
    setDisplayName('');
    setUsername('');
    setEmail('');
    setPassword('');
    setRole('magazin');
  };

  const filteredClients = clientAccounts.filter((cli) => {
    const q = clientSearch.trim().toLowerCase();
    if (!q) return true;
    return `${cli.fullName} ${cli.email} ${cli.phone}`.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      {/* STAFF ACCOUNTS (Admin, Magazin, Expéditeur) */}
      <section
        aria-label="Gestion des comptes équipe"
        className="bg-white border border-slate-200 rounded-xl overflow-hidden"
      >
        <div className="p-5 border-b border-slate-200">
          <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#0c4a6e]" />
            <span>Comptes Équipe — Admin, Magazin &amp; Expéditeur ({staffAccounts.length})</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Ajoutez des accès, modifiez le rôle ou supprimez un compte collaborateur.
          </p>
        </div>

        <form
          onSubmit={handleCreateStaff}
          className="p-4 bg-slate-50 border-b border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 items-end"
        >
          <div>
            <label htmlFor="staff-name" className="block text-[11px] font-bold text-slate-700 mb-1">
              Nom complet *
            </label>
            <input
              id="staff-name"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Ex: Nabil — Magazin"
              className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0c4a6e]"
            />
          </div>

          <div>
            <label htmlFor="staff-user" className="block text-[11px] font-bold text-slate-700 mb-1">
              Identifiant *
            </label>
            <input
              id="staff-user"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Ex: nabil"
              className="w-full px-3 py-1.5 text-xs font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0c4a6e]"
            />
          </div>

          <div>
            <label htmlFor="staff-email" className="block text-[11px] font-bold text-slate-700 mb-1">
              Email *
            </label>
            <input
              id="staff-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nabil@avero.tn"
              className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0c4a6e]"
            />
          </div>

          <div>
            <label htmlFor="staff-pass" className="block text-[11px] font-bold text-slate-700 mb-1">
              Mot de passe *
            </label>
            <input
              id="staff-pass"
              type="text"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min. 4 car."
              className="w-full px-3 py-1.5 text-xs font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0c4a6e]"
            />
          </div>

          <div>
            <label htmlFor="staff-role" className="block text-[11px] font-bold text-slate-700 mb-1">
              Rôle *
            </label>
            <select
              id="staff-role"
              value={role}
              onChange={(e) => setRole(e.target.value as AdminRole)}
              className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0c4a6e]"
            >
              <option value="owner">Admin</option>
              <option value="magazin">Magazin</option>
              <option value="expediteur">Expéditeur</option>
            </select>
          </div>

          <button
            type="submit"
            data-testid="save-staff-btn"
            className="w-full py-1.5 px-3 rounded-lg bg-[#0c4a6e] hover:bg-[#08334e] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Ajouter</span>
          </button>
        </form>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Collaborateur</th>
                <th className="py-3 px-4">Email &amp; Identifiant</th>
                <th className="py-3 px-4">Rôle</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {staffAccounts.map((acc) => {
                const isCurrentUser = acc.id === adminSession.id;
                return (
                  <tr
                    key={acc.id}
                    data-testid={`staff-row-${acc.username}`}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900 flex items-center gap-1.5">
                        <UserCheck className="w-3.5 h-3.5 text-[#0c4a6e]" />
                        <span>{acc.displayName}</span>
                        {isCurrentUser && (
                          <span className="text-[10px] font-bold text-emerald-700">
                            · Session active
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3 px-4 font-mono text-[11px] text-slate-600">
                      {acc.email} · @{acc.username}
                    </td>

                    <td className="py-3 px-4">
                      <select
                        aria-label={`Changer le rôle de ${acc.displayName}`}
                        value={acc.role === 'employee' ? 'magazin' : acc.role}
                        disabled={isCurrentUser}
                        onChange={(e) => {
                          const nextRole = e.target.value as AdminRole;
                          onUpdateStaffRole(acc.id, nextRole);
                          onShowToast('Rôle mis à jour', acc.displayName, 'success');
                        }}
                        className="px-2.5 py-1 text-xs font-bold bg-white border border-slate-300 rounded-lg disabled:opacity-60 cursor-pointer"
                      >
                        <option value="owner">Admin</option>
                        <option value="magazin">Magazin</option>
                        <option value="expediteur">Expéditeur</option>
                      </select>
                    </td>

                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        disabled={isCurrentUser}
                        data-testid={`delete-staff-${acc.username}`}
                        onClick={() =>
                          onRequestDelete({
                            entityLabel: 'Compte collaborateur',
                            itemName: `${acc.displayName} (${acc.roleLabel})`,
                            description: `${acc.email} · @${acc.username}`,
                            onConfirm: () => onDeleteStaffAccount(acc.id),
                          })
                        }
                        title={
                          isCurrentUser
                            ? 'Impossible de supprimer votre propre session active'
                            : 'Supprimer ce compte'
                        }
                        aria-label={`Supprimer compte ${acc.displayName}`}
                        className="px-2.5 py-1 rounded border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 font-semibold inline-flex items-center gap-1 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Supprimer</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* CLIENT ACCOUNTS */}
      <section
        aria-label="Gestion des comptes clients"
        className="bg-white border border-slate-200 rounded-xl overflow-hidden"
      >
        <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Users className="w-4 h-4 text-[#0c4a6e]" />
              <span>Comptes Clients ({filteredClients.length} sur {clientAccounts.length})</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Clients inscrits sur la boutique AVERO avec suivi des commandes.
            </p>
          </div>

          <div className="relative min-w-[220px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={clientSearch}
              onChange={(e) => setClientSearch(e.target.value)}
              placeholder="Rechercher un client..."
              aria-label="Rechercher un compte client"
              className="w-full pl-8 pr-8 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:bg-white focus:border-[#0c4a6e]"
            />
            {clientSearch && (
              <button
                type="button"
                onClick={() => setClientSearch('')}
                aria-label="Effacer la recherche client"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Client</th>
                <th className="py-3 px-4">Contact</th>
                <th className="py-3 px-4 text-right">Commandes</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {filteredClients.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-slate-500">
                    Aucun compte client trouvé.
                  </td>
                </tr>
              ) : (
                filteredClients.map((cli) => {
                  const cleanDigits = cli.phone.replace(/\D/g, '');
                  const orderCount = orders.filter(
                    (o) =>
                      o.customerPhone.replace(/\D/g, '') === cleanDigits ||
                      o.customerName.toLowerCase().includes(cli.fullName.toLowerCase())
                  ).length;

                  return (
                    <tr
                      key={cli.id}
                      data-testid={`client-row-${cli.id}`}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900">{cli.fullName}</div>
                        <div className="text-[11px] text-slate-500">
                          Inscrit le {new Date(cli.createdAt).toLocaleDateString('fr-TN')}
                        </div>
                      </td>

                      <td className="py-3 px-4 space-y-0.5">
                        <div className="text-slate-700 inline-flex items-center gap-1.5 mr-3">
                          <Mail className="w-3 h-3 text-slate-400" />
                          <span>{cli.email}</span>
                        </div>
                        <div className="text-[#0c4a6e] font-semibold inline-flex items-center gap-1.5">
                          <Phone className="w-3 h-3" />
                          <span>{cli.phone}</span>
                        </div>
                      </td>

                      <td className="py-3 px-4 text-right font-mono font-bold text-slate-700 tabular-nums">
                        {orderCount}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          data-testid={`delete-client-${cli.id}`}
                          onClick={() =>
                            onRequestDelete({
                              entityLabel: 'Compte client',
                              itemName: cli.fullName,
                              description: `${cli.email} · ${cli.phone}`,
                              onConfirm: () => onDeleteClientAccount(cli.id),
                            })
                          }
                          title="Supprimer ce compte client"
                          aria-label={`Supprimer client ${cli.fullName}`}
                          className="px-2.5 py-1 rounded border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Supprimer</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
