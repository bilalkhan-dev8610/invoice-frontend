import { useEffect, useState } from 'react';
import { Package, PlusCircle, PencilSimple, Trash, X, Check } from '@phosphor-icons/react';
import Layout from '../components/Layout';
import PageHeader from '../components/PageHeader';
import Toast from '../components/Toast';
import api from '../utils/api';
import { formatCurrency } from '../utils/format';

const emptyForm = { name: '', description: '', variants: '', price: '' };

const Items = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => { fetchItems(); }, []);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/items');
      setItems(data.data);
    } catch {
      setToast({ message: 'Failed to load items.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required.';
    if (!form.price || isNaN(form.price) || Number(form.price) < 0) e.price = 'Valid price is required.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      if (editId) {
        const { data } = await api.put(`/items/${editId}`, { ...form, price: Number(form.price) });
        setItems(items.map((i) => (i._id === editId ? data.data : i)));
        setToast({ message: 'Item updated successfully.', type: 'success' });
      } else {
        const { data } = await api.post('/items', { ...form, price: Number(form.price) });
        setItems([data.data, ...items]);
        setToast({ message: 'Item added successfully.', type: 'success' });
      }
      resetForm();
    } catch (err) {
      setToast({ message: err.response?.data?.message || 'Failed to save item.', type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item) => {
    setForm({ name: item.name, description: item.description || '', variants: item.variants || '', price: item.price });
    setEditId(item._id);
    setShowForm(true);
    setErrors({});
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this item?')) return;
    try {
      await api.delete(`/items/${id}`);
      setItems(items.filter((i) => i._id !== id));
      setToast({ message: 'Item deleted.', type: 'success' });
    } catch {
      setToast({ message: 'Failed to delete item.', type: 'error' });
    }
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditId(null);
    setShowForm(false);
    setErrors({});
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
  };

  return (
    <Layout>
      <div className="p-8">
        <PageHeader
          title="Item Catalog"
          subtitle="Manage your products and services."
          action={
            !showForm ? (
              <button className="btn-primary" onClick={() => setShowForm(true)}>
                <PlusCircle size={16} weight="bold" /> Add Item
              </button>
            ) : null
          }
        />

        {/* Form */}
        {showForm && (
          <div className="card p-6 mb-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-semibold text-surface-800">{editId ? 'Edit Item' : 'Add New Item'}</h2>
              <button onClick={resetForm} className="text-surface-400 hover:text-surface-600">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="label">Item Name *</label>
                  <input name="name" value={form.name} onChange={handleChange}
                    className={`input-field ${errors.name ? 'border-red-400 focus:ring-red-400' : ''}`}
                    placeholder="e.g. Web Development" />
                  {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
                </div>
                <div>
                  <label className="label">Price (₹) *</label>
                  <input name="price" type="number" min="0" step="0.01" value={form.price} onChange={handleChange}
                    className={`input-field ${errors.price ? 'border-red-400 focus:ring-red-400' : ''}`}
                    placeholder="0.00" />
                  {errors.price && <p className="text-xs text-red-500 mt-1">{errors.price}</p>}
                </div>
                <div>
                  <label className="label">Description</label>
                  <input name="description" value={form.description} onChange={handleChange}
                    className="input-field" placeholder="Brief description" />
                </div>
                <div>
                  <label className="label">Variants</label>
                  <input name="variants" value={form.variants} onChange={handleChange}
                    className="input-field" placeholder="e.g. Basic, Premium" />
                </div>
              </div>
              <div className="flex gap-2">
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? (
                    <span className="flex items-center gap-2">
                      <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Saving...
                    </span>
                  ) : (
                    <><Check size={15} /> {editId ? 'Update Item' : 'Save Item'}</>
                  )}
                </button>
                <button type="button" onClick={resetForm} className="btn-secondary">Cancel</button>
              </div>
            </form>
          </div>
        )}

        {/* Items table */}
        <div className="card">
          <div className="px-5 py-4 border-b border-surface-100">
            <h2 className="font-semibold text-surface-800 text-sm">{items.length} Items</h2>
          </div>
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-7 h-7 border-2 border-brand-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-20">
              <Package size={40} className="text-surface-300 mx-auto mb-3" weight="duotone" />
              <p className="text-surface-500 text-sm font-medium">No items yet.</p>
              <button onClick={() => setShowForm(true)} className="btn-primary mt-4 mx-auto">
                <PlusCircle size={15} /> Add your first item
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-surface-100">
                    <th className="text-left px-5 py-3 text-xs font-semibold text-surface-400 uppercase tracking-wide">Name</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-surface-400 uppercase tracking-wide">Description</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-surface-400 uppercase tracking-wide">Variants</th>
                    <th className="text-right px-5 py-3 text-xs font-semibold text-surface-400 uppercase tracking-wide">Price</th>
                    <th className="px-5 py-3"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-50">
                  {items.map((item) => (
                    <tr key={item._id} className="hover:bg-surface-50 transition-colors">
                      <td className="px-5 py-3.5 font-semibold text-surface-800">{item.name}</td>
                      <td className="px-5 py-3.5 text-surface-500 max-w-xs truncate">{item.description || '—'}</td>
                      <td className="px-5 py-3.5">
                        {item.variants ? (
                          <span className="text-xs bg-surface-100 text-surface-600 px-2 py-0.5 rounded-full">
                            {item.variants}
                          </span>
                        ) : '—'}
                      </td>
                      <td className="px-5 py-3.5 text-right font-semibold text-surface-900">
                        {formatCurrency(item.price)}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => handleEdit(item)}
                            className="p-1.5 text-surface-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors">
                            <PencilSimple size={15} />
                          </button>
                          <button onClick={() => handleDelete(item._id)}
                            className="p-1.5 text-surface-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                            <Trash size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </Layout>
  );
};

export default Items;
