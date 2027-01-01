import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { LoadingState } from '../components/FeedbackStates';
import { RatingStars } from '../components/RatingStars';
import { useAppMeta } from '../context/AppMetaContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import type { AvailabilityStatus, Category, Product, Review, User } from '../types';
import {
  formatDate,
  formatPrice,
  getApiErrorMessage,
  getAvailabilityLabel,
} from '../utils/format';

type AdminTab = 'products' | 'categories' | 'users' | 'reviews';

interface OverviewStats {
  products: number;
  categories: number;
  users: number;
  reviews: number;
  outOfStock: number;
  limited: number;
}

interface ProductFormState {
  name: string;
  brand: string;
  category: string;
  price: string;
  originalPrice: string;
  description: string;
  warranty: string;
  availability: AvailabilityStatus;
  featuresText: string;
  specsText: string;
  isTrending: boolean;
}

const EMPTY_FORM: ProductFormState = {
  name: '',
  brand: '',
  category: 'smartphones',
  price: '',
  originalPrice: '',
  description: '',
  warranty: '1 year standard warranty',
  availability: 'in_stock',
  featuresText: '',
  specsText: '',
  isTrending: false,
};

export function AdminDashboardPage() {
  const { meta } = useAppMeta();
  const { showToast } = useToast();

  const [tab, setTab] = useState<AdminTab>('products');
  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  // Product form modal state
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [savingProduct, setSavingProduct] = useState(false);

  // Category form state
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [ovRes, prodRes, catRes, userRes, revRes] = await Promise.all([
        api.get<{ stats: OverviewStats }>('/admin/overview'),
        api.get<{ products: Product[] }>('/products'),
        api.get<{ categories: Category[] }>('/categories'),
        api.get<{ users: User[] }>('/admin/users'),
        api.get<{ reviews: Review[] }>('/admin/reviews'),
      ]);
      setStats(ovRes.data.stats);
      setProducts(prodRes.data.products);
      setCategories(catRes.data.categories);
      setUsers(userRes.data.users);
      setReviews(revRes.data.reviews);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to load admin dashboard.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const openNewProduct = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      category: categories[0]?.slug || 'smartphones',
    });
    setShowProductForm(true);
  };

  const openEditProduct = (product: Product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      brand: product.brand,
      category: product.category,
      price: String(product.price),
      originalPrice: product.originalPrice ? String(product.originalPrice) : '',
      description: product.description,
      warranty: product.warranty,
      availability: product.availability,
      featuresText: product.features.join('\n'),
      specsText: Object.entries(product.specifications || {})
        .map(([k, v]) => `${k}: ${v}`)
        .join('\n'),
      isTrending: product.isTrending,
    });
    setShowProductForm(true);
  };

  const parseSpecs = (raw: string): Record<string, string> => {
    const out: Record<string, string> = {};
    for (const line of raw.split('\n')) {
      const idx = line.indexOf(':');
      if (idx > 0) {
        const key = line.slice(0, idx).trim();
        const val = line.slice(idx + 1).trim();
        if (key && val) out[key] = val;
      }
    }
    return out;
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    setSavingProduct(true);
    const payload = {
      name: form.name.trim(),
      brand: form.brand.trim(),
      category: form.category,
      price: Number(form.price),
      originalPrice: form.originalPrice.trim() ? Number(form.originalPrice) : null,
      description: form.description.trim(),
      warranty: form.warranty.trim(),
      availability: form.availability,
      isTrending: form.isTrending,
      features: form.featuresText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      specifications: parseSpecs(form.specsText),
    };

    try {
      if (editingId) {
        await api.put(`/admin/products/${encodeURIComponent(editingId)}`, payload);
        showToast('Product updated.');
      } else {
        await api.post('/admin/products', payload);
        showToast('Product added to catalog.');
      }
      setShowProductForm(false);
      await loadAll();
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleQuickAvailability = async (productId: string, availability: AvailabilityStatus) => {
    try {
      await api.put(`/admin/products/${encodeURIComponent(productId)}`, { availability });
      setProducts((prev) => prev.map((p) => (p.id === productId ? { ...p, availability } : p)));
      showToast(`Availability updated to ${getAvailabilityLabel(availability)}.`);
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    }
  };

  const handleDeleteProduct = async (productId: string, name: string) => {
    try {
      await api.delete(`/admin/products/${encodeURIComponent(productId)}`);
      showToast(`Deleted ${name}.`, 'info');
      await loadAll();
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    }
  };

  const handleAddCategory = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/admin/categories', {
        name: catName.trim(),
        description: catDesc.trim(),
      });
      setCatName('');
      setCatDesc('');
      showToast('Category added.');
      await loadAll();
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    }
  };

  const handleDeleteCategory = async (id: string) => {
    try {
      await api.delete(`/admin/categories/${encodeURIComponent(id)}`);
      showToast('Category removed.', 'info');
      await loadAll();
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    }
  };

  const handleDeleteReview = async (id: string) => {
    try {
      await api.delete(`/reviews/${encodeURIComponent(id)}`);
      showToast('Review deleted.', 'info');
      await loadAll();
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    }
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[#e2e4e8] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-[#1d4ed8]">Protected Management Console</p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#111317]">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-[#686e7a]">
            Storage backend:{' '}
            <strong className="font-medium text-[#111317]">
              {meta?.mode === 'mongodb' ? 'MongoDB Atlas (Persistent)' : 'Demo Mode (In-Memory)'}
            </strong>
          </p>
        </div>

        <button
          type="button"
          onClick={openNewProduct}
          className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#111317] px-4 text-xs font-medium text-white hover:bg-[#1d4ed8] whitespace-nowrap"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Product</span>
        </button>
      </div>

      {/* Overview Stats */}
      {stats && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-xl border border-[#e2e4e8] bg-white p-5">
            <p className="text-xs font-medium text-[#686e7a]">Total Products</p>
            <p className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#111317]">
              {stats.products}
            </p>
          </div>
          <div className="rounded-xl border border-[#e2e4e8] bg-white p-5">
            <p className="text-xs font-medium text-[#686e7a]">Categories</p>
            <p className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#111317]">
              {stats.categories}
            </p>
          </div>
          <div className="rounded-xl border border-[#e2e4e8] bg-white p-5">
            <p className="text-xs font-medium text-[#686e7a]">Registered Users</p>
            <p className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#111317]">
              {stats.users}
            </p>
          </div>
          <div className="rounded-xl border border-[#e2e4e8] bg-white p-5">
            <p className="text-xs font-medium text-[#686e7a]">Customer Reviews</p>
            <p className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#111317]">
              {stats.reviews}
            </p>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div role="tablist" className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-[#ecece7] p-1">
        {(
          [
            { key: 'products', label: 'Products' },
            { key: 'categories', label: 'Categories' },
            { key: 'users', label: 'Users' },
            { key: 'reviews', label: 'Reviews' },
          ] as const
        ).map((item) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={tab === item.key}
            onClick={() => setTab(item.key)}
            className={`rounded-md px-4 py-1.5 text-xs font-medium whitespace-nowrap ${
              tab === item.key ? 'bg-white text-[#111317] shadow-sm' : 'text-[#4a4f5a] hover:text-[#111317]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingState label="Loading management data..." />
      ) : (
        <>
          {/* Products Tab */}
          {tab === 'products' && (
            <div className="overflow-x-auto rounded-xl border border-[#e2e4e8] bg-white">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-b border-[#e2e4e8] bg-[#fafaf8] text-xs font-medium text-[#4a4f5a]">
                  <tr>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Rating</th>
                    <th className="px-4 py-3">Availability</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#efefe9]">
                  {products.map((product) => (
                    <tr key={product.id}>
                      <td className="px-4 py-3">
                        <p className="font-medium text-[#111317]">{product.name}</p>
                        <p className="text-xs text-[#686e7a]">{product.brand}</p>
                      </td>
                      <td className="px-4 py-3 text-xs text-[#4a4f5a]">{product.categoryName}</td>
                      <td className="px-4 py-3 font-mono text-xs tabular-nums text-[#111317]">
                        {formatPrice(product.price)}
                      </td>
                      <td className="px-4 py-3">
                        <RatingStars rating={product.rating} size="sm" />
                      </td>
                      <td className="px-4 py-3">
                        <select
                          aria-label={`Availability for ${product.name}`}
                          value={product.availability}
                          onChange={(e) =>
                            void handleQuickAvailability(
                              product.id,
                              e.target.value as AvailabilityStatus
                            )
                          }
                          className="h-8 rounded-md border border-[#d4d7de] bg-white px-2 text-xs text-[#111317]"
                        >
                          <option value="in_stock">In Stock</option>
                          <option value="limited">Limited Stock</option>
                          <option value="out_of_stock">Out of Stock</option>
                        </select>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditProduct(product)}
                            aria-label={`Edit ${product.name}`}
                            className="rounded-md border border-[#e2e4e8] p-1.5 text-[#4a4f5a] hover:text-[#111317]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteProduct(product.id, product.name)}
                            aria-label={`Delete ${product.name}`}
                            className="rounded-md border border-[#e2e4e8] p-1.5 text-[#686e7a] hover:text-[#b91c1c]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Categories Tab */}
          {tab === 'categories' && (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <form
                onSubmit={handleAddCategory}
                className="rounded-xl border border-[#e2e4e8] bg-white p-6 space-y-4 lg:col-span-4 self-start"
              >
                <h2 className="font-display text-base font-semibold text-[#111317]">Add Category</h2>
                <div>
                  <label htmlFor="cat-name" className="block text-xs font-medium text-[#4a4f5a]">
                    Name
                  </label>
                  <input
                    id="cat-name"
                    type="text"
                    required
                    value={catName}
                    onChange={(e) => setCatName(e.target.value)}
                    placeholder="e.g. Wearables"
                    className="mt-1.5 h-10 w-full rounded-lg border border-[#d4d7de] bg-white px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="cat-desc" className="block text-xs font-medium text-[#4a4f5a]">
                    Description
                  </label>
                  <textarea
                    id="cat-desc"
                    rows={3}
                    value={catDesc}
                    onChange={(e) => setCatDesc(e.target.value)}
                    placeholder="Short category summary"
                    className="mt-1.5 w-full rounded-lg border border-[#d4d7de] bg-white p-3 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="h-9 rounded-lg bg-[#1d4ed8] px-4 text-xs font-medium text-white hover:bg-[#1e40af]"
                >
                  Create Category
                </button>
              </form>

              <div className="overflow-hidden rounded-xl border border-[#e2e4e8] bg-white lg:col-span-8">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#e2e4e8] bg-[#fafaf8] text-xs font-medium text-[#4a4f5a]">
                    <tr>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">Slug</th>
                      <th className="px-4 py-3">Products</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#efefe9]">
                    {categories.map((cat) => (
                      <tr key={cat.id}>
                        <td className="px-4 py-3 font-medium text-[#111317]">{cat.name}</td>
                        <td className="px-4 py-3 font-mono text-xs text-[#686e7a]">{cat.slug}</td>
                        <td className="px-4 py-3 font-mono text-xs tabular-nums text-[#111317]">
                          {cat.productCount ?? 0}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => void handleDeleteCategory(cat.id)}
                            aria-label={`Delete ${cat.name}`}
                            className="rounded-md border border-[#e2e4e8] p-1.5 text-[#686e7a] hover:text-[#b91c1c]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Users Tab */}
          {tab === 'users' && (
            <div className="overflow-x-auto rounded-xl border border-[#e2e4e8] bg-white">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#e2e4e8] bg-[#fafaf8] text-xs font-medium text-[#4a4f5a]">
                  <tr>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Registered</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#efefe9]">
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="px-4 py-3 font-medium text-[#111317]">{u.name}</td>
                      <td className="px-4 py-3 text-xs text-[#4a4f5a]">{u.email}</td>
                      <td className="px-4 py-3 text-xs font-medium text-[#111317] capitalize">
                        {u.role}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#686e7a]">{formatDate(u.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Reviews Tab */}
          {tab === 'reviews' && (
            <div className="overflow-x-auto rounded-xl border border-[#e2e4e8] bg-white">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead className="border-b border-[#e2e4e8] bg-[#fafaf8] text-xs font-medium text-[#4a4f5a]">
                  <tr>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Reviewer</th>
                    <th className="px-4 py-3">Rating</th>
                    <th className="px-4 py-3">Comment</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#efefe9]">
                  {reviews.map((rev) => (
                    <tr key={rev.id}>
                      <td className="px-4 py-3 text-xs font-medium text-[#111317]">
                        {rev.productName || rev.productId}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#4a4f5a]">{rev.userName}</td>
                      <td className="px-4 py-3">
                        <RatingStars rating={rev.rating} size="sm" />
                      </td>
                      <td className="max-w-sm px-4 py-3 text-xs text-[#4a4f5a]">{rev.comment}</td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => void handleDeleteReview(rev.id)}
                          aria-label="Delete review"
                          className="rounded-md border border-[#e2e4e8] p-1.5 text-[#686e7a] hover:text-[#b91c1c]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {/* Product Add/Edit Modal */}
      {showProductForm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#e2e4e8] bg-white p-6 shadow-xl sm:p-7">
            <div className="flex items-center justify-between border-b border-[#efefe9] pb-4">
              <h2 id="product-modal-title" className="font-display text-lg font-bold text-[#111317]">
                {editingId ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button
                type="button"
                onClick={() => setShowProductForm(false)}
                aria-label="Close modal"
                className="p-1 text-[#686e7a] hover:text-[#111317]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#4a4f5a]">Product Name</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    className="mt-1 h-10 w-full rounded-lg border border-[#d4d7de] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4a4f5a]">Brand</label>
                  <input
                    required
                    value={form.brand}
                    onChange={(e) => setForm((f) => ({ ...f, brand: e.target.value }))}
                    className="mt-1 h-10 w-full rounded-lg border border-[#d4d7de] px-3 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-[#4a4f5a]">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                    className="mt-1 h-10 w-full rounded-lg border border-[#d4d7de] bg-white px-2.5 text-sm"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.slug}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4a4f5a]">Price (USD)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    required
                    value={form.price}
                    onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                    className="mt-1 h-10 w-full rounded-lg border border-[#d4d7de] px-3 font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4a4f5a]">Original Price</label>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    value={form.originalPrice}
                    onChange={(e) => setForm((f) => ({ ...f, originalPrice: e.target.value }))}
                    placeholder="Optional"
                    className="mt-1 h-10 w-full rounded-lg border border-[#d4d7de] px-3 font-mono text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#4a4f5a]">Availability</label>
                  <select
                    value={form.availability}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, availability: e.target.value as AvailabilityStatus }))
                    }
                    className="mt-1 h-10 w-full rounded-lg border border-[#d4d7de] bg-white px-2.5 text-sm"
                  >
                    <option value="in_stock">In Stock</option>
                    <option value="limited">Limited Stock</option>
                    <option value="out_of_stock">Out of Stock</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4a4f5a]">Warranty</label>
                  <input
                    value={form.warranty}
                    onChange={(e) => setForm((f) => ({ ...f, warranty: e.target.value }))}
                    className="mt-1 h-10 w-full rounded-lg border border-[#d4d7de] px-3 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4a4f5a]">Description</label>
                <textarea
                  rows={3}
                  required
                  minLength={10}
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-[#d4d7de] p-3 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#4a4f5a]">
                    Key Features (one per line)
                  </label>
                  <textarea
                    rows={4}
                    value={form.featuresText}
                    onChange={(e) => setForm((f) => ({ ...f, featuresText: e.target.value }))}
                    placeholder={'OLED 120Hz display\n2-year warranty'}
                    className="mt-1 w-full rounded-lg border border-[#d4d7de] p-3 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4a4f5a]">
                    Specifications (Key: Value per line)
                  </label>
                  <textarea
                    rows={4}
                    value={form.specsText}
                    onChange={(e) => setForm((f) => ({ ...f, specsText: e.target.value }))}
                    placeholder={'Display: 6.7" OLED\nBattery: 5000 mAh'}
                    className="mt-1 w-full rounded-lg border border-[#d4d7de] p-3 font-mono text-xs"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-sm text-[#111317]">
                <input
                  type="checkbox"
                  checked={form.isTrending}
                  onChange={(e) => setForm((f) => ({ ...f, isTrending: e.target.checked }))}
                  className="h-4 w-4 rounded accent-[#1d4ed8]"
                />
                <span>Feature in Trending section on homepage</span>
              </label>

              <div className="flex items-center justify-end gap-2 border-t border-[#efefe9] pt-4">
                <button
                  type="button"
                  onClick={() => setShowProductForm(false)}
                  className="rounded-lg border border-[#d4d7de] px-4 py-2 text-xs font-medium text-[#4a4f5a]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="rounded-lg bg-[#1d4ed8] px-5 py-2 text-xs font-medium text-white hover:bg-[#1e40af] disabled:opacity-60"
                >
                  {savingProduct ? 'Saving...' : editingId ? 'Save Changes' : 'Add Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
