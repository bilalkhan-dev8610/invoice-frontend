import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText, CurrencyInr, CheckCircle, Clock,
  DownloadSimple, Eye, PlusCircle, MagnifyingGlass,
} from '@phosphor-icons/react';
import Layout from '../components/Layout';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import Toast from '../components/Toast';
import api from '../utils/api';
import { formatCurrency, formatDate, statusColor } from '../utils/format';
import { generateInvoicePDF } from '../utils/pdfGenerator';

const Dashboard = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(false);
  const [searchVal, setSearchVal] = useState('');
  const [toast, setToast] = useState(null);
  const navigate = useNavigate();

  useEffect(() => { fetchInvoices(); }, []);

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/invoices');
      setInvoices(data.data);
    } catch {
      setToast({ message: 'Failed to load invoices.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (invoice) => {
    try {
      const { data } = await api.get(`/invoices/${invoice._id}`);
      generateInvoicePDF(data.data);
    } catch {
      setToast({ message: 'Failed to generate PDF.', type: 'error' });
    }
  };

  const filtered = invoices.filter(
    (inv) =>
      inv.customerName?.toLowerCase().includes(searchVal.toLowerCase()) ||
      inv.invoiceNumber?.toLowerCase().includes(searchVal.toLowerCase())
  );

  const totalRevenue = invoices.reduce((s, i) => s + (i.grandTotal || 0), 0);
  const paidCount = invoices.filter((i) => i.status === 'paid').length;
  const pendingCount = invoices.filter((i) => i.status !== 'paid').length;

  return (
    <Layout>
      <div className="p-4 md:p-8">
        <PageHeader
          title="Dashboard"
          subtitle="Overview of your invoices and revenue."
          action={
            <button className="btn-primary" onClick={() => navigate('/invoices/new')}>
              <PlusCircle size={16} weight="bold" />
              <span className="hidden sm:inline">New Invoice</span>
              <span className="sm:hidden">New</span>
            </button>
          }
        />

        {/* Stats — 2 cols on mobile, 4 on desktop */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6 md:mb-8">
          <StatCard label="Total Invoices" value={invoices.length} icon={FileText} color="blue" />
          <StatCard label="Revenue" value={formatCurrency(totalRevenue)} icon={CurrencyInr} color="green" />
          <StatCard label="Paid" value={paidCount} icon={CheckCircle} color="green" />
          <StatCard label="Pending" value={pendingCount} icon={Clock} color="amber" />
        </div>

        {/* Invoice Table Card */}
        <div className="card">
          <div className="flex items-center justify-between px-4 md:px-5 py-3 md:py-4 border-b border-surface-100 gap-2">
            <h2 className="font-semibold text-surface-800 text-sm whitespace-nowrap">All Invoices</h2>
            <div className="relative">
              <MagnifyingGlass size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-surface-400" />
              <input
                type="text"
                placeholder="Search..."
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                className="pl-7 pr-3 py-1.5 text-sm border border-surface-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 w-36 md:w-52"
              />
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-7 h-7 border-2 border-brand-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16 px-4">
              <FileText size={40} className="text-surface-300 mx-auto mb-3" weight="duotone" />
              <p className="text-surface-500 text-sm font-medium">No invoices found.</p>
              <button onClick={() => navigate('/invoices/new')} className="btn-primary mt-4 mx-auto">
                <PlusCircle size={15} /> Create your first invoice
              </button>
            </div>
          ) : (
            <>
              {/* ── DESKTOP TABLE ── */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-surface-100">
                      <th className="text-left px-5 py-3 text-xs font-semibold text-surface-400 uppercase tracking-wide">Invoice #</th>
                      <th className="text-left px-5 py-3 text-xs font-semibold text-surface-400 uppercase tracking-wide">Customer</th>
                      <th className="text-left px-5 py-3 text-xs font-semibold text-surface-400 uppercase tracking-wide">Date</th>
                      <th className="text-left px-5 py-3 text-xs font-semibold text-surface-400 uppercase tracking-wide">Status</th>
                      <th className="text-right px-5 py-3 text-xs font-semibold text-surface-400 uppercase tracking-wide">Amount</th>
                      <th className="px-5 py-3"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-50">
                    {filtered.map((inv) => (
                      <tr key={inv._id} className="hover:bg-surface-50 transition-colors">
                        <td className="px-5 py-3.5">
                          <span className="font-mono text-xs font-medium text-brand-600 bg-brand-50 px-2 py-1 rounded">
                            {inv.invoiceNumber}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 font-medium text-surface-800">{inv.customerName}</td>
                        <td className="px-5 py-3.5 text-surface-500">{formatDate(inv.date)}</td>
                        <td className="px-5 py-3.5">
                          <span className={`text-xs font-semibold px-2 py-1 rounded-full border capitalize ${statusColor(inv.status)}`}>
                            {inv.status || 'draft'}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right font-semibold text-surface-900">
                          {formatCurrency(inv.grandTotal)}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center justify-end gap-1">
                            <button onClick={() => navigate(`/invoices/${inv._id}`)}
                              className="p-1.5 text-surface-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors" title="View">
                              <Eye size={15} />
                            </button>
                            <button onClick={() => handleDownload(inv)}
                              className="p-1.5 text-surface-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors" title="Download PDF">
                              <DownloadSimple size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* ── MOBILE CARDS ── */}
              <div className="md:hidden divide-y divide-surface-100">
                {filtered.map((inv) => (
                  <div key={inv._id} className="px-4 py-4">
                    <div className="flex items-start justify-between mb-2">
                      <span className="font-mono text-xs font-semibold text-brand-600 bg-brand-50 px-2 py-1 rounded">
                        {inv.invoiceNumber}
                      </span>
                      <span className={`text-xs font-semibold px-2 py-1 rounded-full border capitalize ${statusColor(inv.status)}`}>
                        {inv.status || 'draft'}
                      </span>
                    </div>
                    <p className="font-semibold text-surface-900 text-sm mb-0.5">{inv.customerName}</p>
                    <p className="text-xs text-surface-500 mb-3">{formatDate(inv.date)}</p>
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-surface-900">{formatCurrency(inv.grandTotal)}</span>
                      <div className="flex gap-2">
                        <button
                          onClick={() => navigate(`/invoices/${inv._id}`)}
                          className="flex items-center gap-1.5 text-xs font-medium text-brand-600 bg-brand-50 px-3 py-1.5 rounded-lg"
                        >
                          <Eye size={13} /> View
                        </button>
                        <button
                          onClick={() => handleDownload(inv)}
                          className="flex items-center gap-1.5 text-xs font-medium text-green-600 bg-green-50 px-3 py-1.5 rounded-lg"
                        >
                          <DownloadSimple size={13} /> PDF
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </Layout>
  );
};

export default Dashboard;