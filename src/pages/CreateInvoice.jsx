import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  PlusCircle, Trash, FloppyDisk, ArrowLeft, CaretDown,
} from '@phosphor-icons/react';
import Layout from '../components/Layout';
import PageHeader from '../components/PageHeader';
import Toast from '../components/Toast';
import api from '../utils/api';
import { formatCurrency, formatDateInput } from '../utils/format';

const emptyLineItem = {
  itemId: '',
  name: '',
  quantity: 1,
  price: 0,
  gst: 0,
  discount: 0,
  discountType: 'percent',
  total: 0,
};

const calcRow = (row) => {
  const qty = Number(row.quantity) || 0;
  const price = Number(row.price) || 0;
  const gstPct = Number(row.gst) || 0;
  const disc = Number(row.discount) || 0;

  const base = qty * price;
  const discAmount = row.discountType === 'fixed' ? disc : (base * disc) / 100;
  const afterDisc = base - discAmount;
  const gstAmount = (afterDisc * gstPct) / 100;
  const total = afterDisc + gstAmount;
  return { ...row, total: Math.max(0, total) };
};

const CreateInvoice = () => {
  const navigate = useNavigate();
  const [catalog, setCatalog] = useState([]);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [errors, setErrors] = useState({});

  const [customer, setCustomer] = useState({ name: '', phone: '', email: '', address: '' });
  const [date, setDate] = useState(formatDateInput(new Date()));
  const [lineItems, setLineItems] = useState([{ ...emptyLineItem }]);

  useEffect(() => {
    api.get('/items').then(({ data }) => setCatalog(data.data)).catch(() => {});
  }, []);

  // ── Customer handlers ──
  const handleCustomer = (e) => {
    setCustomer({ ...customer, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
  };

  // ── Line item handlers ──
  const handleItemSelect = (idx, itemId) => {
    const found = catalog.find((c) => c._id === itemId);
    const updated = [...lineItems];
    updated[idx] = calcRow({
      ...updated[idx],
      itemId: itemId,
      name: found ? found.name : '',
      price: found ? found.price : 0,
    });
    setLineItems(updated);
  };

  const handleLineChange = (idx, field, value) => {
    const updated = [...lineItems];
    updated[idx] = calcRow({ ...updated[idx], [field]: value });
    setLineItems(updated);
  };

  const addLine = () => setLineItems([...lineItems, { ...emptyLineItem }]);

  const removeLine = (idx) => {
    if (lineItems.length === 1) return;
    setLineItems(lineItems.filter((_, i) => i !== idx));
  };

  // ── Totals ──
  const subtotal = lineItems.reduce((s, r) => {
    const qty = Number(r.quantity) || 0;
    const price = Number(r.price) || 0;
    return s + qty * price;
  }, 0);

  const totalDiscount = lineItems.reduce((s, r) => {
    const base = (Number(r.quantity) || 0) * (Number(r.price) || 0);
    const disc = Number(r.discount) || 0;
    return s + (r.discountType === 'fixed' ? disc : (base * disc) / 100);
  }, 0);

  const totalGST = lineItems.reduce((s, r) => {
    const base = (Number(r.quantity) || 0) * (Number(r.price) || 0);
    const disc = Number(r.discount) || 0;
    const discAmt = r.discountType === 'fixed' ? disc : (base * disc) / 100;
    const afterDisc = base - discAmt;
    return s + (afterDisc * (Number(r.gst) || 0)) / 100;
  }, 0);

  const grandTotal = subtotal - totalDiscount + totalGST;

  // ── Validation ──
  const validate = () => {
    const e = {};
    if (!customer.name.trim()) e.name = 'Customer name is required.';
    const hasItems = lineItems.some((r) => r.name || r.itemId);
    if (!hasItems) e.items = 'Add at least one item.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  // ── Save ──
  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      const payload = {
        customerName: customer.name,
        phone: customer.phone,
        email: customer.email,
        address: customer.address,
        date,
        items: lineItems.map((r) => ({
          itemId: r.itemId || undefined,
          name: r.name || 'Unnamed Item',
          quantity: Number(r.quantity) || 1,
          price: Number(r.price) || 0,
          gst: Number(r.gst) || 0,
          discount: Number(r.discount) || 0,
          discountType: r.discountType,
          total: r.total,
        })),
        subtotal,
        totalGST,
        totalDiscount,
        grandTotal,
      };
      const { data } = await api.post('/invoices', payload);
      setToast({ message: `Invoice ${data.data.invoiceNumber} saved!`, type: 'success' });
      setTimeout(() => navigate('/dashboard'), 1500);
    } catch (err) {
      setToast({ message: err.response?.data?.message || 'Failed to save invoice.', type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Layout>
      <div className="p-8 max-w-5xl">
        <PageHeader
          title="Create Invoice"
          subtitle="Fill in customer details and add line items."
          action={
            <button onClick={() => navigate('/dashboard')} className="btn-secondary">
              <ArrowLeft size={15} /> Back
            </button>
          }
        />

        <div className="space-y-6">
          {/* Customer Details */}
          <div className="card p-6">
            <h2 className="font-semibold text-surface-800 mb-4 text-sm">Customer Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">Customer Name *</label>
                <input name="name" value={customer.name} onChange={handleCustomer}
                  className={`input-field ${errors.name ? 'border-red-400' : ''}`}
                  placeholder="Acme Corp / John Doe" />
                {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
              </div>
              <div>
                <label className="label">Phone</label>
                <input name="phone" value={customer.phone} onChange={handleCustomer}
                  className="input-field" placeholder="+91 98765 43210" />
              </div>
              <div>
                <label className="label">Email</label>
                <input name="email" type="email" value={customer.email} onChange={handleCustomer}
                  className="input-field" placeholder="client@company.com" />
              </div>
              <div>
                <label className="label">Invoice Date</label>
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)}
                  className="input-field" />
              </div>
              <div className="md:col-span-2">
                <label className="label">Address</label>
                <textarea name="address" value={customer.address} onChange={handleCustomer}
                  className="input-field resize-none" rows={2} placeholder="Street, City, State, PIN" />
              </div>
            </div>
          </div>

          {/* Line Items */}
          <div className="card">
            <div className="flex items-center justify-between px-6 py-4 border-b border-surface-100">
              <h2 className="font-semibold text-surface-800 text-sm">Line Items</h2>
              <button onClick={addLine} className="btn-secondary text-xs px-3 py-1.5">
                <PlusCircle size={14} /> Add Row
              </button>
            </div>

            {errors.items && (
              <p className="px-6 py-2 text-xs text-red-500 bg-red-50 border-b border-red-100">{errors.items}</p>
            )}

            {/* Table header */}
            <div className="hidden md:grid grid-cols-12 gap-2 px-6 py-2.5 bg-surface-50 border-b border-surface-100 text-xs font-semibold text-surface-400 uppercase tracking-wide">
              <div className="col-span-3">Item</div>
              <div className="col-span-1 text-center">Qty</div>
              <div className="col-span-2">Price (₹)</div>
              <div className="col-span-1 text-center">GST %</div>
              <div className="col-span-2">Discount</div>
              <div className="col-span-1 text-center">Type</div>
              <div className="col-span-1 text-right">Total</div>
              <div className="col-span-1"></div>
            </div>

            <div className="divide-y divide-surface-50">
              {lineItems.map((row, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 px-6 py-3 items-center">
                  {/* Item select */}
                  <div className="col-span-3">
                    <div className="relative">
                      <select
                        value={row.itemId}
                        onChange={(e) => handleItemSelect(idx, e.target.value)}
                        className="input-field appearance-none pr-8 text-xs"
                      >
                        <option value="">— Select item —</option>
                        {catalog.map((c) => (
                          <option key={c._id} value={c._id}>{c.name}</option>
                        ))}
                      </select>
                      <CaretDown size={12} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-surface-400 pointer-events-none" />
                    </div>
                    {!row.itemId && (
                      <input
                        value={row.name}
                        onChange={(e) => handleLineChange(idx, 'name', e.target.value)}
                        className="input-field text-xs mt-1"
                        placeholder="Or type name..."
                      />
                    )}
                  </div>

                  {/* Qty */}
                  <div className="col-span-1">
                    <input type="number" min="1" value={row.quantity}
                      onChange={(e) => handleLineChange(idx, 'quantity', e.target.value)}
                      className="input-field text-xs text-center" />
                  </div>

                  {/* Price */}
                  <div className="col-span-2">
                    <input type="number" min="0" step="0.01" value={row.price}
                      onChange={(e) => handleLineChange(idx, 'price', e.target.value)}
                      className="input-field text-xs" />
                  </div>

                  {/* GST */}
                  <div className="col-span-1">
                    <input type="number" min="0" max="100" value={row.gst}
                      onChange={(e) => handleLineChange(idx, 'gst', e.target.value)}
                      className="input-field text-xs text-center" />
                  </div>

                  {/* Discount amount */}
                  <div className="col-span-2">
                    <input type="number" min="0" value={row.discount}
                      onChange={(e) => handleLineChange(idx, 'discount', e.target.value)}
                      className="input-field text-xs" />
                  </div>

                  {/* Discount type */}
                  <div className="col-span-1">
                    <div className="relative">
                      <select value={row.discountType}
                        onChange={(e) => handleLineChange(idx, 'discountType', e.target.value)}
                        className="input-field appearance-none text-xs pr-5">
                        <option value="percent">%</option>
                        <option value="fixed">₹</option>
                      </select>
                      <CaretDown size={10} className="absolute right-2 top-1/2 -translate-y-1/2 text-surface-400 pointer-events-none" />
                    </div>
                  </div>

                  {/* Row total */}
                  <div className="col-span-1 text-right">
                    <span className="text-sm font-semibold text-surface-900">
                      {formatCurrency(row.total)}
                    </span>
                  </div>

                  {/* Delete */}
                  <div className="col-span-1 flex justify-end">
                    <button onClick={() => removeLine(idx)} disabled={lineItems.length === 1}
                      className="p-1.5 text-surface-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-30">
                      <Trash size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Totals summary */}
            <div className="border-t border-surface-100 px-6 py-4 bg-surface-50">
              <div className="flex justify-end">
                <div className="w-64 space-y-2">
                  <div className="flex justify-between text-sm text-surface-600">
                    <span>Subtotal</span>
                    <span className="font-medium">{formatCurrency(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-surface-600">
                    <span>Total GST</span>
                    <span className="font-medium text-green-600">+{formatCurrency(totalGST)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-surface-600">
                    <span>Total Discount</span>
                    <span className="font-medium text-red-500">−{formatCurrency(totalDiscount)}</span>
                  </div>
                  <div className="border-t border-surface-200 pt-2 flex justify-between">
                    <span className="font-bold text-surface-900">Grand Total</span>
                    <span className="font-bold text-brand-600 text-lg">{formatCurrency(grandTotal)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pb-4">
            <button onClick={() => navigate('/dashboard')} className="btn-secondary">Cancel</button>
            <button onClick={handleSave} disabled={saving} className="btn-primary px-6">
              {saving ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Saving...
                </span>
              ) : (
                <><FloppyDisk size={16} /> Save Invoice</>
              )}
            </button>
          </div>
        </div>
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </Layout>
  );
};

export default CreateInvoice;
