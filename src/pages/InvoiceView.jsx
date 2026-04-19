import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, DownloadSimple, CaretDown } from '@phosphor-icons/react';
import Layout from '../components/Layout';
import Toast from '../components/Toast';
import api from '../utils/api';
import { formatCurrency, formatDate, statusColor } from '../utils/format';
import { generateInvoicePDF } from '../utils/pdfGenerator';

const InvoiceView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    api.get(`/invoices/${id}`)
      .then(({ data }) => setInvoice(data.data))
      .catch(() => setToast({ message: 'Failed to load invoice.', type: 'error' }))
      .finally(() => setLoading(false));
  }, [id]);

  const handleStatusChange = async (status) => {
    setUpdatingStatus(true);
    try {
      const { data } = await api.patch(`/invoices/${id}/status`, { status });
      setInvoice(data.data);
      setToast({ message: `Status updated to ${status}.`, type: 'success' });
    } catch {
      setToast({ message: 'Failed to update status.', type: 'error' });
    } finally {
      setUpdatingStatus(false);
    }
  };

  if (loading) return (
    <Layout>
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-7 h-7 border-2 border-brand-600 border-t-transparent rounded-full animate-spin" />
      </div>
    </Layout>
  );

  if (!invoice) return (
    <Layout>
      <div className="p-8 text-surface-500">Invoice not found.</div>
    </Layout>
  );

  return (
    <Layout>
      <div className="p-8 max-w-4xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/dashboard')} className="btn-secondary px-3">
              <ArrowLeft size={15} />
            </button>
            <div>
              <h1 className="text-xl font-bold text-surface-900">{invoice.invoiceNumber}</h1>
              <p className="text-sm text-surface-500">{formatDate(invoice.date)}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {/* Status dropdown */}
            <div className="relative">
              <select
                value={invoice.status || 'draft'}
                onChange={(e) => handleStatusChange(e.target.value)}
                disabled={updatingStatus}
                className={`text-xs font-semibold px-3 py-1.5 rounded-full border appearance-none pr-7 cursor-pointer ${statusColor(invoice.status)} focus:outline-none`}
              >
                <option value="draft">Draft</option>
                <option value="sent">Sent</option>
                <option value="paid">Paid</option>
              </select>
              <CaretDown size={10} className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
            <button
              onClick={() => generateInvoicePDF(invoice)}
              className="btn-primary"
            >
              <DownloadSimple size={15} /> Download PDF
            </button>
          </div>
        </div>

        {/* Invoice card */}
        <div id="invoice-print" className="card p-8">
          {/* Customer info */}
          <div className="flex justify-between mb-8">
            <div>
              <p className="text-xs font-semibold text-surface-400 uppercase tracking-wide mb-1">Bill To</p>
              <p className="font-bold text-surface-900 text-lg">{invoice.customerName}</p>
              {invoice.email && <p className="text-sm text-surface-500">{invoice.email}</p>}
              {invoice.phone && <p className="text-sm text-surface-500">{invoice.phone}</p>}
              {invoice.address && <p className="text-sm text-surface-500 mt-1 max-w-xs">{invoice.address}</p>}
            </div>
            <div className="text-right">
              <p className="text-xs font-semibold text-surface-400 uppercase tracking-wide mb-1">Invoice Details</p>
              <p className="font-mono text-brand-600 font-semibold">{invoice.invoiceNumber}</p>
              <p className="text-sm text-surface-500">{formatDate(invoice.date)}</p>
            </div>
          </div>

          {/* Items table */}
          <table className="w-full text-sm mb-6">
            <thead>
              <tr className="bg-surface-50 border-y border-surface-100">
                <th className="text-left px-4 py-2.5 text-xs font-semibold text-surface-500 uppercase">Item</th>
                <th className="text-center px-4 py-2.5 text-xs font-semibold text-surface-500 uppercase">Qty</th>
                <th className="text-right px-4 py-2.5 text-xs font-semibold text-surface-500 uppercase">Price</th>
                <th className="text-right px-4 py-2.5 text-xs font-semibold text-surface-500 uppercase">GST</th>
                <th className="text-right px-4 py-2.5 text-xs font-semibold text-surface-500 uppercase">Discount</th>
                <th className="text-right px-4 py-2.5 text-xs font-semibold text-surface-500 uppercase">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-50">
              {invoice.items?.map((item, i) => (
                <tr key={i} className="hover:bg-surface-50">
                  <td className="px-4 py-3 font-medium text-surface-800">{item.name}</td>
                  <td className="px-4 py-3 text-center text-surface-600">{item.quantity}</td>
                  <td className="px-4 py-3 text-right text-surface-600">{formatCurrency(item.price)}</td>
                  <td className="px-4 py-3 text-right text-surface-600">{item.gst || 0}%</td>
                  <td className="px-4 py-3 text-right text-surface-600">
                    {item.discountType === 'fixed'
                      ? formatCurrency(item.discount || 0)
                      : `${item.discount || 0}%`}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-surface-900">{formatCurrency(item.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Totals */}
          <div className="flex justify-end">
            <div className="w-60 space-y-2 border-t border-surface-100 pt-4">
              <div className="flex justify-between text-sm text-surface-600">
                <span>Subtotal</span><span>{formatCurrency(invoice.subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm text-surface-600">
                <span>Total GST</span><span className="text-green-600">+{formatCurrency(invoice.totalGST)}</span>
              </div>
              <div className="flex justify-between text-sm text-surface-600">
                <span>Total Discount</span><span className="text-red-500">−{formatCurrency(invoice.totalDiscount)}</span>
              </div>
              <div className="flex justify-between font-bold text-surface-900 border-t border-surface-200 pt-2">
                <span>Grand Total</span>
                <span className="text-brand-600 text-lg">{formatCurrency(invoice.grandTotal)}</span>
              </div>
            </div>
          </div>

          {/* Terms */}
          <div className="mt-8 pt-6 border-t border-surface-100">
            <p className="text-xs font-semibold text-surface-400 uppercase tracking-wide mb-1">Terms & Conditions</p>
            <p className="text-xs text-surface-400 leading-relaxed">
              Payment due within 15 days. Subject to jurisdiction. Late payments may attract interest at 2% per month. All disputes subject to local jurisdiction only.
            </p>
          </div>
        </div>
      </div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </Layout>
  );
};

export default InvoiceView;
